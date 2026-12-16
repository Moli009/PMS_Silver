import crypto from 'crypto';
import {
  getUserByEmail,
  saveUserLogin,
  hashPassword,
  verifyPassword,
  DbNotConfiguredError
} from './_db.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch (e) {
        body = {};
      }
    }

    const { action = 'login', email, password, fullName, phone, otp, token, expiresAt, newPassword } = body || {};

    if (!email || !email.includes('@') || !email.includes('.')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. PASSWORD RESET VIA EMAIL OTP
    if (action === 'reset_password') {
      if (!otp || !token || !expiresAt) {
        return res.status(400).json({ error: 'Missing OTP verification details.' });
      }
      if (!newPassword || newPassword.length < 4) {
        return res.status(400).json({ error: 'New password must be at least 4 characters long.' });
      }
      if (Date.now() > Number(expiresAt)) {
        return res.status(400).json({ error: 'This reset code has expired. Please request a new one.' });
      }

      const secret = process.env.OTP_SECRET || 'pms-silver-trend-secret-key-2026';
      const dataToVerify = `${cleanEmail}:${otp.toString().trim()}:${expiresAt}`;
      const expectedToken = crypto.createHmac('sha256', secret).update(dataToVerify).digest('hex');

      if (expectedToken !== token) {
        return res.status(400).json({ error: 'Invalid reset code. Please check your email and try again.' });
      }

      const existingUser = await getUserByEmail(cleanEmail);
      if (!existingUser) {
        return res.status(404).json({ error: 'No account found with this email. Please create an account first.' });
      }

      const passwordHash = hashPassword(newPassword);
      const user = await saveUserLogin({
        email: cleanEmail,
        fullName: existingUser.fullName,
        phone: existingUser.phone || '',
        passwordHash,
        method: 'password_reset'
      });

      return res.status(200).json({
        success: true,
        message: 'Password updated and signed in successfully!',
        user
      });
    }

    if (!password) {
      return res.status(400).json({ error: 'Please enter a valid email address and password.' });
    }

    if (password.length < 4) {
      return res.status(400).json({ error: 'Password must be at least 4 characters long.' });
    }

    // 2. RETURNING CUSTOMER SIGN IN
    if (action === 'login') {
      const existingUser = await getUserByEmail(cleanEmail);

      if (!existingUser) {
        return res.status(404).json({
          error: 'No account found for this email. Please click "Create Account" or use Instant Email OTP.'
        });
      }

      if (!existingUser.passwordHash) {
        return res.status(400).json({
          error: 'This account was created with Email OTP. Sign in with Instant Email OTP or click "Forgot Password?" to set a password.'
        });
      }

      const isValid = verifyPassword(password, existingUser.passwordHash);
      if (!isValid) {
        return res.status(401).json({ error: 'Incorrect password. Please try again or click "Forgot Password?".' });
      }

      const user = await saveUserLogin({
        email: cleanEmail,
        fullName: existingUser.fullName,
        phone: existingUser.phone || '',
        method: 'password'
      });

      return res.status(200).json({
        success: true,
        message: 'Signed in successfully!',
        user
      });
    }

    // 3. NEW ACCOUNT REGISTRATION
    if (action === 'register') {
      const digits = (phone || '').replace(/\D/g, '');
      const formattedPhone = digits.length >= 10 ? `+91 ${digits.slice(-10)}` : '';

      if (!fullName || !fullName.trim()) {
        return res.status(400).json({ error: 'Please enter your full name to create your account.' });
      }
      if (!formattedPhone) {
        return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      }

      const existingUser = await getUserByEmail(cleanEmail);
      if (existingUser && existingUser.passwordHash) {
        return res.status(409).json({
          error: 'An account with this email already exists. Please use Sign In instead.'
        });
      }

      const passwordHash = hashPassword(password);
      const user = await saveUserLogin({
        email: cleanEmail,
        fullName: fullName.trim(),
        phone: formattedPhone,
        passwordHash,
        method: 'password'
      });

      return res.status(200).json({
        success: true,
        message: 'Account created and saved!',
        user
      });
    }

    return res.status(400).json({ error: 'Invalid authentication action.' });
  } catch (error) {
    console.error('Error in auth-password:', error);
    if (error instanceof DbNotConfiguredError || error.needsDbConfig) {
      return res.status(500).json({
        error: error.message,
        needsDbConfig: true
      });
    }
    return res.status(500).json({ error: error.message || 'Authentication failed.' });
  }
}
