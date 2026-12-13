import { validateEnv } from '../../config/env.js';
import { connectDatabase, disconnectDatabase } from '../../config/database.js';
import { ensureAdminSeedData } from './admin.service.js';

async function runSeed() {
  validateEnv();
  await connectDatabase();

  try {
    const credentials = await ensureAdminSeedData();
    console.log('[seed:admin] Admin account and default categories are ready.');
    console.log(`[seed:admin] Email: ${credentials.email}`);
  } finally {
    await disconnectDatabase();
  }
}

runSeed().catch((error) => {
  console.error(`[seed:admin] Failed: ${error.message}`);
  process.exit(1);
});
