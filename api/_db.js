import pg from 'pg';
import crypto from 'crypto';

const { Pool } = pg;

let pool = null;
let schemaReady = false;

export class DbNotConfiguredError extends Error {
  constructor() {
    super('Database connection string (DATABASE_URL or POSTGRES_URL) is not configured in Vercel Environment Variables.');
    this.name = 'DbNotConfiguredError';
    this.needsDbConfig = true;
  }
}

function getConnectionString() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  ).trim();
}

export function getPool() {
  const connectionString = getConnectionString();
  if (!connectionString) {
    throw new DbNotConfiguredError();
  }

  if (!pool) {
    const isLocal =
      connectionString.includes('localhost') ||
      connectionString.includes('127.0.0.1');

    pool = new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000
    });
  }

  return pool;
}

export async function ensureSchema() {
  const db = getPool();
  if (schemaReady) return db;

  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      password_hash TEXT,
      points INTEGER NOT NULL DEFAULT 250,
      last_login_method TEXT NOT NULL DEFAULT 'email_otp',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_login_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS login_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      login_method TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  schemaReady = true;
  return db;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const keyBuffer = Buffer.from(key, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

export function formatUserRow(row) {
  const joined = row.created_at
    ? new Date(row.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : 'Member';

  return {
    id: row.id,
    name: row.full_name,
    email: row.email,
    phone: row.phone,
    points: row.points,
    joinedDate: joined
  };
}

export async function getUserByEmail(email) {
  const db = await ensureSchema();
  const cleanEmail = email.trim().toLowerCase();
  const result = await db.query('SELECT * FROM users WHERE email = $1 LIMIT 1', [cleanEmail]);
  return result.rows[0] || null;
}

export async function saveUserLogin({ email, fullName, phone, passwordHash = null, method }) {
  const db = await ensureSchema();
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName && fullName.trim() ? fullName.trim() : cleanEmail.split('@')[0];
  const cleanPhone = phone && phone.trim() ? phone.trim() : '';

  const upsertQuery = `
    INSERT INTO users (full_name, email, phone, password_hash, last_login_method, last_login_at)
    VALUES ($1, $2, $3, $4, $5, NOW())
    ON CONFLICT (email) DO UPDATE SET
      full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), users.full_name),
      phone = COALESCE(NULLIF(EXCLUDED.phone, ''), users.phone),
      password_hash = COALESCE(EXCLUDED.password_hash, users.password_hash),
      last_login_method = EXCLUDED.last_login_method,
      last_login_at = NOW()
    RETURNING *;
  `;

  const result = await db.query(upsertQuery, [
    cleanName,
    cleanEmail,
    cleanPhone,
    passwordHash,
    method
  ]);

  const userRow = result.rows[0];

  await db.query(
    `INSERT INTO login_logs (user_id, email, phone, login_method) VALUES ($1, $2, $3, $4)`,
    [userRow.id, userRow.email, userRow.phone, method]
  );

  return formatUserRow(userRow);
}
