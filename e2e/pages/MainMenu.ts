import type { Locator, Page } from '@playwright/test';

/** Menu principal, présent sur toutes les pages après connexion. */
export class MainMenu {
  readonly navigation: Locator;
  readonly logoutButton: Locator;

  constructor(readonly page: Page) {
    this.navigation = page.getByRole('navigation', {
      name: 'Navigation principale',
    });
    this.logoutButton = page.getByRole('button', { name: 'Se déconnecter' });
  }

  /** Ouvre une page du menu : « Bénéficiaires », « Tâches »… */
  async open(name: string) {
    await this.navigation.getByRole('link', { name }).click();
  }

  async logout() {
    await this.logoutButton.click();
  }
}
