import { MongoClient } from 'mongodb';
import crypto from 'crypto';

let cachedClient = globalThis._mongoClient || null;
let cachedPromise = globalThis._mongoClientPromise || null;
let indexesReady = false;

export class DbNotConfiguredError extends Error {
  constructor() {
    super('MongoDB connection string (MONGODB_URI) is not configured in Vercel Environment Variables.');
    this.name = 'DbNotConfiguredError';
    this.needsDbConfig = true;
  }
}

function getMongoUri() {
  return (
    process.env.MONGODB_URI ||
    process.env.MONGO_URL ||
    process.env.DATABASE_URL ||
    ''
  ).trim();
}

export async function getDb() {
  const uri = getMongoUri();
  if (!uri) {
    throw new DbNotConfiguredError();
  }

  if (!cachedClient) {
    if (!cachedPromise) {
      const client = new MongoClient(uri, {
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 8000
      });
      cachedPromise = client.connect().catch((err) => {
        cachedPromise = null;
        globalThis._mongoClientPromise = null;
        throw err;
      });
      globalThis._mongoClientPromise = cachedPromise;
    }
    cachedClient = await cachedPromise;
    globalThis._mongoClient = cachedClient;
  }

  const dbName = (process.env.MONGODB_DB || 'pms_silver').trim();
  const db = cachedClient.db(dbName);

  if (!indexesReady) {
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    indexesReady = true;
  }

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

export function formatUserDoc(doc) {
  const joined = doc.createdAt
    ? new Date(doc.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : 'Member';

  return {
    id: doc._id ? doc._id.toString() : undefined,
    name: doc.fullName,
    email: doc.email,
    phone: doc.phone,
    points: typeof doc.points === 'number' ? doc.points : 250,
    joinedDate: joined
  };
}

export async function getUserByEmail(email) {
  const db = await getDb();
  const cleanEmail = email.trim().toLowerCase();
  return db.collection('users').findOne({ email: cleanEmail });
}

export async function saveUserLogin({ email, fullName, phone, passwordHash = null, method }) {
  const db = await getDb();
  const usersCol = db.collection('users');
  const logsCol = db.collection('login_logs');

  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName && fullName.trim() ? fullName.trim() : cleanEmail.split('@')[0];
  const cleanPhone = phone && phone.trim() ? phone.trim() : '';
  const now = new Date();

  const existing = await usersCol.findOne({ email: cleanEmail });

  let userDoc;
  if (existing) {
    const updates = {
      lastLoginMethod: method,
      lastLoginAt: now
    };
    if (fullName && fullName.trim()) {
      updates.fullName = fullName.trim();
    }
    if (cleanPhone) {
      updates.phone = cleanPhone;
    }
    if (passwordHash) {
      updates.passwordHash = passwordHash;
    }

    await usersCol.updateOne({ _id: existing._id }, { $set: updates });
    userDoc = await usersCol.findOne({ _id: existing._id });
  } else {
    const newDoc = {
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      passwordHash: passwordHash || null,
      points: 250,
      lastLoginMethod: method,
      createdAt: now,
      lastLoginAt: now
    };
    const insertRes = await usersCol.insertOne(newDoc);
    userDoc = { ...newDoc, _id: insertRes.insertedId };
  }

  await logsCol.insertOne({
    userId: userDoc._id,
    email: userDoc.email,
    phone: userDoc.phone,
    loginMethod: method,
    createdAt: now
  });

  return formatUserDoc(userDoc);
}
