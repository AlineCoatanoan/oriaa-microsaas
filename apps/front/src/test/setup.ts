import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup, configure } from '@testing-library/react';

// Délai d'attente des findBy… et waitFor : 1 s par défaut, trop court quand
// la machine (ou la CI) est chargée. 3 s évitent les échecs au hasard.
configure({ asyncUtilTimeout: 3000 });

// Retire le composant affiché après chaque test
afterEach(() => {
  cleanup();
});
