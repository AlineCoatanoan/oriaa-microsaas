import type { Locator, Page } from '@playwright/test';

/** Formulaire de création d'un dossier. */
export class BeneficiaryFormPage {
  readonly heading: Locator;
  readonly lastName: Locator;
  readonly firstName: Locator;
  readonly entryDate: Locator;
  readonly save: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Nouveau bénéficiaire' });
    // Par le rôle et le nom accessible : l'astérisque des champs obligatoires est ignoré
    this.lastName = page.getByRole('textbox', { name: 'Nom', exact: true });
    this.firstName = page.getByRole('textbox', { name: 'Prénom', exact: true });
    this.entryDate = page.getByLabel("Date d'entrée");
    this.save = page.getByRole('button', { name: 'Enregistrer' });
  }

  /** Remplit les champs obligatoires et enregistre (référent : la personne connectée, par défaut). */
  async create(data: {
    lastName: string;
    firstName: string;
    entryDate: string;
  }) {
    await this.lastName.fill(data.lastName);
    await this.firstName.fill(data.firstName);
    await this.entryDate.fill(data.entryDate);
    await this.save.click();
  }
}
