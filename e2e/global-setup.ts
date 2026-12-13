import { execSync } from 'node:child_process';
import { API_ENV, DATABASE_URL } from './e2e-env';

/**
 * Avant tous les tests : base de test remise à zéro (migrations),
 * puis remplie avec les données de démonstration (seed).
 * Chaque lancement part ainsi des mêmes données.
 */
export default function globalSetup() {
  // Sécurité : ne jamais vider une autre base que la base de test
  if (!DATABASE_URL.includes('oriaa_test')) {
    throw new Error('Les tests E2E ne tournent que sur la base oriaa_test.');
  }

  const options = {
    env: { ...process.env, ...API_ENV },
    stdio: 'inherit',
  } as const;
  execSync('pnpm --filter back exec prisma migrate reset --force', options);
  execSync('pnpm --filter back exec prisma db seed', options);
}
