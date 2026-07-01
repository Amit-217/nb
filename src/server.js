import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const start = async () => {
  const { validateEnv } = await import('./config/envValidation.js');
  validateEnv();

  const { default: app } = await import('./app.js');
  const { connectDB } = await import('./config/db.js');
  const { seedSuperAdminIfNotExists } = await import('./utils/seedSuperAdmin.js');
  const { startAutoStatusUpdater, runBatchCompletion } = await import('./jobs/autoStatusUpdater.js');
  const PORT = process.env.PORT || 5001;

  await connectDB();

  // Seed super admin if it doesn't exist
  await seedSuperAdminIfNotExists();

  // Run once on startup to catch any already-expired batches
  await runBatchCompletion();

  // Start scheduled jobs (daily midnight)
  startAutoStatusUpdater();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
