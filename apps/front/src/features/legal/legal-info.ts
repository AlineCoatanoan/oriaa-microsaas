/**
 * Informations affichées sur les pages légales, réunies ici pour être
 * mises à jour en un seul endroit (au déploiement notamment).
 */
export const LEGAL_INFO = {
  editor: 'Aline Coatanoan',
  contactEmail: 'acoatanoan.apprenant@simplon.co',
  /** Date de dernière mise à jour des pages légales. */
  updatedAt: '6 décembre 2026',
  /** Hébergeurs : celui de l'application et celui de la base de données. */
  hosting: [
    {
      role: "L'application",
      name: 'Render Services, Inc.',
      address:
        '525 Brannan Street, Suite 300, San Francisco, CA 94107, États-Unis',
      location: 'Francfort (Allemagne)',
    },
    {
      role: 'La base de données',
      name: 'Databricks, Inc., société mère de Neon, LLC (service Neon)',
      address: 'One Sansome Street, San Francisco, CA, États-Unis',
      location: 'Francfort (Allemagne)',
    },
  ] as {
    role: string;
    name: string;
    address: string;
    phone?: string;
    location: string;
  }[],
};
