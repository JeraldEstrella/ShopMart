import { Request, Response, NextFunction } from 'express';
import { pool } from '../config/pg';

export async function RequireMerchant(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // RequireAuth must run first
    if (!req.user) {
      return res.status(401).json({
        message: 'Unauthorized',
      });
    }

    // Check if authenticated user owns a merchant account
    const result = await pool.query(
      `
      SELECT
        id,
        owner_id,
        name,
        description,
        logo_url
      FROM merchants
      WHERE owner_id = $1
      `,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({
        message: 'Merchant access required',
      });
    }

    const merchant = result.rows[0];

    // Attach merchant information to the request
    req.user.storeId = merchant.id;

    return next();
  } catch (error) {
    console.error('RequireMerchant error:', error);

    return res.status(500).json({
      message: 'Internal server error',
    });
  }
}
