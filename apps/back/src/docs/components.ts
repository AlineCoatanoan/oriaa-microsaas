import { z } from 'zod';
import { AUTH_COOKIE_NAME } from '../config/auth-cookie.js';
import { ROLES } from '../config/roles.js';
import { toSchema } from './openapi-helpers.js';

/** Utilisateur connecté, tel que l'API le renvoie (jamais le mot de passe). */
const publicUserSchema = z.object({
  id: z.number().int(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.email(),
  job: z.string(),
  role: z.enum([ROLES.ADMIN, ROLES.USER]),
});

/** Compte utilisateur dans l'administration : avec sa date d'archivage. */
const userSchema = publicUserSchema.extend({
  archivedAt: z.iso.datetime().nullable(),
});

/** Corps de toutes les réponses d'erreur (voir middlewares/error-handler.ts). */
const errorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z
      .array(
        z.object({
          location: z.enum(['body', 'params', 'query']),
          field: z.string(),
          message: z.string(),
        }),
      )
      .optional(),
  }),
});

/** Réponse d'erreur : son code HTTP, sa description et un exemple de code d'erreur. */
const errorResponse = (description: string, code: string) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' },
      example: { error: { code, message: description } },
    },
  },
});

/** Éléments réutilisés dans toute la documentation, appelés par $ref. */
export const components = {
  securitySchemes: {
    cookieAuth: {
      type: 'apiKey',
      in: 'cookie',
      name: AUTH_COOKIE_NAME,
      description:
        'Cookie httpOnly posé par POST /auth/login. Depuis cette page, ' +
        'connectez-vous avec « Try it out » sur /auth/login : ' +
        'le navigateur enverra ensuite le cookie tout seul.',
    },
  },
  schemas: {
    PublicUser: toSchema(publicUserSchema, 'output'),
    User: toSchema(userSchema, 'output'),
    Error: toSchema(errorSchema, 'output'),
  },
  responses: {
    BadRequest: {
      description:
        'Données invalides : details liste chaque champ refusé et pourquoi.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/Error' },
          example: {
            error: {
              code: 'BAD_REQUEST',
              message: 'Données invalides.',
              details: [
                {
                  location: 'body',
                  field: 'email',
                  message: 'Adresse e-mail invalide',
                },
              ],
            },
          },
        },
      },
    },
    Unauthorized: errorResponse(
      'Non connecté, ou session expirée.',
      'UNAUTHORIZED',
    ),
    Forbidden: errorResponse('Connecté, mais pas autorisé.', 'FORBIDDEN'),
    NotFound: errorResponse('Ressource introuvable.', 'NOT_FOUND'),
    Conflict: errorResponse(
      "Action impossible dans l'état actuel de la ressource.",
      'CONFLICT',
    ),
    TooManyRequests: errorResponse(
      'Trop de tentatives depuis cette adresse IP : réessayer dans 15 minutes.',
      'TOO_MANY_REQUESTS',
    ),
  },
};
