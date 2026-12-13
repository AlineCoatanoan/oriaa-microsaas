import type { Locator, Page } from '@playwright/test';

type NewAppointment = {
  title: string;
  /** AAAA-MM-JJ */
  date: string;
  /** HH:MM */
  start: string;
  end: string;
  location?: string;
};

/** Planning : grille de la semaine et fenêtres des rendez-vous. */
export class PlanningPage {
  readonly newButton: Locator;
  readonly grid: Locator;
  readonly formDialog: Locator;
  readonly deleteDialog: Locator;

  constructor(readonly page: Page) {
    this.newButton = page.getByRole('button', { name: 'Nouveau rendez-vous' });
    this.grid = page.getByRole('region', { name: 'Grille du planning' });
    this.formDialog = page.getByRole('dialog', { name: 'Nouveau rendez-vous' });
    this.deleteDialog = page.getByRole('dialog', {
      name: 'Supprimer le rendez-vous',
    });
  }

  /** Ouvre la semaine qui contient cette date (AAAA-MM-JJ). */
  async gotoWeek(date: string) {
    await this.page.goto(`/planning?view=week&date=${date}`);
  }

  /** Crée un rendez-vous ; la personne connectée est en charge par défaut. */
  async create(appointment: NewAppointment) {
    await this.newButton.click();
    const dialog = this.formDialog;
    await dialog
      .getByRole('textbox', { name: 'Motif', exact: true })
      .fill(appointment.title);
    await dialog.getByLabel('Date').fill(appointment.date);
    await dialog.getByLabel('Début').fill(appointment.start);
    await dialog.getByLabel('Fin').fill(appointment.end);
    if (appointment.location) {
      await dialog.getByLabel('Lieu').fill(appointment.location);
    }
    await dialog.getByRole('button', { name: 'Enregistrer' }).click();
  }

  /** Bloc d'un rendez-vous dans la grille, retrouvé par son motif. */
  appointment(title: string) {
    return this.grid.getByRole('button', { name: title });
  }

  /** Fenêtre de détail d'un rendez-vous (son titre est le motif). */
  detailsDialog(title: string) {
    return this.page.getByRole('dialog', { name: title });
  }

  /** Ouvre le rendez-vous, puis le supprime en confirmant. */
  async delete(title: string) {
    await this.appointment(title).click();
    await this.detailsDialog(title)
      .getByRole('button', { name: 'Supprimer' })
      .click();
    await this.deleteDialog.getByRole('button', { name: 'Supprimer' }).click();
  }
}
