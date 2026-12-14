import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/app/query-keys';
import { api } from '@/lib/api';
import type { Note } from './types';

export function useDeleteNote({ id, beneficiaryId }: Note) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      api<void>(`/beneficiaries/${beneficiaryId}/notes/${id}`, {
        method: 'DELETE',
      }),
    // Le titre des notes s'affiche aussi sur les tâches et rendez-vous qui les lient
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.notes.list(beneficiaryId),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.appointments.all,
        }),
      ]),
  });
}
