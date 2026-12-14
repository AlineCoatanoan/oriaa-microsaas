/** Note liée à une tâche ou à un rendez-vous, telle que renvoyée par l'API. */
export type LinkedNote = { id: number; title: string; beneficiaryId: number };

/** Paramètres d'URL lus par la fiche bénéficiaire pour ouvrir une note. */
export const NOTE_TAB = 'notes';
export const TAB_PARAM = 'onglet';
export const NOTE_PARAM = 'note';

/** Lien vers une note : la fiche de son bénéficiaire, onglet Notes, note ouverte. */
export function noteLink({ id, beneficiaryId }: LinkedNote) {
  return `/beneficiaries/${beneficiaryId}?${TAB_PARAM}=${NOTE_TAB}&${NOTE_PARAM}=${id}`;
}
