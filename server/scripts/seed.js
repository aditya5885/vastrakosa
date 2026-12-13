/**
 * Legacy snapshot importer disabled for Vastrakosa data isolation.
 * Use `npm run db:seed` (runs `tsx scripts/seed.ts`) to seed fresh Vastrakosa data
 * without importing the archived ChillyFlakes database_snapshot.json.
 */
console.error(
  '⚠️  scripts/seed.js (legacy snapshot importer) is disabled to prevent importing old ChillyFlakes data.\n' +
    '   Run `npm run db:seed` (which executes `tsx scripts/seed.ts`) against your independent Vastrakosa database instead.'
);
process.exit(1);
