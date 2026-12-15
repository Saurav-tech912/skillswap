import dotenv from 'dotenv';
import { connectDatabase } from '../config/db.js';
import { resetState } from '../services/skillswapRepository.js';

dotenv.config();

async function runSeed() {
  const connected = await connectDatabase();
  if (!connected) {
    console.error('Cannot seed MongoDB: MONGODB_URI is missing or unreachable.');
    process.exit(1);
  }
  await resetState();
  console.log('Seeded SkillSwap database successfully.');
  process.exit(0);
}

runSeed();
