import { describe, it, expect } from 'vitest';
import { newPassword } from './password-rules';

/** Message d'erreur renvoyé pour ce mot de passe, ou undefined s'il est accepté. */
function errorFor(password: string) {
  return newPassword.safeParse(password).error?.issues[0].message;
}

describe('newPassword', () => {
  it('accepte de 12 à 72 caractères', () => {
    expect(errorFor('a'.repeat(12))).toBeUndefined();
    expect(errorFor('a'.repeat(72))).toBeUndefined();
  });

  it('refuse moins de 12 caractères', () => {
    expect(errorFor('a'.repeat(11))).toBe(
      'Le mot de passe doit contenir au moins 12 caractères.',
    );
  });

  it('refuse plus de 72 caractères', () => {
    expect(errorFor('a'.repeat(73))).toBe(
      'Le mot de passe doit contenir au plus 72 caractères.',
    );
  });
});
