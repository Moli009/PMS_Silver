import { getPublicProducts, DbNotConfiguredError } from './_db.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const products = await getPublicProducts();
    return res.status(200).json({ success: true, products });
  } catch (error) {
    console.error('Public products error:', error);
    if (error instanceof DbNotConfiguredError || error.needsDbConfig) {
      return res.status(200).json({ success: true, products: [] });
    }
    return res.status(500).json({ error: error.message || 'Failed to load products.', products: [] });
  }
}
