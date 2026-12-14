import { queryOptions, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/app/query-keys';
import { api } from '@/lib/api';
import type { Note } from './types';

/** Requête des notes d'un bénéficiaire (partagée par useNotes et LinkedNotesField). */
export const notesQuery = (beneficiaryId: number) =>
  queryOptions({
    queryKey: queryKeys.notes.list(beneficiaryId),
    queryFn: async () => {
      const { notes } = await api<{ notes: Note[] }>(
        `/beneficiaries/${beneficiaryId}/notes`,
      );
      return notes;
    },
  });

/** Notes d'un bénéficiaire, de la plus récente à la plus ancienne. */
export function useNotes(beneficiaryId: number) {
  return useQuery(notesQuery(beneficiaryId));
}
