import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';

describe('Limites du mot de passe oublié', () => {
  it('bloque la 6e demande de lien depuis la même adresse (429)', async () => {
    const ask = () =>
      request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'inconnu@oriaa.test' });

    for (let i = 0; i < 5; i += 1) {
      expect((await ask()).status).toBe(200);
    }

    const blocked = await ask();

    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('TOO_MANY_REQUESTS');
  });

  it('bloque après 10 liens refusés depuis la même adresse (429)', async () => {
    const attempt = () =>
      request(app)
        .post('/api/auth/reset-password')
        .send({ token: 'jeton-invente', password: 'NouveauMotDePasse1!' });

    for (let i = 0; i < 10; i += 1) {
      expect((await attempt()).status).toBe(400);
    }

    const blocked = await attempt();

    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('TOO_MANY_REQUESTS');
  });
});
