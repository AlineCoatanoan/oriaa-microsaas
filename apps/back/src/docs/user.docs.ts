import { idParamsSchema } from '../schemas/common.js';
import {
  createUserSchema,
  listUsersQuerySchema,
  updateUserSchema,
} from '../schemas/user.schema.js';
import {
  errors,
  jsonBody,
  jsonResponse,
  noContent,
  parameters,
  ref,
  type Paths,
} from './openapi-helpers.js';

const tags = ['Utilisateurs'];
const ADMIN_ONLY = '**Réservé aux administrateurs.** ';
const idParameter = parameters('path', idParamsSchema);

const userResponse = (description: string) =>
  jsonResponse(description, {
    type: 'object',
    properties: { user: ref('User') },
    required: ['user'],
  });

export const userPaths: Paths = {
  '/users': {
    get: {
      tags,
      operationId: 'listUsers',
      summary: 'Lister les comptes',
      description:
        'Comptes actifs, triés par nom. Avec ?archived=true : les comptes archivés ' +
        '(administrateurs seulement). Les comptes supprimés ne sont jamais renvoyés.',
      parameters: parameters('query', listUsersQuerySchema),
      responses: {
        200: jsonResponse('Liste des comptes.', {
          type: 'object',
          properties: { users: { type: 'array', items: ref('User') } },
          required: ['users'],
        }),
        ...errors(400, 401, 403),
      },
    },
    post: {
      tags,
      operationId: 'createUser',
      summary: 'Créer un compte',
      description: ADMIN_ONLY + 'Avec un mot de passe provisoire.',
      requestBody: jsonBody(createUserSchema),
      responses: {
        201: userResponse('Compte créé.'),
        ...errors(400, 401, 403),
        409: {
          $ref: '#/components/responses/Conflict',
          description: 'Cet e-mail est déjà utilisé.',
        },
      },
    },
  },
  '/users/{id}': {
    patch: {
      tags,
      operationId: 'updateUser',
      summary: "Modifier la fonction ou le rôle d'un compte",
      description:
        ADMIN_ONLY +
        'Au moins un champ. Un compte archivé ne peut pas être modifié, ' +
        'et un administrateur ne peut pas changer son propre rôle (409).',
      parameters: idParameter,
      requestBody: jsonBody(updateUserSchema),
      responses: {
        200: userResponse('Compte modifié.'),
        ...errors(400, 401, 403, 404, 409),
      },
    },
    delete: {
      tags,
      operationId: 'deleteUser',
      summary: 'Supprimer un compte (RGPD)',
      description:
        ADMIN_ONLY +
        'Seulement un compte déjà archivé, et jamais le sien (409). Le compte est anonymisé : ses notes, tâches et rendez-vous gardent leur auteur.',
      parameters: idParameter,
      responses: {
        204: noContent('Compte supprimé.'),
        ...errors(400, 401, 403, 404, 409),
      },
    },
  },
  '/users/{id}/archive': {
    patch: {
      tags,
      operationId: 'archiveUser',
      summary: 'Archiver un compte',
      description:
        ADMIN_ONLY +
        'Le compte ne peut plus se connecter et ses filtres enregistrés sont retirés. ' +
        'Impossible sur son propre compte ou sur un compte déjà archivé (409).',
      parameters: idParameter,
      responses: {
        200: userResponse('Compte archivé.'),
        ...errors(400, 401, 403, 404, 409),
      },
    },
  },
};
