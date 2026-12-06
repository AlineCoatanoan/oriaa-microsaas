import type { Locator, Page } from '@playwright/test';

/** Fiche d'un dossier bénéficiaire. */
export class BeneficiaryPage {
  readonly heading: Locator;
  readonly editLink: Locator;
  readonly archiveButton: Locator;
  readonly unarchiveButton: Locator;
  readonly archiveDialog: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.editLink = page.getByRole('link', { name: 'Modifier' });
    this.archiveButton = page.getByRole('button', { name: 'Archiver' });
    this.unarchiveButton = page.getByRole('button', { name: 'Désarchiver' });
    this.archiveDialog = page.getByRole('dialog', {
      name: 'Archiver le dossier',
    });
  }

  /** Statut du parcours affiché sous le nom (« En cours », « Sortie »…). */
  status(label: string) {
    return this.page.getByText(label, { exact: true });
  }

  /** Archive le dossier avec la date de sortie donnée (AAAA-MM-JJ). */
  async archive(exitDate: string) {
    await this.archiveButton.click();
    await this.archiveDialog.getByLabel('Date de sortie').fill(exitDate);
    await this.archiveDialog.getByRole('button', { name: 'Archiver' }).click();
  }
}
