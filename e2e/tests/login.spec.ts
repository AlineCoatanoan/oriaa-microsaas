import { test, expect } from '@playwright/test';
import { SEED_USER } from '../e2e-env';
import { LoginPage } from '../pages/LoginPage';
import { MainMenu } from '../pages/MainMenu';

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

  test('déconnecte la personne : les pages protégées ne sont plus accessibles', async ({
    page,
  }) => {
    await new LoginPage(page).signIn();

    await new MainMenu(page).logout();

    await expect(page).toHaveURL('/login');
    // Le cookie de connexion a été supprimé : retour à l'accueil impossible
    await page.goto('/');
    await expect(page).toHaveURL('/login');
  });
});
