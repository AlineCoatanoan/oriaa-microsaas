import { createHash } from 'node:crypto';
import { describe, it, expect, beforeEach, afterAll, vi } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import prisma from '../../src/lib/prisma.js';
import { env } from '../../src/config/env.js';
import { sendMail } from '../../src/lib/mailer.js';
import { resetDatabase } from '../helpers/database.js';
import { createUser, PASSWORD } from '../helpers/users.js';

// Aucun vrai e-mail : on remplace l'envoi par une fonction espion
vi.mock('../../src/lib/mailer.js', () => ({ sendMail: vi.fn() }));

// Attention : la route est limitée à 5 demandes par adresse IP.
// Ce fichier en envoie 4 ; les limites sont testées dans
// password-reset-rate-limit.test.ts.

const NEW_PASSWORD = 'NouveauMotDePasse1!';
const GENERIC_MESSAGE =
  'Si un compte actif correspond à cette adresse, un e-mail vient de lui être envoyé.';

const forgotPassword = (email: string) =>
  request(app).post('/api/auth/forgot-password').send({ email });

const resetPassword = (token: string, password = NEW_PASSWORD) =>
  request(app).post('/api/auth/reset-password').send({ token, password });

const loginStatus = async (email: string, password: string) =>
  (await request(app).post('/api/auth/login').send({ email, password })).status;

/** Jeton contenu dans le lien du dernier e-mail envoyé. */
function tokenFromLastEmail() {
  const { text } = vi.mocked(sendMail).mock.calls.at(-1)![0];
  const link = text.match(/https?:\/\/\S+/)![0];
  return new URL(link).searchParams.get('token')!;
}

/** Enregistre un lien de réinitialisation, comme le fait l'API (empreinte SHA-256). */
async function createResetLink(userId: number, expiresAt: Date) {
  const token = 'jeton-de-test';
  await prisma.user.update({
    where: { user_id: userId },
    data: {
      password_reset_token_hash: createHash('sha256')
        .update(token)
        .digest('hex'),
      password_reset_expires_at: expiresAt,
    },
  });
  return token;
}

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/auth/forgot-password', () => {
  it("envoie un lien valable 30 minutes et n'enregistre que son empreinte", async () => {
    const user = await createUser();

    const response = await forgotPassword(user.email);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(GENERIC_MESSAGE);
    expect(sendMail).toHaveBeenCalledOnce();
    expect(vi.mocked(sendMail).mock.calls[0][0].to).toBe(user.email);
    expect(vi.mocked(sendMail).mock.calls[0][0].text).toContain(
      `${env.FRONTEND_URL}/reset-password?token=`,
    );

    const token = tokenFromLastEmail();
    const inDb = await prisma.user.findUniqueOrThrow({
      where: { user_id: user.user_id },
    });
    // La base ne contient pas le jeton, seulement son empreinte
    expect(inDb.password_reset_token_hash).not.toBe(token);
    expect(inDb.password_reset_token_hash).toMatch(/^[0-9a-f]{64}$/);
    const minutesLeft =
      (inDb.password_reset_expires_at!.getTime() - Date.now()) / 60_000;
    expect(minutesLeft).toBeGreaterThan(29);
    expect(minutesLeft).toBeLessThanOrEqual(30);
  });

  it("répond la même chose pour une adresse inconnue, sans envoyer d'e-mail", async () => {
    const response = await forgotPassword('inconnu@oriaa.test');

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(GENERIC_MESSAGE);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("n'envoie rien à un compte archivé", async () => {
    const user = await createUser({ archivedAt: new Date() });

    const response = await forgotPassword(user.email);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(GENERIC_MESSAGE);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("garde la même réponse si l'e-mail ne peut pas partir", async () => {
    const user = await createUser();
    vi.mocked(sendMail).mockRejectedValueOnce(new Error('SMTP en panne'));
    // L'erreur est notée dans la console : on la masque pendant ce test
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const response = await forgotPassword(user.email);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(GENERIC_MESSAGE);
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});

describe('POST /api/auth/reset-password', () => {
  it('remplace le mot de passe, puis le lien ne sert plus (usage unique)', async () => {
    const user = await createUser();
    const token = await createResetLink(
      user.user_id,
      new Date(Date.now() + 30 * 60_000),
    );

    const response = await resetPassword(token);

    expect(response.status).toBe(204);
    expect(await loginStatus(user.email, NEW_PASSWORD)).toBe(200);
    expect(await loginStatus(user.email, PASSWORD)).toBe(401);

    // Deuxième utilisation du même lien : refusée
    const again = await resetPassword(token, 'EncoreUnAutreMotDePasse1!');

    expect(again.status).toBe(400);
    expect(await loginStatus(user.email, NEW_PASSWORD)).toBe(200);
  });

  it('refuse un lien expiré (400)', async () => {
    const user = await createUser();
    const token = await createResetLink(user.user_id, new Date(Date.now() - 1));

    const response = await resetPassword(token);

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe(
      "Ce lien n'est plus valide. Faites une nouvelle demande de mot de passe oublié.",
    );
    expect(await loginStatus(user.email, PASSWORD)).toBe(200);
  });

  it('refuse un lien inconnu (400)', async () => {
    await createUser();

    const response = await resetPassword('jeton-invente');

    expect(response.status).toBe(400);
  });

  it('refuse un mot de passe de moins de 12 caractères (400)', async () => {
    const user = await createUser();
    const token = await createResetLink(
      user.user_id,
      new Date(Date.now() + 30 * 60_000),
    );

    const response = await resetPassword(token, 'Court1!');

    expect(response.status).toBe(400);
    expect(await loginStatus(user.email, PASSWORD)).toBe(200);
  });
});
