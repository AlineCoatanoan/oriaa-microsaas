import type { Locator, Page } from '@playwright/test';

/** Création d'une tâche, puis sa fiche (statut, sous-tâches, suppression). */
export class TaskPage {
  readonly menuLink: Locator;
  readonly addLink: Locator;
  readonly heading: Locator;
  readonly completeButton: Locator;
  readonly deleteButton: Locator;
  readonly deleteDialog: Locator;
  readonly newSubtask: Locator;
  readonly addSubtaskButton: Locator;

  constructor(readonly page: Page) {
    this.menuLink = page
      .getByRole('navigation', { name: 'Navigation principale' })
      .getByRole('link', { name: 'Tâches' });
    this.addLink = page.getByRole('link', { name: 'Ajouter une tâche' });
    this.heading = page.getByRole('heading', { level: 1 });
    this.completeButton = page.getByRole('button', {
      name: 'Marquer terminée',
    });
    this.deleteButton = page.getByRole('button', {
      name: 'Supprimer la tâche',
    });
    this.deleteDialog = page.getByRole('dialog', {
      name: 'Supprimer la tâche',
    });
    this.newSubtask = page.getByRole('textbox', {
      name: 'Nouvelle sous-tâche',
    });
    this.addSubtaskButton = page.getByRole('button', {
      name: 'Ajouter',
      exact: true,
    });
  }

  /** Depuis la liste des tâches : nouvelle tâche (la personne connectée en est chargée). */
  async create(title: string) {
    await this.menuLink.click();
    await this.addLink.click();
    await this.page
      .getByRole('textbox', { name: 'Titre', exact: true })
      .fill(title);
    await this.page.getByRole('button', { name: 'Enregistrer' }).click();
  }

  /** Liste déroulante du statut, sous le titre de la tâche. */
  status(title: string) {
    return this.page.getByRole('combobox', {
      name: `Statut de la tâche « ${title} »`,
    });
  }

  /** Message de retour après une action, dans une zone annoncée aux lecteurs d'écran. */
  message(text: string) {
    return this.page.getByRole('status').filter({ hasText: text });
  }

  async addSubtask(label: string) {
    await this.newSubtask.fill(label);
    await this.addSubtaskButton.click();
  }

  /** Case à cocher d'une sous-tâche, nommée par son libellé. */
  subtask(label: string) {
    return this.page.getByRole('checkbox', { name: label });
  }

  async delete() {
    await this.deleteButton.click();
    await this.deleteDialog.getByRole('button', { name: 'Supprimer' }).click();
  }
}
