import { saveOrder, DbNotConfiguredError } from './_db.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'OPTIONS,POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = {}; }
    }

    if (!body || !body.orderNumber || !body.name) {
      return res.status(400).json({ error: 'Invalid order payload.' });
    }

    const saved = await saveOrder(body);
    return res.status(200).json({ success: true, order: saved });
  } catch (error) {
    console.error('Save order error:', error);
    if (error instanceof DbNotConfiguredError || error.needsDbConfig) {
      return res.status(500).json({ error: error.message, needsDbConfig: true });
    }
    return res.status(500).json({ error: error.message || 'Could not save order.' });
  }
}
