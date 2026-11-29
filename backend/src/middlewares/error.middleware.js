import { config } from '../config/env.js';

export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error('API Error:', err);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = `Noto‘g‘ri ID formati: ${err.value}`;
    return res.status(404).json({ success: false, message });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'qiymat';
    const message = `Ushbu ${field} allaqachon mavjud: ${err.keyValue[field]}`;
    return res.status(400).json({ success: false, message });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      success: false,
      message: 'Ma’lumotlar tekshiruvdan o‘tmadi',
      errors: messages,
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Yaroqsiz token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token muddati tugagan' });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: error.message || 'Serverda ichki xatolik yuz berdi',
    stack: config.nodeEnv === 'development' ? err.stack : undefined,
  });
};
