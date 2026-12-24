import { z } from 'zod';

const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters')
  .max(50, 'Username must be at most 50 characters')
  .regex(
    /^[a-z0-9][a-z0-9._-]*$/,
    'Username may only contain lowercase letters, numbers, dots, underscores, and hyphens',
  );

const fullNameSchema = z
  .string()
  .trim()
  .min(2, 'Full name must be at least 2 characters')
  .max(150, 'Full name must be at most 150 characters');

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters');

export const userIdParamSchema = z.uuid('Invalid staff account ID');

export const listUsersQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(['all', 'active', 'inactive']).default('all'),
  role: z.enum(['all', 'doctor', 'assistant']).default('all'),
});

export const createUserSchema = z.strictObject({
  username: usernameSchema,
  fullName: fullNameSchema,
  password: passwordSchema,
});

export const updateUserSchema = z
  .strictObject({
    fullName: fullNameSchema.optional(),
    password: passwordSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.fullName !== undefined ||
      data.password !== undefined ||
      data.isActive !== undefined,
    {
      message: 'Provide at least one field to update.',
    },
  );

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
