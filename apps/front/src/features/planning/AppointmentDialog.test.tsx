import { beforeAll, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { UseQueryResult } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { AppointmentDialog } from './AppointmentDialog';
import type { Appointment } from './types';

const appointment: Appointment = {
  id: 1,
  title: 'Entretien de suivi',
  description: null,
  location: 'Bureau 2',
  startAt: '2026-12-14T09:30:00.000Z',
  endAt: '2026-12-14T10:15:00.000Z',
  isArchived: false,
  user: { id: 1, name: 'George Orwell', status: 'active' },
  beneficiaries: [],
  notes: [
    { id: 10, title: 'Point administratif', beneficiaryId: 3 },
    { id: 11, title: 'Ouverture des droits RSA', beneficiaryId: 3 },
  ],
};

// jsdom ne sait pas ouvrir une fenêtre <dialog> : on simule showModal et close
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.open = false;
  };
});

describe('AppointmentDialog', () => {
  it('affiche les notes liées au rendez-vous', () => {
    render(
      <MemoryRouter>
        <AppointmentDialog
          open
          query={
            {
              data: appointment,
              status: 'success',
              isPending: false,
              isError: false,
              isSuccess: true,
            } as UseQueryResult<Appointment>
          }
          onClose={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Notes liées')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Point administratif' }),
    ).toHaveAttribute('href', '/beneficiaries/3?onglet=notes&note=10');
    expect(screen.getByText('Ouverture des droits RSA')).toBeInTheDocument();
  });
});
