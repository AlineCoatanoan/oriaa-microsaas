import { z } from 'zod';

/** Un schéma JSON Schema, tel qu'OpenAPI 3.1 le lit. */
export type JsonSchema = Record<string, unknown>;

/** Une opération : une méthode HTTP sur une route (ex. POST /auth/login). */
export type Operation = Record<string, unknown>;

/** Les opérations d'une route, rangées par méthode (get, post, patch…). */
export type Paths = Record<string, Record<string, Operation>>;

/**
 * Convertit un schéma Zod en JSON Schema.
 * - input (par défaut) : ce que le client envoie, avant conversion par Zod
 *   (ex. "12" dans l'URL, avant de devenir 12)
 * - output : ce que l'API renvoie
 */
export function toSchema(
  schema: z.ZodType,
  io: 'input' | 'output' = 'input',
): JsonSchema {
  return z.toJSONSchema(schema, { io });
}

/** Référence vers un schéma déclaré dans components.schemas (ex. ref('User')). */
export const ref = (name: string) => ({
  $ref: `#/components/schemas/${name}`,
});

/** Corps JSON d'une requête, décrit par son schéma Zod. */
export const jsonBody = (schema: z.ZodType) => ({
  required: true,
  content: { 'application/json': { schema: toSchema(schema) } },
});

/** Réponse JSON réussie. */
export const jsonResponse = (description: string, schema: JsonSchema) => ({
  description,
  content: { 'application/json': { schema } },
});

/** Réponse réussie sans corps (204). */
export const noContent = (description: string) => ({ description });

/**
 * Paramètres de l'URL (path) ou de la query string, tirés d'un schéma Zod :
 * chaque propriété du schéma devient un paramètre.
 */
export function parameters(location: 'path' | 'query', schema: z.ZodObject) {
  const { properties = {}, required = [] } = toSchema(schema) as {
    properties?: Record<string, JsonSchema>;
    required?: string[];
  };

  return Object.entries(properties).map(([name, propertySchema]) => ({
    name,
    in: location,
    // Un paramètre d'URL est toujours obligatoire
    required: location === 'path' || required.includes(name),
    schema: propertySchema,
  }));
}

/** Codes d'erreur décrits une fois dans components.responses. */
const ERROR_RESPONSES = {
  400: 'BadRequest',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'NotFound',
  409: 'Conflict',
  429: 'TooManyRequests',
} as const;

type ErrorStatus = keyof typeof ERROR_RESPONSES;

/** Erreurs possibles d'une opération : errors(400, 401) */
export function errors(...statuses: ErrorStatus[]) {
  return Object.fromEntries(
    statuses.map((status) => [
      status,
      { $ref: `#/components/responses/${ERROR_RESPONSES[status]}` },
    ]),
  );
}

/** À placer sur une route publique : aucun cookie de connexion exigé. */
export const PUBLIC = { security: [] };
