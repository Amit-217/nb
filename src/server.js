import 'dotenv/config';
import { validateEnv } from './config/envValidation.js';

// Validate environment variables immediately
validateEnv();

import app from './app.js';
import { connectDB } from './config/db.js';
import { seedSuperAdminIfNotExists } from './utils/seedSuperAdmin.js';
const PORT = process.env.PORT || 5001;

const start = async () => {
  await connectDB();
  
  // Seed super admin if it doesn't exist
  await seedSuperAdminIfNotExists();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
