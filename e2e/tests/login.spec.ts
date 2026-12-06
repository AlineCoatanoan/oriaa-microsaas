import { test, expect } from '@playwright/test';
import { SEED_PASSWORD, SEED_USER } from '../e2e-env';

test.describe('Connexion', () => {
  test("connecte une personne et ouvre l'accueil", async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Adresse e-mail').fill(SEED_USER.email);
    await page.getByLabel('Mot de passe', { exact: true }).fill(SEED_PASSWORD);
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page).toHaveURL('/');
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: `Bonjour ${SEED_USER.firstName}`,
      }),
    ).toBeVisible();
  });

  test('refuse un mauvais mot de passe', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Adresse e-mail').fill(SEED_USER.email);
    await page
      .getByLabel('Mot de passe', { exact: true })
      .fill('MauvaisMotDePasse');
    await page.getByRole('button', { name: 'Se connecter' }).click();

    await expect(page.getByRole('alert')).toHaveText(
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
