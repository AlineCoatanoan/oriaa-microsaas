import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

/**
 * Contrôle automatique de l'accessibilité avec axe-core, sur les pages principales.
 * Règles WCAG 2.1 niveaux A et AA, la base du RGAA 4.1.
 * axe ne détecte qu'une partie des problèmes : il complète les vérifications
 * manuelles (clavier, lecteur d'écran), sans les remplacer.
 */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** Attend que la page ait fini de charger ses données, puis lance axe. */
async function expectNoViolations(page: Page) {
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForLoadState('networkidle');

  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

  expect(results.violations).toEqual([]);
}

const publicPages = [
  { name: 'Connexion', path: '/login' },
  { name: 'Mot de passe oublié', path: '/forgot-password' },
  { name: 'Mentions légales', path: '/mentions-legales' },
];

const privatePages = [
  { name: 'Accueil', path: '/' },
  { name: 'Bénéficiaires', path: '/beneficiaries' },
  { name: 'Nouveau bénéficiaire', path: '/beneficiaries/new' },
  { name: 'Tâches', path: '/tasks' },
  { name: 'Planning', path: '/planning?view=week' },
  { name: 'Profil', path: '/profile' },
];

test.describe('Accessibilité (axe)', () => {
  for (const { name, path } of publicPages) {
    test(`${name} : aucune erreur détectée`, async ({ page }) => {
      await page.goto(path);
      await expectNoViolations(page);
    });
  }

  test.describe('après connexion', () => {
    test.beforeEach(async ({ page }) => {
      await new LoginPage(page).signIn();
    });

    for (const { name, path } of privatePages) {
      test(`${name} : aucune erreur détectée`, async ({ page }) => {
        await page.goto(path);
        await expectNoViolations(page);
      });
    }

    test('Fiche bénéficiaire : aucune erreur détectée', async ({ page }) => {
      // Premier dossier de la liste (données du seed)
      await page.goto('/beneficiaries');
      await page
        .getByRole('link', { name: /^Voir la fiche de / })
        .first()
        .click();
      await expectNoViolations(page);
    });
  });
});
