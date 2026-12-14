import { beforeAll, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '@/app/router';

const person = { id: 1, firstName: 'George', lastName: 'Orwell' };

const responses: Record<string, unknown> = {
  '/api/auth/session': { user: { ...person, role: 'user' } },
  '/api/beneficiaries/10': {
    beneficiary: {
      id: 10,
      lastName: 'Durand',
      firstName: 'Paul',
      pathwayStatus: 'En cours',
      entryDate: '2026-01-05',
      createdAt: '2026-01-05T10:00:00.000Z',
      archivedAt: null,
      referent: person,
    },
  },
  '/api/beneficiaries/10/notes': {
    notes: [
      {
        id: 100,
        title: 'Point CAF',
        content: 'Dossier complet envoyé.',
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-01T10:00:00.000Z',
        author: person,
        beneficiaryId: 10,
      },
    ],
  },
};

beforeAll(async () => {
  // La fiche est chargée à la demande (lazy) : on l'importe à l'avance pour
  // que ce temps de chargement ne compte pas dans le délai des findBy…
  await import('@/features/beneficiaries/BeneficiaryPage');

  // jsdom ne sait pas ouvrir une fenêtre <dialog> : on simule showModal et close
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.open = false;
  };
}, 20_000);

describe('BeneficiaryNotes : arrivée par un lien vers une note', () => {
  it("ouvre l'onglet Notes et la note demandée", async () => {
    // Les autres onglets (tâches, rendez-vous…) reçoivent des listes vides
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const path = String(input);
      const body = responses[path] ?? {
        tasks: [],
        appointments: [],
        documents: [],
        users: [],
      };
      return new Response(JSON.stringify(body));
    });

    const router = createMemoryRouter(routes, {
      initialEntries: ['/beneficiaries/10?onglet=notes&note=100'],
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );

    expect(
      await screen.findByRole('dialog', { name: 'Point CAF' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Dossier complet envoyé.')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Notes/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });
});
