const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

async function migrate() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    const migration = fs.readFileSync(path.join(__dirname, '../../database/recruiter-team.sql'), 'utf8');
    await pool.query(migration);
    console.log('Recruiter team migration applied.');
  } finally {
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
