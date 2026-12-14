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

    const { email, password, fullName, phone } = body || {};

    if (!email || !email.includes('@') || !password) {
      return res.status(400).json({ error: 'Please enter a valid email address and password.' });
    }

    if (password.length < 4) {
      return res.status(400).json({ error: 'Password must be at least 4 characters long.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const digits = (phone || '').replace(/\D/g, '');
    const formattedPhone = digits.length >= 10 ? `+91 ${digits.slice(-10)}` : (phone || '').trim();

    const existingUser = await getUserByEmail(cleanEmail);

    if (existingUser && existingUser.passwordHash) {
      // Returning user with password: verify credentials
      const isValid = verifyPassword(password, existingUser.passwordHash);
      if (!isValid) {
        return res.status(401).json({ error: 'Incorrect password for this email address.' });
      }

      const user = await saveUserLogin({
        email: cleanEmail,
        fullName: fullName && fullName.trim() ? fullName.trim() : existingUser.fullName,
        phone: formattedPhone || existingUser.phone,
        method: 'password'
      });

      return res.status(200).json({
        success: true,
        message: 'Signed in successfully!',
        user
      });
    }

    // New user or existing OTP-only user setting a password for the first time
    if (!existingUser && (!fullName || !fullName.trim())) {
      return res.status(400).json({ error: 'Please enter your full name to create your account.' });
    }

    if ((!existingUser || !existingUser.phone) && digits.length < 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
    }

    const passwordHash = hashPassword(password);
    const user = await saveUserLogin({
      email: cleanEmail,
      fullName: fullName && fullName.trim() ? fullName.trim() : existingUser?.fullName,
      phone: formattedPhone || existingUser?.phone || '',
      passwordHash,
      method: 'password'
    });

    return res.status(200).json({
      success: true,
      message: 'Account created and login details saved to MongoDB!',
      user
    });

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
