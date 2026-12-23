import app from './app.js';
import { env, assertEnv } from './config/environment.js';
import { connectDatabase } from './config/database.js';
import { startJobs } from './jobs/index.js';

async function start() {
  assertEnv();
  await connectDatabase();
  if (env.enableJobs) startJobs();
  app.listen(env.port, () => console.log(`Ledger BillFlow API listening on port ${env.port}`));
}

start().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
