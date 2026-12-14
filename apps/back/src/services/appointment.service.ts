import type { Prisma } from '@prisma/client';
import prisma from '../lib/prisma.js';
import {
  areAllBeneficiariesArchived,
  beneficiaryLinksInclude,
  toBeneficiaryScope,
  toBeneficiarySummary,
} from '../lib/beneficiary-links.js';
import {
  newIds,
  replaceLinks,
  toBeneficiaryLinks,
  toNoteLinks,
  unique,
} from '../lib/links.js';
import {
  noteLinksInclude,
  personSelect,
  toNoteSummary,
  toPerson,
} from '../lib/dto.js';
import { assertLinkableNotes, resolveNoteLinks } from './note.service.js';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../errors/app-error.js';
import type {
  CreateAppointmentInput,
  ListAppointmentsQuery,
  UpdateAppointmentInput,
} from '../schemas/appointment.schema.js';
import { assertAssignableUsers } from './user.service.js';
import { visibleAppointmentsWhere, type Viewer } from '../lib/visibility.js';
import { assertActiveBeneficiaries } from './beneficiary.service.js';

const UNKNOWN_USER_MESSAGE = 'Personne en charge introuvable.';
export const ADMIN_USER_MESSAGE =
  'Un rendez-vous ne peut pas être attribué à un administrateur.';

/** Personne en charge : compte actif, jamais un admin pour un user. */
const assertValidUser = (userId: number, viewer: Viewer) =>
  assertAssignableUsers([userId], viewer, {
    unknown: UNKNOWN_USER_MESSAGE,
    admin: ADMIN_USER_MESSAGE,
  });

/** Données liées à récupérer avec chaque rendez-vous. */
const appointmentInclude = {
  user: personSelect,
  beneficiaries: beneficiaryLinksInclude,
  notes: noteLinksInclude,
} satisfies Prisma.AppointmentInclude;

type AppointmentWithRelations = Prisma.AppointmentGetPayload<{
  include: typeof appointmentInclude;
}>;

/** Format renvoyé au front. */
function toAppointmentDto(appointment: AppointmentWithRelations) {
  return {
    id: appointment.appointment_id,
    title: appointment.title,
    description: appointment.description,
    location: appointment.location,
    startAt: appointment.start_at,
    endAt: appointment.end_at,
    isArchived: areAllBeneficiariesArchived(appointment.beneficiaries),
    user: toPerson(appointment.user),
    beneficiaries: appointment.beneficiaries.map(toBeneficiarySummary),
    notes: appointment.notes.map(toNoteSummary),
  };
}

/** La fin d'un rendez-vous doit être après son début. */
function assertEndAfterStart(startAt: Date, endAt: Date) {
  if (endAt <= startAt) {
    throw new BadRequestError(
      'La fin doit être après le début du rendez-vous.',
    );
  }
}

/** Renvoie le rendez-vous avec ses liens, ou une 404 s'il n'existe pas ou n'est pas visible. */
async function findAppointmentOrFail(id: number, viewer: Viewer) {
  const appointment = await prisma.appointment.findFirst({
    where: { appointment_id: id, ...visibleAppointmentsWhere(viewer) },
    include: appointmentInclude,
  });
  if (!appointment) throw new NotFoundError('Rendez-vous introuvable.');
  return appointment;
}

/** Règle métier : un rendez-vous archivé est en lecture seule. Le renvoie sinon. */
async function assertAppointmentEditable(id: number, viewer: Viewer) {
  const appointment = await findAppointmentOrFail(id, viewer);
  if (areAllBeneficiariesArchived(appointment.beneficiaries)) {
    throw new ConflictError(
      "Un rendez-vous archivé ne peut pas être modifié. Désarchivez d'abord un de ses bénéficiaires.",
    );
  }
  return appointment;
}

/**
 * Liste les rendez-vous filtrés, du plus tôt au plus tard.
 * Un rendez-vous est retenu s'il chevauche la période demandée.
 */
