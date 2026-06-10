const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'quran-academy-secret-2024';

function authMiddleware(req, res, next) {
  const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'غير مصرح' });
  try {
    req.admin = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'جلسة منتهية، سجل دخولك مجدداً' });
  }
}

module.exports = { authMiddleware, JWT_SECRET };
