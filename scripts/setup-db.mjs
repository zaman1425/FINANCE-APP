import pg from 'pg';
import fs from 'fs';
import path from 'path';

const { Client } = pg;

async function main() {
  const baseUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/finance_app';
  const url = new URL(baseUrl);
  const dbName = url.pathname.replace('/', '') || 'finance_app';

  // Connect to default 'postgres' database to ensure target db exists
  url.pathname = '/postgres';
  const adminClient = new Client({ connectionString: url.toString() });
  await adminClient.connect();

  const res = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
  if (res.rows.length === 0) {
    await adminClient.query(`CREATE DATABASE "${dbName}"`);
    console.log(`Created database "${dbName}"`);
  } else {
    console.log(`Database "${dbName}" already exists`);
  }
  await adminClient.end();

  // Connect to target database and apply schema
  const appClient = new Client({ connectionString: baseUrl });
  await appClient.connect();
  const schemaPath = path.join(process.cwd(), 'src', 'lib', 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  await appClient.query(schema);
  console.log('Schema applied successfully!');
  await appClient.end();
}

main().catch((err) => {
  console.error('Database setup failed:', err.message);
  process.exit(1);
});
