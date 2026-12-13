import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { PlanningPage } from '../pages/PlanningPage';

/** Un mercredi fixe : le test ne dépend ni du jour ni de l'heure où il tourne. */
const appointment = {
  title: `Entretien de suivi ${Date.now()}`,
  date: '2027-01-13',
  start: '10:00',
  end: '11:00',
  location: 'Bureau 2',
};

test.describe('Planning', () => {
  test('crée un rendez-vous, le consulte puis le supprime', async ({
    page,
  }) => {
    await new LoginPage(page).signIn();
    const planningPage = new PlanningPage(page);
    await planningPage.gotoWeek(appointment.date);

    // Création : la fenêtre se ferme et le rendez-vous apparaît dans la grille
    await planningPage.create(appointment);
    await expect(planningPage.formDialog).toBeHidden();
    await expect(planningPage.appointment(appointment.title)).toBeVisible();

    // Consultation : le détail reprend le lieu saisi
    await planningPage.appointment(appointment.title).click();
    const details = planningPage.detailsDialog(appointment.title);
    await expect(details).toBeVisible();
    await expect(details).toContainText(appointment.location);
    await details.getByRole('button', { name: 'Fermer' }).click();

    // Suppression, après confirmation
    await planningPage.delete(appointment.title);
    await expect(planningPage.appointment(appointment.title)).toBeHidden();
  });
});
