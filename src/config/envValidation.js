import { z } from 'zod';

const envSchema = z.object({
  MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
  PORT: z.string().transform(Number).default('3000'),
  JWT_ACCESS_SECRET: z.string().min(1, 'JWT_ACCESS_SECRET is required'),
  JWT_REFRESH_SECRET: z.string().min(1, 'JWT_REFRESH_SECRET is required'),
  EMAIL_HOST: z.string().optional(),
  EMAIL_PORT: z.string().transform(Number).optional(),
  EMAIL_USER: z.string().optional(),
  EMAIL_PASS: z.string().optional(),
  STUDENT_PORTAL_URL: z.string().url().optional(),
});

export const validateEnv = () => {
  const result = envSchema.safeParse(process.env);
  
  if (!result.success) {
    console.error('❌ Environment Variable Validation Failed:');
    result.error.issues.forEach((issue) => {
      console.error(`  - ${issue.path[0]}: ${issue.message}`);
    });
    process.exit(1);
  }
  
  // Return the parsed and typed environment variables if needed later
  return result.data;
};
