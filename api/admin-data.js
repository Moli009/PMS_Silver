import {
  getAdminDashboardData,
  updateUserPoints,
  updateOrderStatus,
  deleteUserById,
  createProduct,
  updateProductById,
  deleteProductById,
  DbNotConfiguredError
} from './_db.js';
import { verifyAdminSessionToken } from './admin-auth.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization'
  );

  if (req.method === 'OPTIONS') return res.status(200).end();

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!verifyAdminSessionToken(token)) {
    return res.status(401).json({ error: 'Admin session expired or unauthorized. Please sign in again.' });
  }

  try {
    if (req.method === 'GET') {
      const data = await getAdminDashboardData();
      return res.status(200).json({ success: true, ...data });
    }

    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch { body = {}; }
      }
      const { action, userId, points, orderId, status, productId, product } = body || {};

      if (action === 'update_points') {
        const updatedPoints = await updateUserPoints(userId, points);
        return res.status(200).json({ success: true, points: updatedPoints });
      }

      if (action === 'update_order_status') {
        const updatedStatus = await updateOrderStatus(orderId, status);
        return res.status(200).json({ success: true, status: updatedStatus });
      }

      if (action === 'delete_user') {
        await deleteUserById(userId);
        return res.status(200).json({ success: true });
      }

      if (action === 'add_product') {
        const created = await createProduct(product || {});
        return res.status(200).json({ success: true, product: created });
      }

      if (action === 'update_product') {
        const updated = await updateProductById(productId, product || {});
        return res.status(200).json({ success: true, product: updated });
      }

      if (action === 'delete_product') {
        await deleteProductById(productId);
        return res.status(200).json({ success: true });
      }

      return res.status(400).json({ error: 'Unknown admin action.' });
    }

    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (error) {
    console.error('Admin data error:', error);
    if (error instanceof DbNotConfiguredError || error.needsDbConfig) {
      return res.status(500).json({ error: error.message, needsDbConfig: true });
    }
    return res.status(500).json({ error: error.message || 'Failed to process admin request.' });
  }
}
