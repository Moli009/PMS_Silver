import crypto from 'crypto';

const ADMIN_USERNAME = (process.env.ADMIN_USERNAME || 'pmssilver').trim();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin@123';

function getSecret() {
  return process.env.OTP_SECRET || 'pms-silver-trend-secret-key-2026';
}

export function issueAdminSessionToken(username) {
  const expiresAt = Date.now() + 12 * 60 * 60 * 1000; // 12 hours
  const payload = `admin:${username}:${expiresAt}`;
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
  return Buffer.from(JSON.stringify({ username, expiresAt, sig })).toString('base64url');
}

export function verifyAdminSessionToken(token) {
  if (!token) return false;
  try {
    const decoded = JSON.parse(Buffer.from(token, 'base64url').toString('utf8'));
    const { username, expiresAt, sig } = decoded || {};
    if (!username || !expiresAt || !sig) return false;
    if (Date.now() > Number(expiresAt)) return false;

    const payload = `admin:${username}:${expiresAt}`;
    const expectedSig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
    const a = Buffer.from(sig, 'hex');
    const b = Buffer.from(expectedSig, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = {}; }
    }
    const { username, password } = body || {};

    if (!username || !password) {
      return res.status(400).json({ error: 'Please enter both username and password.' });
    }

    const cleanUser = username.trim().toLowerCase();
    if (cleanUser !== ADMIN_USERNAME.toLowerCase() || password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Invalid admin username or password.' });
    }

    const adminToken = issueAdminSessionToken(ADMIN_USERNAME);
    return res.status(200).json({
      success: true,
      adminToken,
      username: ADMIN_USERNAME
    });
  } catch (error) {
    console.error('Admin auth error:', error);
    return res.status(500).json({ error: error.message || 'Admin authentication failed.' });
  }
}
