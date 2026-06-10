const router = require('express').Router();
const db = require('../database');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.put('/:studentId/:month', (req, res) => {
  const { studentId, month } = req.params;
  const student = db.prepare('SELECT id FROM students WHERE id = ?').get(studentId);
  if (!student) return res.status(404).json({ error: 'الطالب غير موجود' });

  const existing = db.prepare('SELECT * FROM payments WHERE student_id = ? AND month = ?').get(studentId, month);
  if (existing) {
    const newPaid = existing.paid ? 0 : 1;
    db.prepare('UPDATE payments SET paid = ?, paid_at = ? WHERE student_id = ? AND month = ?')
      .run(newPaid, newPaid ? new Date().toISOString() : null, studentId, month);
    res.json({ paid: !!newPaid });
  } else {
    db.prepare('INSERT INTO payments (student_id, month, paid, paid_at) VALUES (?, ?, 1, ?)')
      .run(studentId, month, new Date().toISOString());
    res.json({ paid: true });
  }
});

module.exports = router;
