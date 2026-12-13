import { describe, it, expect } from 'vitest';
import { ALL_PEOPLE, readPersonParam } from './usePersonFilter';

describe('readPersonParam', () => {
  it("applique le filtre enregistré quand l'URL ne contient rien", () => {
    expect(readPersonParam(null, 4)).toBe(4);
  });

  it('affiche tout le monde avec la valeur « all »', () => {
    expect(readPersonParam(ALL_PEOPLE, 4)).toBeUndefined();
  });

  it("retient l'identifiant valide de l'URL", () => {
    expect(readPersonParam('7', 4)).toBe(7);
  });

  it.each(['abc', '', '0', '-3', '2.5'])(
    'ignore la valeur invalide « %s » et revient au filtre enregistré',
    (value) => {
      expect(readPersonParam(value, 4)).toBe(4);
    },
  );
});
