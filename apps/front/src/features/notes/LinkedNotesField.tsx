import { useQueries } from '@tanstack/react-query';
import { CheckboxGroup } from '@/components/ui/checkbox-group';
import { formatDate, toDateKey } from '@/lib/dates';
import type { Option } from '@/lib/options';
import { notesQuery } from './useNotes';

type LinkedNotesFieldProps = {
  /** Bénéficiaires cochés dans le formulaire : seules leurs notes sont proposées. */
  beneficiaries: Option[];
  /** Notes déjà liées (modification). */
  defaultChecked: number[];
  error?: string;
};

/**
 * Choix des notes liées à une tâche ou à un rendez-vous.
 * Règle métier (vérifiée aussi par l'API) : une note liée appartient au dossier
 * de l'un des bénéficiaires. Décocher un bénéficiaire retire ses notes de la liste,
 * elles ne sont donc plus envoyées.
 */
export function LinkedNotesField({
  beneficiaries,
  defaultChecked,
  error,
}: LinkedNotesFieldProps) {
  const queries = useQueries({
    queries: beneficiaries.map(({ id }) => notesQuery(id)),
  });

  // Avec plusieurs bénéficiaires, le nom précise de quel dossier vient la note
  const showName = beneficiaries.length > 1;
  const options: Option[] = beneficiaries.flatMap((beneficiary, index) =>
    (queries[index].data ?? []).map((note) => {
      const date = formatDate(toDateKey(new Date(note.createdAt)));
      return {
        id: note.id,
        label: showName
          ? `${note.title} (${beneficiary.label}, ${date})`
          : `${note.title} (${date})`,
      };
    }),
  );

  // La liste reste affichée pendant les chargements : les cases déjà cochées sont gardées
  const isLoading = queries.some((query) => query.isPending);
  const hasFailed = queries.some((query) => query.isError);
  const emptyMessage =
    beneficiaries.length === 0
      ? 'Cochez un bénéficiaire pour pouvoir lier une de ses notes.'
      : isLoading
        ? 'Chargement des notes…'
        : 'Aucune note dans le dossier des bénéficiaires cochés.';

  return (
    <>
      <CheckboxGroup
        legend="Notes liées (facultatif)"
        name="noteIds"
        options={options}
        defaultChecked={defaultChecked}
        error={error}
        emptyMessage={emptyMessage}
      />
      {hasFailed && (
        <p className="text-sm text-danger">
          Certaines notes n'ont pas pu être chargées.
        </p>
      )}
    </>
  );
}
