import type { Locator, Page } from '@playwright/test';

/** Page « Mot de passe oublié » : demande du lien par e-mail. */
export class ForgotPasswordPage {
  readonly email: Locator;
  readonly submit: Locator;
  readonly sentHeading: Locator;

  constructor(readonly page: Page) {
    this.email = page.getByLabel('Adresse e-mail');
    this.submit = page.getByRole('button', { name: 'Recevoir le lien' });
    this.sentHeading = page.getByRole('heading', {
      name: 'Vérifiez vos e-mails',
    });
  }

  async requestLink(email: string) {
    await this.email.fill(email);
    await this.submit.click();
  }
}

/** Page ouverte depuis le lien de l'e-mail : choix du nouveau mot de passe. */
export class ResetPasswordPage {
  readonly password: Locator;
  readonly confirmPassword: Locator;
  readonly submit: Locator;

  constructor(readonly page: Page) {
    this.password = page.getByLabel('Nouveau mot de passe', { exact: true });
    this.confirmPassword = page.getByLabel('Confirmer le nouveau mot de passe');
    this.submit = page.getByRole('button', {
      name: 'Enregistrer le mot de passe',
    });
  }

  async choosePassword(password: string) {
    await this.password.fill(password);
    await this.confirmPassword.fill(password);
    await this.submit.click();
  }
}
