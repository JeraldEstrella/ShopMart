import { Request, Response, NextFunction } from 'express';
import { jwtVerify, errors } from 'jose';
import { supabaseJWKS } from '../config/jwt';
import { refreshToken } from '../controller/AuthController';

export async function RequireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const accessToken = req.cookies.accessToken;

    if (!accessToken) {
      return res.status(401).json({
        message: 'Unauthorized',
      });
    }

    try {
      // Try existing access token
      const { payload } = await jwtVerify(accessToken, supabaseJWKS, {
        issuer: `${process.env.SUPABASE_URL}/auth/v1`,
      });

      console.log(payload.sub);

      req.user = {
        id: payload.sub!,
        email: payload.email as string,
      };

      return next();
    } catch (error) {
      // Only refresh when the JWT is actually expired
      if (!(error instanceof errors.JWTExpired)) {
        return res.status(401).json({
          message: 'Invalid token',
        });
      }

      // Access token expired → use refresh token
      const storedRefreshToken = req.cookies.refreshToken;

      if (!storedRefreshToken) {
        return res.status(401).json({
          message: 'Session expired',
        });
      }

      try {
        const session = await refreshToken(storedRefreshToken, res);

        // Use the NEW access token for this request
        req.user = {
          id: session.user.id,
          email: session.user.email!,
        };

        return next();
      } catch {
        return res.status(401).json({
          message: 'Session expired',
        });
      }
    }
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'Internal server error',
    });
  }
}
