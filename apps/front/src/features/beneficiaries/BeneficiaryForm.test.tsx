import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '@/app/router';

/** Affiche la page de création avec la personne connectée et les comptes donnés. */
function renderNewBeneficiary(
  role: 'admin' | 'user',
  users: { id: number; firstName: string; lastName: string; role: string }[],
) {
  const responses: Record<string, unknown> = {
    '/api/auth/session': { user: { id: 1, firstName: 'Aline', role } },
    '/api/users': { users },
  };
  vi.spyOn(globalThis, 'fetch').mockImplementation(
    async (input) => new Response(JSON.stringify(responses[String(input)])),
  );

  const router = createMemoryRouter(routes, {
    initialEntries: ['/beneficiaries/new'],
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

const admin = {
  id: 1,
  firstName: 'Aline',
  lastName: 'Coatanoan',
  role: 'admin',
};

describe('BeneficiaryForm', () => {
  it("explique à un admin pourquoi aucun référent n'est proposé", async () => {
    renderNewBeneficiary('admin', [admin]);

    expect(
      await screen.findByText(
        "Aucun travailleur social disponible : créez d'abord un compte utilisateur dans Administration.",
      ),
    ).toBeInTheDocument();
  });

  it('ne montre pas ce message quand un référent est disponible', async () => {
    renderNewBeneficiary('admin', [
      admin,
      { id: 2, firstName: 'George', lastName: 'Orwell', role: 'user' },
    ]);

    expect(
      await screen.findByRole('option', { name: 'George Orwell' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Aucun travailleur social disponible/),
    ).not.toBeInTheDocument();
  });
});
