import './config/zod.js';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import { notFound } from './middlewares/not-found.js';
import { errorHandler } from './middlewares/error-handler.js';
import apiRouter from './routes/index.js';
import cookieParser from 'cookie-parser';

const app = express();

// Derrière l'hébergeur, l'adresse IP de la personne arrive dans l'en-tête
// X-Forwarded-For : Express doit savoir combien de proxys il traverse, sinon
// la limite de tentatives compterait tout le monde comme une seule adresse.
app.set('trust proxy', env.TRUST_PROXY);

app.use(cookieParser());

// En-têtes HTTP de sécurité (et suppression de X-Powered-By)
app.use(helmet());

// Seul le front ORIAA peut appeler l'API depuis un navigateur.
// credentials: true autorise l'envoi du cookie d'authentification.
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  }),
);

app.use(express.json());
// Documentation de l'API (Swagger UI) : en développement seulement.
// Import à la demande : en production, ce code n'est jamais chargé.
if (env.NODE_ENV === 'development') {
  const { docsRouter } = await import('./docs/docs.router.js');
  app.use('/api/docs', docsRouter);
}
// TEMPORAIRE : sert à régler TRUST_PROXY chez l'hébergeur. À supprimer ensuite.
app.get('/api/debug/ip', (req, res) => {
  res.json({
    ip: req.ip,
    xForwardedFor: req.headers['x-forwarded-for'] ?? null,
    trustProxy: env.TRUST_PROXY,
  });
});

app.use('/api', apiRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
