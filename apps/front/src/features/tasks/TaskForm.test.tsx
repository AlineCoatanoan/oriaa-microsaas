import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '@/app/router';

const responses: Record<string, unknown> = {
  '/api/auth/session': { user: { id: 1, firstName: 'George', role: 'user' } },
  '/api/users': {
    users: [{ id: 1, firstName: 'George', lastName: 'Orwell', role: 'user' }],
  },
  '/api/beneficiaries?archived=false': {
    beneficiaries: [
      { id: 10, lastName: 'Durand', firstName: 'Paul' },
      { id: 20, lastName: 'Petit', firstName: 'Léa' },
    ],
  },
  '/api/beneficiaries/10/notes': {
    notes: [
      { id: 100, title: 'Point CAF', createdAt: '2026-12-01T10:00:00.000Z' },
    ],
  },
  '/api/beneficiaries/20/notes': {
    notes: [
      {
        id: 200,
        title: 'Situation familiale',
        createdAt: '2026-12-02T10:00:00.000Z',
      },
    ],
  },
};

/** Affiche la page « Nouvelle tâche » ; renvoie le faux fetch pour lire l'envoi. */
function renderNewTask() {
  const fetchMock = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input, init) => {
      if (init?.method === 'POST') {
        return new Response(JSON.stringify({ task: { id: 5 } }), {
          status: 201,
        });
      }
      return new Response(JSON.stringify(responses[String(input)]));
    });

  const router = createMemoryRouter(routes, { initialEntries: ['/tasks/new'] });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return fetchMock;
}

describe('TaskForm : notes liées', () => {
  it('ne propose des notes que pour les bénéficiaires cochés', async () => {
    renderNewTask();

    expect(
      await screen.findByText(
        'Cochez un bénéficiaire pour pouvoir lier une de ses notes.',
      ),
    ).toBeInTheDocument();

    fireEvent.click(await screen.findByLabelText('Durand Paul'));

    expect(
      await screen.findByLabelText('Point CAF (01/12/2026)'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Situation familiale/)).not.toBeInTheDocument();
  });

  it('envoie les notes cochées avec la tâche', async () => {
    const fetchMock = renderNewTask();

    fireEvent.change(await screen.findByLabelText(/Titre/), {
      target: { value: 'Relancer la CAF' },
    });
    fireEvent.click(await screen.findByLabelText('Durand Paul'));
    fireEvent.click(await screen.findByLabelText('Point CAF (01/12/2026)'));
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    const findPost = () =>
      fetchMock.mock.calls.find(([, init]) => init?.method === 'POST');
    await waitFor(() => expect(findPost()).toBeDefined());
    expect(JSON.parse(String(findPost()?.[1]?.body))).toMatchObject({
      beneficiaryIds: [10],
      noteIds: [100],
    });
  });
});
