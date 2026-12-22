import { Request, Response } from 'express';
import { supabaseAdmin } from '../config/supabase';

const isProduction = process.env.NODE_ENV === 'production';

export async function storeToken(req: Request, res: Response) {
  try {
    const authHeader = req.headers.authorization;
    const { refreshToken } = req.body;

    console.log('hit');
    console.log('burat');

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'No token provided',
      });
    }

    if (!refreshToken) {
      return res.status(401).json({
        message: 'No refresh token provided',
      });
    }

    const accessToken = authHeader.split(' ')[1];

    if (!accessToken) {
      return res.status(401).json({
        message: 'Invalid token',
      });
    }

    // Validate access token
    const { data, error } = await supabaseAdmin.auth.getClaims(accessToken);

    console.log(data);

    if (error || !data) {
      return res.status(401).json({
        message: 'Invalid token',
      });
    }

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 60 * 60 * 1000,
      path: '/',
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      path: '/',
    });

    return res.status(200).json({
      message: 'Tokens stored successfully',
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'Internal server error',
    });
  }
}

export async function refreshToken(req: Request, res: Response) {
  const refreshToken = req.cookies['refresh-token'];

  const { data, error } = await supabaseAdmin.auth.refreshSession({
    refresh_token: refreshToken,
  });

  if (error || !data.session) {
    throw new Error('Failed to refresh session');
  }

  const { access_token, refresh_token } = data.session;

  // Store new access token
  res.cookie('accessToken', access_token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 60 * 60 * 1000,
    path: '/',
  });

  // Supabase can rotate the refresh token,
  // so always store the new one.
  res.cookie('refreshToken', refresh_token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  });

  return data.session;
}
