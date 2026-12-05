import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { openApiDocument } from './openapi.js';

/** Page Swagger UI (/api/docs) et document brut (/api/docs/openapi.json). */
export const docsRouter = Router();

// Le document brut : importable dans Thunder Client ou Postman
docsRouter.get('/openapi.json', (_req, res) => {
  res.json(openApiDocument);
});

docsRouter.use('/', swaggerUi.serve, swaggerUi.setup(openApiDocument));
