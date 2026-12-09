import { z } from 'zod';

DATABASE_URL: z.string().startsWith("postgresql://")

const schema = z.object({
  DATABASE_URL: z.string().startsWith("postgresql://"),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(5000),
  CLIENT_URL: z.url().default('http://localhost:5173'),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', z.treeifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
