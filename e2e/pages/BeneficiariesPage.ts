import type { Locator, Page } from '@playwright/test';
import { MainMenu } from './MainMenu';

/** Liste des bénéficiaires. */
export class BeneficiariesPage {
  readonly addLink: Locator;
  readonly search: Locator;
  readonly archivedButton: Locator;

  constructor(readonly page: Page) {
    this.addLink = page.getByRole('link', { name: 'Ajouter un bénéficiaire' });
    this.search = page.getByLabel('Rechercher un bénéficiaire');
    this.archivedButton = page
      .getByRole('group', { name: 'Bénéficiaires affichés' })
      .getByRole('button', { name: 'Archivés' });
  }

  async goto() {
    await this.page.goto('/beneficiaries');
  }

  /** Ouvre la liste depuis le menu, comme une personne qui utilise l'appli. */
  async openFromMenu() {
    await new MainMenu(this.page).open('Bénéficiaires');
  }

  async searchFor(text: string) {
    await this.search.fill(text);
  }

  async showArchived() {
    await this.archivedButton.click();
  }

  /** Lien vers la fiche d'un dossier, dans la liste. */
  beneficiaryLink(name: string) {
    return this.page.getByRole('link', { name: `Voir la fiche de ${name}` });
  }
}
