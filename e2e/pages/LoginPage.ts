import { expect, type Locator, type Page } from '@playwright/test';
import { SEED_PASSWORD, SEED_USER } from '../e2e-env';

/** Page de connexion. */
export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;

  constructor(readonly page: Page) {
    this.email = page.getByLabel('Adresse e-mail');
    this.password = page.getByLabel('Mot de passe', { exact: true });
    this.submit = page.getByRole('button', { name: 'Se connecter' });
    this.error = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/login');
  }

  /** Remplit le formulaire et l'envoie (compte de George par défaut). */
  async login(email = SEED_USER.email, password = SEED_PASSWORD) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }

  /** Raccourci pour les autres tests : connexion réussie, accueil affiché. */
  async signIn(email = SEED_USER.email) {
    await this.goto();
    await this.login(email);
    await expect(this.page).toHaveURL('/');
  }
}
