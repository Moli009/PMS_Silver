import nodemailer from 'nodemailer';
import crypto from 'crypto';

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'pmsdhampur25@gmail.com').trim().toLowerCase();

function getSecret() {
  return process.env.OTP_SECRET || 'pms-silver-trend-secret-key-2026';
}

export function issueAdminSessionToken() {
  const expiresAt = Date.now() + 12 * 60 * 60 * 1000; // 12 hours
  const payload = `admin:${ADMIN_EMAIL}:${expiresAt}`;
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
  return Buffer.from(JSON.stringify({ email: ADMIN_EMAIL, expiresAt, sig })).toString('base64url');
}

export function verifyAdminSessionToken(token) {
  if (!token) return false;
  try {
    const decoded = JSON.parse(Buffer.from(token, 'base64url').toString('utf8'));
    const { email, expiresAt, sig } = decoded || {};
    if (!email || !expiresAt || !sig) return false;
    if (Date.now() > Number(expiresAt)) return false;

    const payload = `admin:${email}:${expiresAt}`;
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
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization'
  );

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = {}; }
    }
    const { action, otp, otpToken, expiresAt, passcode } = body || {};

    if (action === 'send_otp') {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpires = Date.now() + 10 * 60 * 1000;
      const dataToSign = `admin-otp:${ADMIN_EMAIL}:${code}:${otpExpires}`;
      const signedOtpToken = crypto.createHmac('sha256', getSecret()).update(dataToSign).digest('hex');

      const senderEmail = 'pmsdhampur25@gmail.com';
      const gmailAppPassword = (process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_PASSWORD || 'vkyq xjev nzac owny').replace(/\s+/g, '');

      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: senderEmail, pass: gmailAppPassword }
      });

      await transporter.sendMail({
        from: `"PMS Silver Trend Admin" <${senderEmail}>`,
        to: ADMIN_EMAIL,
        subject: `${code} is your PMS Silver Trend Admin Portal Code`,
        text: `Admin verification code for PMS Silver Trend Admin Portal: ${code}. Valid for 10 minutes.`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;background:#ffffff;">
            <div style="text-align:center;margin-bottom:16px;">
              <img src="https://www.pmssilver.com/pms-logo.png" alt="PMS Silver Trend" style="width:64px;height:64px;border-radius:50%;object-fit:cover;border:2px solid #fbbf24;" />
              <h2 style="margin:10px 0 2px;color:#0f172a;font-family:Georgia,serif;">PMS Silver Trend Admin</h2>
              <p style="margin:0;font-size:12px;color:#64748b;">Owner Security Verification</p>
            </div>
            <div style="background:#f8fafc;border:2px dashed #cbd5e1;border-radius:12px;padding:18px;text-align:center;margin:18px 0;">
              <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#0f172a;font-family:monospace;">${code}</div>
              <p style="font-size:12px;color:#64748b;margin:8px 0 0;">Valid for 10 minutes • Admin Portal Access</p>
            </div>
          </div>
        `
      });

      return res.status(200).json({
        success: true,
        adminEmail: ADMIN_EMAIL,
        otpToken: signedOtpToken,
        expiresAt: otpExpires
      });
    }

    if (action === 'verify_otp') {
      if (!otp || !otpToken || !expiresAt) {
        return res.status(400).json({ error: 'Please enter the verification code.' });
      }
      if (Date.now() > Number(expiresAt)) {
        return res.status(400).json({ error: 'Verification code expired. Please request a new code.' });
      }
      const expected = crypto
        .createHmac('sha256', getSecret())
        .update(`admin-otp:${ADMIN_EMAIL}:${otp.toString().trim()}:${expiresAt}`)
        .digest('hex');

      if (expected !== otpToken) {
        return res.status(401).json({ error: 'Invalid Admin OTP. Please check your inbox.' });
      }

      const adminToken = issueAdminSessionToken();
      return res.status(200).json({
        success: true,
        adminToken,
        adminEmail: ADMIN_EMAIL
      });
    }

    if (action === 'verify_passcode') {
      const configuredSecret = (process.env.ADMIN_SECRET || '').trim();
      if (!configuredSecret) {
        return res.status(400).json({ error: 'ADMIN_SECRET is not configured in Vercel. Please use Admin Email OTP instead.' });
      }
      if (!passcode || passcode.trim() !== configuredSecret) {
        return res.status(401).json({ error: 'Incorrect Admin Passcode.' });
      }
      const adminToken = issueAdminSessionToken();
      return res.status(200).json({
        success: true,
        adminToken,
        adminEmail: ADMIN_EMAIL
      });
    }

    return res.status(400).json({ error: 'Invalid admin auth action.' });
  } catch (error) {
    console.error('Admin auth error:', error);
    return res.status(500).json({ error: error.message || 'Admin authentication failed.' });
  }
}
