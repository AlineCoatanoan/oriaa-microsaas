/// <reference types="node" />

import 'dotenv/config';

import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: './prisma/schema.prisma',
  migrations: {
    seed: 'tsx prisma/seed/index.ts',
  },
  datasource: {
    url: process.env.MIGRATION_DATABASE_URL ?? env('DATABASE_URL'),
  },
});
