import { MongoClient, ObjectId } from 'mongodb';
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

export async function saveOrder(orderData) {
  const db = await getDb();
  const ordersCol = db.collection('orders');
  const now = new Date();

  const doc = {
    orderNumber: orderData.orderNumber,
    customerName: (orderData.name || '').trim(),
    customerPhone: (orderData.phone || '').trim(),
    customerEmail: (orderData.email || '').trim().toLowerCase(),
    address: (orderData.address || '').trim(),
    city: (orderData.city || '').trim(),
    state: (orderData.state || '').trim(),
    pincode: (orderData.pincode || '').trim(),
    paymentMethod: orderData.paymentMethod || 'upi',
    appliedCoupon: orderData.appliedCoupon || '',
    items: Array.isArray(orderData.items) ? orderData.items : [],
    subtotal: Number(orderData.subtotal || 0),
    discountAmount: Number(orderData.discountAmount || 0),
    grandTotal: Number(orderData.grandTotal || 0),
    status: 'Confirmed',
    createdAt: now
  };

  const result = await ordersCol.insertOne(doc);
  return { ...doc, id: result.insertedId.toString() };
}

export async function getAdminDashboardData() {
  const db = await getDb();

  const [users, loginLogs, orders, totalUsers, totalLogs, totalOrders] = await Promise.all([
    db.collection('users')
      .find({}, { projection: { passwordHash: 0 } })
      .sort({ lastLoginAt: -1 })
      .limit(200)
      .toArray(),
    db.collection('login_logs')
      .find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray(),
    db.collection('orders')
      .find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray(),
    db.collection('users').countDocuments(),
    db.collection('login_logs').countDocuments(),
    db.collection('orders').countDocuments()
  ]);

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.grandTotal || 0), 0);
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const newUsersThisWeek = users.filter(
    (u) => u.createdAt && new Date(u.createdAt) >= sevenDaysAgo
  ).length;

  return {
    stats: {
      totalUsers,
      totalLogs,
      totalOrders,
      totalRevenue,
      newUsersThisWeek
    },
    users: users.map((u) => ({
      id: u._id.toString(),
      fullName: u.fullName || '',
      email: u.email || '',
      phone: u.phone || '',
      points: typeof u.points === 'number' ? u.points : 250,
      lastLoginMethod: u.lastLoginMethod || 'email_otp',
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt
    })),
    loginLogs: loginLogs.map((l) => ({
      id: l._id.toString(),
      email: l.email || '',
      phone: l.phone || '',
      loginMethod: l.loginMethod || 'email_otp',
      createdAt: l.createdAt
    })),
    orders: orders.map((o) => ({
      id: o._id.toString(),
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      customerPhone: o.customerPhone,
      customerEmail: o.customerEmail,
      address: o.address,
      city: o.city,
      state: o.state,
      pincode: o.pincode,
      paymentMethod: o.paymentMethod,
      appliedCoupon: o.appliedCoupon,
      items: o.items || [],
      subtotal: o.subtotal,
      discountAmount: o.discountAmount,
      grandTotal: o.grandTotal,
      status: o.status || 'Confirmed',
      createdAt: o.createdAt
    }))
  };
}

export async function updateUserPoints(userId, points) {
  const db = await getDb();
  const cleanPoints = Math.max(0, Math.round(Number(points) || 0));
  await db.collection('users').updateOne(
    { _id: new ObjectId(userId) },
    { $set: { points: cleanPoints } }
  );
  return cleanPoints;
}

export async function updateOrderStatus(orderId, status) {
  const db = await getDb();
  const allowed = ['Confirmed', 'Hallmarking', 'Shipped', 'Delivered', 'Cancelled'];
  const nextStatus = allowed.includes(status) ? status : 'Confirmed';
  await db.collection('orders').updateOne(
    { _id: new ObjectId(orderId) },
    { $set: { status: nextStatus } }
  );
  return nextStatus;
}

export async function deleteUserById(userId) {
  const db = await getDb();
  const objId = new ObjectId(userId);
  await db.collection('users').deleteOne({ _id: objId });
  await db.collection('login_logs').deleteMany({ userId: objId });
  return true;
}
