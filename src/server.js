import 'dotenv/config';
import { validateEnv } from './config/envValidation.js';

// Validate environment variables immediately
validateEnv();

import app from './app.js';
import { connectDB } from './config/db.js';
const PORT = process.env.PORT || 3000;

const start = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
