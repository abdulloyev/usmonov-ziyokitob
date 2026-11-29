import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
};

export const setTokenCookie = (res, token) => {
  const isProduction = config.nodeEnv === 'production';
  res.cookie('token', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: config.cookieExpiresDays * 24 * 60 * 60 * 1000,
  });
};

export const clearTokenCookie = (res) => {
  const isProduction = config.nodeEnv === 'production';
  res.cookie('token', '', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    expires: new Date(0),
  });
};
