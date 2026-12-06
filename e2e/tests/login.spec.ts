import { test, expect } from '@playwright/test';
import { SEED_USER } from '../e2e-env';
import { LoginPage } from '../pages/LoginPage';

test.describe('Connexion', () => {
  test("connecte une personne et ouvre l'accueil", async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.login();

    await expect(page).toHaveURL('/');
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: `Bonjour ${SEED_USER.firstName}`,
      }),
    ).toBeVisible();
  });

  test('refuse un mauvais mot de passe', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.login(SEED_USER.email, 'MauvaisMotDePasse');

    await expect(loginPage.error).toHaveText(
      'Email ou mot de passe incorrect.',
    );
    await expect(page).toHaveURL('/login');
  });

  test('renvoie vers la connexion une personne non connectée', async ({
    page,
  }) => {
    await page.goto('/beneficiaries');

    await expect(page).toHaveURL('/login');
  });
});
