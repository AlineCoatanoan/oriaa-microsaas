import { authPaths } from './auth.docs.js';
import { components } from './components.js';
import { userPaths } from './user.docs.js';

/**
 * Documentation de l'API au format OpenAPI 3.1.
 * Les données attendues sont tirées des schémas Zod de validation :
 * la documentation suit le code sans recopier ses règles.
 */
export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'API Oriaa',
    version: '1.0.0',
    description:
      'API REST du suivi des personnes accompagnées. ' +
      'Toutes les routes exigent le cookie de connexion, sauf celles marquées sans cadenas.',
  },
  servers: [{ url: '/api' }],
  // Par défaut, toutes les routes exigent d'être connecté
  security: [{ cookieAuth: [] }],
  tags: [
    {
      name: 'Authentification',
      description: 'Connexion, session et mot de passe',
    },
    { name: 'Utilisateurs', description: 'Comptes des professionnels' },
  ],
  paths: { ...authPaths, ...userPaths },
  components,
};
