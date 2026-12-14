import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import prisma from '../../src/lib/prisma.js';
import { resetDatabase } from '../helpers/database.js';
import { loginAgent } from '../helpers/users.js';
import { createBeneficiary } from '../helpers/beneficiaries.js';

/** Crée directement une note dans le dossier d'un bénéficiaire. */
function createNote(beneficiaryId: number, userId: number, title: string) {
  return prisma.note.create({
    data: {
      title,
      content: 'Contenu',
      beneficiary_id: beneficiaryId,
      user_id: userId,
    },
  });
}

/** Deux dossiers, chacun avec une note, et un agent connecté. */
async function setup() {
  const { agent, user } = await loginAgent();
  const durand = await createBeneficiary(user.user_id, { lastName: 'Durand' });
  const petit = await createBeneficiary(user.user_id, { lastName: 'Petit' });
  const durandNote = await createNote(
    durand.beneficiary_id,
    user.user_id,
    'Point CAF',
  );
  const petitNote = await createNote(
    petit.beneficiary_id,
    user.user_id,
    'Point famille',
  );
  return { agent, durand, petit, durandNote, petitNote };
}

const appointmentTimes = {
  startAt: '2026-12-14T09:00:00.000Z',
  endAt: '2026-12-14T10:00:00.000Z',
};

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Notes liées à une tâche', () => {
  it("lie une note du dossier d'un des bénéficiaires", async () => {
    const { agent, durand, durandNote } = await setup();

    const response = await agent.post('/api/tasks').send({
      title: 'Relancer la CAF',
      beneficiaryIds: [durand.beneficiary_id],
      noteIds: [durandNote.note_id],
    });

    expect(response.status).toBe(201);
    expect(response.body.task.notes).toEqual([
      {
        id: durandNote.note_id,
        title: 'Point CAF',
        beneficiaryId: durand.beneficiary_id,
      },
    ]);
  });

  it("refuse une note d'un autre dossier", async () => {
    const { agent, durand, petitNote } = await setup();

    const response = await agent.post('/api/tasks').send({
      title: 'Relancer la CAF',
      beneficiaryIds: [durand.beneficiary_id],
      noteIds: [petitNote.note_id],
    });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe(
      "Une note liée doit appartenir au dossier d'un des bénéficiaires.",
    );
    expect(await prisma.task.count()).toBe(0);
  });

  it('refuse une note sur une tâche sans bénéficiaire', async () => {
    const { agent, durandNote } = await setup();

    const response = await agent.post('/api/tasks').send({
      title: 'Tâche générale',
      noteIds: [durandNote.note_id],
    });

    expect(response.status).toBe(400);
  });

  it("délie les notes d'un bénéficiaire retiré de la tâche", async () => {
    const { agent, durand, petit, durandNote, petitNote } = await setup();
    const created = await agent.post('/api/tasks').send({
      title: 'Suivi',
      beneficiaryIds: [durand.beneficiary_id, petit.beneficiary_id],
      noteIds: [durandNote.note_id, petitNote.note_id],
    });

    const response = await agent
      .patch(`/api/tasks/${created.body.task.id}`)
      .send({ beneficiaryIds: [durand.beneficiary_id] });

    expect(response.status).toBe(200);
    expect(response.body.task.notes).toEqual([
      {
        id: durandNote.note_id,
        title: 'Point CAF',
        beneficiaryId: durand.beneficiary_id,
      },
    ]);
  });

  it('garde les notes quand seuls les autres champs changent', async () => {
    const { agent, durand, durandNote } = await setup();
    const created = await agent.post('/api/tasks').send({
      title: 'Suivi',
      beneficiaryIds: [durand.beneficiary_id],
      noteIds: [durandNote.note_id],
    });

    const response = await agent
      .patch(`/api/tasks/${created.body.task.id}`)
      .send({ title: 'Suivi CAF' });

    expect(response.body.task.notes).toHaveLength(1);
  });
});

describe('Notes liées à un rendez-vous', () => {
  it("lie une note du dossier d'un des bénéficiaires", async () => {
    const { agent, durand, durandNote } = await setup();

    const response = await agent.post('/api/appointments').send({
      title: 'Rendez-vous CAF',
      ...appointmentTimes,
      beneficiaryIds: [durand.beneficiary_id],
      noteIds: [durandNote.note_id],
    });

    expect(response.status).toBe(201);
    expect(response.body.appointment.notes).toEqual([
      {
        id: durandNote.note_id,
        title: 'Point CAF',
        beneficiaryId: durand.beneficiary_id,
      },
    ]);
  });

  it("refuse une note d'un autre dossier lors d'une modification", async () => {
    const { agent, durand, petitNote } = await setup();
    const created = await agent.post('/api/appointments').send({
      title: 'Rendez-vous CAF',
      ...appointmentTimes,
      beneficiaryIds: [durand.beneficiary_id],
    });

    const response = await agent
      .patch(`/api/appointments/${created.body.appointment.id}`)
      .send({ noteIds: [petitNote.note_id] });

    expect(response.status).toBe(400);
  });
});
