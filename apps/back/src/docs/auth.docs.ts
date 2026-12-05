import { z } from 'zod';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
} from '../schemas/auth.schema.js';
import {
  errors,
  jsonBody,
  jsonResponse,
  noContent,
  PUBLIC,
  ref,
  toSchema,
  type Paths,
} from './openapi-helpers.js';

const tags = ['Authentification'];

const userResponse = (description: string) =>
  jsonResponse(description, {
    type: 'object',
    properties: { user: ref('PublicUser') },
    required: ['user'],
  });

export const authPaths: Paths = {
  '/auth/login': {
    post: {
      tags,
      ...PUBLIC,
      operationId: 'login',
      summary: 'Se connecter',
      description:
        'Pose le cookie de connexion (httpOnly, valable 8 h). ' +
        'Le token ne figure jamais dans le corps de la réponse. ' +
        'Limite : 10 échecs par adresse IP sur 15 minutes.',
      requestBody: jsonBody(loginSchema),
      responses: {
        200: userResponse('Connecté : cookie posé, utilisateur renvoyé.'),
        ...errors(400, 401, 429),
      },
    },
  },
  '/auth/session': {
    get: {
      tags,
      operationId: 'getSession',
      summary: "Récupérer l'utilisateur connecté",
      description:
        'Appelée au chargement du front pour savoir si la session est encore valide.',
      responses: {
        200: userResponse('Session valide.'),
        ...errors(401),
      },
    },
  },
  '/auth/logout': {
    post: {
      tags,
      ...PUBLIC,
      operationId: 'logout',
      summary: 'Se déconnecter',
      description: 'Supprime le cookie de connexion.',
      responses: { 204: noContent('Déconnecté.') },
    },
  },
  '/auth/password': {
    patch: {
      tags,
      operationId: 'changePassword',
      summary: 'Changer son mot de passe',
      requestBody: jsonBody(changePasswordSchema),
      responses: {
        204: noContent('Mot de passe changé.'),
        ...errors(400, 401),
      },
    },
  },
  '/auth/forgot-password': {
    post: {
      tags,
      ...PUBLIC,
      operationId: 'forgotPassword',
      summary: 'Demander un lien de réinitialisation',
      description:
        'Envoie un lien valable 30 minutes, à usage unique. La réponse est la même que le compte existe ou non : elle ne révèle aucune adresse. ' +
        'Limite : 5 demandes par adresse IP sur 15 minutes.',
      requestBody: jsonBody(forgotPasswordSchema),
      responses: {
        200: jsonResponse(
          'Demande prise en compte.',
          toSchema(z.object({ message: z.string() }), 'output'),
        ),
        ...errors(400, 429),
      },
    },
  },
  '/auth/reset-password': {
    post: {
      tags,
      ...PUBLIC,
      operationId: 'resetPassword',
      summary: 'Choisir un nouveau mot de passe',
      description:
        "Avec le jeton reçu dans le lien de l'e-mail. " +
        'Limite : 10 liens refusés par adresse IP sur 15 minutes.',
      requestBody: jsonBody(resetPasswordSchema),
      responses: {
        204: noContent('Mot de passe changé.'),
        400: {
          $ref: '#/components/responses/BadRequest',
          description: 'Lien invalide ou expiré, ou mot de passe non conforme.',
        },
        ...errors(429),
      },
    },
  },
};
