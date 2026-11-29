import app from '../src/server.js';
import { connectDB } from '../src/config/db.js';

export default async function handler(req, res) {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error('Serverless database connection error:', error);
    return res.status(500).json({
      success: false,
      message: 'Ma’lumotlar bazasiga ulanishda xatolik yuz berdi',
      error: error.message,
    });
  }
}
