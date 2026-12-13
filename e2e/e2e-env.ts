/**
 * Réglages des tests de bout en bout.
 * Ports dédiés : jamais ceux du back (3000) et du front (5173) de développement,
 * pour ne jamais lancer les tests sur l'application ouverte (et sa base de dev).
 */
export const API_PORT = 3100;
export const FRONT_PORT = 5174;
export const FRONT_URL = `http://localhost:${FRONT_PORT}`;

/** Base de test : vidée puis remplie avec le seed avant chaque lancement. */
export const DATABASE_URL =
  process.env.E2E_DATABASE_URL ??
  'postgresql://oriaa:oriaa@localhost:5432/oriaa_test';

/**
 * Variables du back pendant les tests (serveur, migrations et seed).
 * Valeurs locales et jetables, pas des secrets.
 */
export const API_ENV = {
  PORT: String(API_PORT),
  DATABASE_URL,
  FRONTEND_URL: FRONT_URL,
  NODE_ENV: 'test',
  JWT_SECRET: 'e2e-secret-only-for-local-tests-0123456789',
};

/** Boîte de réception Mailpit (docker compose en local, service de la CI). */
export const MAILPIT_URL = process.env.MAILPIT_URL ?? 'http://localhost:8025';

/** Comptes créés par le seed (apps/back/prisma/seed/users.seed.ts). */
export const SEED_PASSWORD = 'Oriaa123!';
export const SEED_USER = {
  email: 'george.orwell@oriaa.test',
  firstName: 'George',
};
/** Compte dont le mot de passe est changé par le test « mot de passe oublié ». */
export const RESET_USER = {
  email: 'paul.lemaire@oriaa.test',
  firstName: 'Paul',
};
