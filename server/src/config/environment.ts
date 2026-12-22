import 'dotenv/config';
import { z } from 'zod';

const environmentSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z
    .url()
    .refine(
      (value) =>
        value.startsWith('postgres://') || value.startsWith('postgresql://'),
      {
        message: 'must be a PostgreSQL connection URL',
      },
    ),
  SESSION_SECRET: z.string().min(32),
  SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(12),
  COOKIE_SECURE: z.stringbool().default(false),
  BACKUP_DIR: z.string().min(1).default('./backups'),
  INITIAL_DOCTOR_USERNAME: z.string().min(1).optional(),
  INITIAL_DOCTOR_PASSWORD: z.string().min(12).optional(),
  INITIAL_DOCTOR_FULL_NAME: z
    .string()
    .min(1)
    .optional()
    .default('Clinic Doctor'),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
});

const parsedEnvironment = environmentSchema.safeParse(process.env);

if (!parsedEnvironment.success) {
  const issues = parsedEnvironment.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');

  throw new Error(`Invalid environment configuration: ${issues}`);
}

export const environment = parsedEnvironment.data;