export async function findAll(filters: ListAppointmentsQuery, viewer: Viewer) {
  const { from, to, userId, beneficiaryId } = filters;

  const appointments = await prisma.appointment.findMany({
    where: {
      ...visibleAppointmentsWhere(viewer),
      user_id: userId,
      start_at: to ? { lt: new Date(to) } : undefined,
      end_at: from ? { gt: new Date(from) } : undefined,
      ...toBeneficiaryScope(beneficiaryId),
    },
    include: appointmentInclude,
    orderBy: { start_at: 'asc' },
  });

  return appointments.map(toAppointmentDto);
}

/** Renvoie un rendez-vous, ou une 404. */
export async function findById(id: number, viewer: Viewer) {
  return toAppointmentDto(await findAppointmentOrFail(id, viewer));
}

/** Crée un rendez-vous. Par défaut, la personne connectée en a la charge. */
export async function create(
  data: CreateAppointmentInput,
  currentUser: Viewer & { id: number },
) {
  const startAt = new Date(data.startAt);
  const endAt = new Date(data.endAt);
  const userId = data.userId ?? currentUser.id;
  const beneficiaryIds = unique(data.beneficiaryIds ?? []);
  const noteIds = unique(data.noteIds ?? []);

  assertEndAfterStart(startAt, endAt);
  await assertValidUser(userId, currentUser);
  await assertActiveBeneficiaries(beneficiaryIds);
  await assertLinkableNotes(noteIds, beneficiaryIds);

  const appointment = await prisma.appointment.create({
    data: {
      title: data.title,
      description: data.description,
      location: data.location,
      start_at: startAt,
      end_at: endAt,
      user_id: userId,
      beneficiaries: { create: toBeneficiaryLinks(beneficiaryIds) },
      notes: { create: toNoteLinks(noteIds) },
    },
    include: appointmentInclude,
  });

  return toAppointmentDto(appointment);
}

/**
 * Modifie un rendez-vous. Seuls les champs envoyés sont modifiés.
 * Seuls les ajouts sont vérifiés : un lien existant peut être conservé.
 */
export async function update(
  id: number,
  data: UpdateAppointmentInput,
  viewer: Viewer,
) {
  const existing = await assertAppointmentEditable(id, viewer);

  const startAt = data.startAt ? new Date(data.startAt) : existing.start_at;
  const endAt = data.endAt ? new Date(data.endAt) : existing.end_at;
  const beneficiaryIds = data.beneficiaryIds && unique(data.beneficiaryIds);
  const noteIds = data.noteIds && unique(data.noteIds);

  assertEndAfterStart(startAt, endAt);

  if (data.userId !== undefined && data.userId !== existing.user_id) {
    await assertValidUser(data.userId, viewer);
  }
  if (beneficiaryIds) {
    await assertActiveBeneficiaries(
      newIds(
        beneficiaryIds,
        existing.beneficiaries.map((link) => link.beneficiary_id),
      ),
    );
  }
  const noteLinks = await resolveNoteLinks(existing, beneficiaryIds, noteIds);

  const appointment = await prisma.appointment.update({
    where: { appointment_id: id },
    data: {
      title: data.title,
      description: data.description,
      location: data.location,
      start_at: startAt,
      end_at: endAt,
      user_id: data.userId,
      beneficiaries:
        beneficiaryIds && replaceLinks(toBeneficiaryLinks(beneficiaryIds)),
      notes: noteLinks && replaceLinks(toNoteLinks(noteLinks)),
    },
    include: appointmentInclude,
  });

  return toAppointmentDto(appointment);
}

/** Supprime un rendez-vous. Ses liens sont supprimés en cascade. */
export async function remove(id: number, viewer: Viewer) {
  await assertAppointmentEditable(id, viewer);

  await prisma.appointment.delete({ where: { appointment_id: id } });
}
