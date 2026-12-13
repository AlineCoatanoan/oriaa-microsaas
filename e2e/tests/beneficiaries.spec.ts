import { test, expect } from '@playwright/test';
import { BeneficiariesPage } from '../pages/BeneficiariesPage';
import { BeneficiaryFormPage } from '../pages/BeneficiaryFormPage';
import { BeneficiaryPage } from '../pages/BeneficiaryPage';
import { LoginPage } from '../pages/LoginPage';

/**
 * Nouveau dossier, avec un nom unique à chaque lancement : il ne se mélange
 * ni au seed ni au dossier d'une tentative précédente.
 */
const beneficiary = {
  lastName: `Testeur${Date.now()}`,
  firstName: 'Camille',
  entryDate: '2026-12-01',
};
const name = `${beneficiary.lastName} ${beneficiary.firstName}`;

// Les deux tests suivent la vie d'un même dossier : créé, puis archivé.
// Ils s'exécutent donc dans l'ordre, et le second est sauté si le premier échoue.
test.describe.configure({ mode: 'serial' });

test.describe('Dossier bénéficiaire', () => {
  let beneficiariesPage: BeneficiariesPage;
  let beneficiaryPage: BeneficiaryPage;

  test.beforeEach(async ({ page }) => {
    await new LoginPage(page).signIn();
    beneficiariesPage = new BeneficiariesPage(page);
    beneficiaryPage = new BeneficiaryPage(page);
  });

  test('crée un dossier puis le retrouve dans la liste', async ({ page }) => {
    const formPage = new BeneficiaryFormPage(page);

    await beneficiariesPage.openFromMenu();
    await beneficiariesPage.addLink.click();
    await expect(formPage.heading).toBeVisible();
    await formPage.create(beneficiary);

    // La fiche du nouveau dossier s'ouvre
    await expect(page).toHaveURL(/\/beneficiaries\/\d+$/);
    await expect(beneficiaryPage.heading).toHaveText(name);
    await expect(beneficiaryPage.status('En cours')).toBeVisible();

    // Et il apparaît dans la liste
    await beneficiariesPage.openFromMenu();
    await beneficiariesPage.searchFor(beneficiary.lastName);
    await expect(beneficiariesPage.beneficiaryLink(name)).toBeVisible();
  });

  test('archive un dossier : lecture seule et liste des archivés', async () => {
    await beneficiariesPage.goto();
    await beneficiariesPage.searchFor(beneficiary.lastName);
    await beneficiariesPage.beneficiaryLink(name).click();

    await beneficiaryPage.archive('2026-12-05');

    // Le dossier passe en lecture seule
    await expect(beneficiaryPage.unarchiveButton).toBeVisible();
    await expect(beneficiaryPage.editLink).toBeHidden();

    // Il quitte la liste des actifs pour celle des archivés
    await beneficiariesPage.openFromMenu();
    await beneficiariesPage.searchFor(beneficiary.lastName);
    await expect(beneficiariesPage.beneficiaryLink(name)).toBeHidden();
    await beneficiariesPage.showArchived();
    await expect(beneficiariesPage.beneficiaryLink(name)).toBeVisible();
  });
});
