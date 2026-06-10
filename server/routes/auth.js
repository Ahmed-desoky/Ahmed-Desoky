const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database');
const { JWT_SECRET } = require('../middleware/auth');

router.post('/login', (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: 'كلمة المرور مطلوبة' });

  const row = db.prepare("SELECT value FROM settings WHERE key = 'admin_password_hash'").get();
  if (!row || !bcrypt.compareSync(password, row.value)) {
    return res.status(401).json({ error: 'كلمة المرور غير صحيحة' });
  }

  const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000, sameSite: 'lax' });
  res.json({ token });
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});

router.get('/me', (req, res) => {
  const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'غير مصرح' });
  try {
    const jwt_mod = require('jsonwebtoken');
    jwt_mod.verify(token, JWT_SECRET);
    res.json({ authenticated: true });
  } catch {
    res.status(401).json({ error: 'غير مصرح' });
  }
});

module.exports = router;
