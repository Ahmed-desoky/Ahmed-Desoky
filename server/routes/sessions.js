const router = require('express').Router();
const db = require('../database');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', (req, res) => {
  const { student_id, date, grade, surah, notes } = req.body;
  if (!student_id || !date || !grade || !surah) return res.status(400).json({ error: 'بيانات ناقصة' });
  const validGrades = ['excellent', 'very_good', 'good', 'repeat'];
  if (!validGrades.includes(grade)) return res.status(400).json({ error: 'تقييم غير صالح' });
  const result = db.prepare(
    'INSERT INTO sessions (student_id, date, grade, surah, notes) VALUES (?, ?, ?, ?, ?)'
  ).run(student_id, date, grade, surah, notes || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.delete('/:id', (req, res) => {
  const session = db.prepare('SELECT id FROM sessions WHERE id = ?').get(req.params.id);
  if (!session) return res.status(404).json({ error: 'الجلسة غير موجودة' });
  db.prepare('DELETE FROM sessions WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
