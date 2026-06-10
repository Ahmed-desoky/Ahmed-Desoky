const router = require('express').Router();
const db = require('../database');
const bcrypt = require('bcryptjs');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT key, value FROM settings WHERE key != ?').all('admin_password_hash');
  const settings = {};
  rows.forEach(r => { settings[r.key] = r.value; });
  res.json(settings);
});

router.put('/', (req, res) => {
  const { academy_name, subscription_fee, new_password } = req.body;
  if (academy_name !== undefined) {
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('academy_name', academy_name);
  }
  if (subscription_fee !== undefined) {
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('subscription_fee', String(subscription_fee));
  }
  if (new_password) {
    const hash = bcrypt.hashSync(new_password, 10);
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('admin_password_hash', hash);
  }
  res.json({ ok: true });
});

module.exports = router;
