import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { TaskPage } from '../pages/TaskPage';

const title = `Demande de logement social ${Date.now()}`;
const subtask = 'Rassembler les justificatifs';

test.describe('Tâches', () => {
  test('crée une tâche, gère une sous-tâche et le statut, puis la supprime', async ({
    page,
  }) => {
    await new LoginPage(page).signIn();
    const taskPage = new TaskPage(page);

    // Création : la fiche s'ouvre, au statut « À faire »
    await taskPage.create(title);
    await expect(page).toHaveURL(/\/tasks\/\d+$/);
    await expect(taskPage.heading).toHaveText(title);
    await expect(taskPage.status(title)).toHaveValue('À faire');

    // Changement de statut : message de confirmation, puis vérification après rechargement
    await taskPage.status(title).selectOption('En cours');
    await expect(
      taskPage.message(`Tâche « ${title} » : statut En cours.`),
    ).toBeVisible();
    await page.reload();
    await expect(taskPage.status(title)).toHaveValue('En cours');

    // Sous-tâche : ajout, cochée puis décochée, chaque fois enregistrée.
    // La case est désactivée pendant l'envoi : on attend qu'elle redevienne active.
    await taskPage.addSubtask(subtask);
    await expect(taskPage.subtask(subtask)).not.toBeChecked();
    await taskPage.subtask(subtask).check();
    await expect(taskPage.subtask(subtask)).toBeEnabled();
    await page.reload();
    await expect(taskPage.subtask(subtask)).toBeChecked();
    await taskPage.subtask(subtask).uncheck();
    await expect(taskPage.subtask(subtask)).toBeEnabled();
    await page.reload();
    await expect(taskPage.subtask(subtask)).not.toBeChecked();

    // Marquer terminée : le statut change et le bouton disparaît
    await taskPage.completeButton.click();
    await expect(taskPage.status(title)).toHaveValue('Terminée');
    await expect(taskPage.completeButton).toBeHidden();

    // Suppression, après confirmation : retour à la liste avec un message
    await taskPage.delete();
    await expect(page).toHaveURL('/tasks');
    await expect(
      taskPage.message(`La tâche « ${title} » a été supprimée.`),
    ).toBeVisible();
  });
});
