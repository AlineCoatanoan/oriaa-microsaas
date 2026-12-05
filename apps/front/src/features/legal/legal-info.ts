/**
 * Informations affichées sur les pages légales, réunies ici pour être
 * mises à jour en un seul endroit (au déploiement notamment).
 */
export const LEGAL_INFO = {
  editor: 'Aline Coatanoan',
  contactEmail: 'acoatanoan.apprenant@simplon.co',
  /** Date de dernière mise à jour des pages légales. */
  updatedAt: '5 décembre 2026',
  /**
   * Hébergeur : à renseigner à la mise en production (nom, adresse,
   * téléphone, lieu d'hébergement des données). Tant qu'il est vide,
   * les pages indiquent que l'application n'est pas encore en ligne.
   */
  hosting: undefined as
    | { name: string; address: string; phone?: string; location: string }
    | undefined,
};
