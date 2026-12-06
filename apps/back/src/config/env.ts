import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive(),
  DATABASE_URL: z.string().min(1),
  FRONTEND_URL: z.url(),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  // Clé secrète de signature des tokens (au moins 32 caractères)
  JWT_SECRET: z.string().min(32),
  // Durée de validité d'un token, en secondes (8 h par défaut : une journée de travail)
  JWT_EXPIRES_IN: z.coerce.number().int().positive().default(28800),
  // Envoi des e-mails (mot de passe oublié). En développement : Mailpit (docker compose)
  SMTP_HOST: z.string().min(1).default('localhost'),
  SMTP_PORT: z.coerce.number().int().positive().default(1025),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  MAIL_FROM: z.string().min(1).default('Oriaa <no-reply@oriaa.test>'),
  // Nombre de proxys devant l'API chez l'hébergeur (0 en local : aucun)
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
});
const env = envSchema.parse(process.env);

export { env };
