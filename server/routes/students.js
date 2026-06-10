const router = require('express').Router();
const db = require('../database');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', (req, res) => {
  const { search, group } = req.query;
  let query = `
    SELECT s.*,
      (SELECT COUNT(*) FROM sessions WHERE student_id = s.id) as sessions_count,
      (SELECT grade FROM sessions WHERE student_id = s.id ORDER BY date DESC, id DESC LIMIT 1) as last_grade,
      (SELECT paid FROM payments WHERE student_id = s.id AND month = strftime('%Y-%m', 'now')) as current_month_paid
    FROM students s
    WHERE 1=1
  `;
  const params = [];
  if (search) { query += ' AND s.name LIKE ?'; params.push(`%${search}%`); }
  if (group) { query += ' AND s.group_name = ?'; params.push(group); }
  query += ' ORDER BY s.name';
  res.json(db.prepare(query).all(...params));
});

router.get('/:id', (req, res) => {
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  if (!student) return res.status(404).json({ error: 'الطالب غير موجود' });

  const sessions = db.prepare('SELECT * FROM sessions WHERE student_id = ? ORDER BY date DESC, id DESC').all(req.params.id);
  const payments = db.prepare('SELECT * FROM payments WHERE student_id = ? ORDER BY month DESC').all(req.params.id);
  const gradeStats = db.prepare(`
    SELECT grade, COUNT(*) as count FROM sessions WHERE student_id = ? GROUP BY grade
  `).all(req.params.id);

  res.json({ ...student, sessions, payments, gradeStats });
});

router.post('/', (req, res) => {
  const { name, age, group_name, phone, join_date } = req.body;
  if (!name) return res.status(400).json({ error: 'الاسم مطلوب' });
  const avatar_letter = name.trim()[0] || '؟';
  const result = db.prepare(
    'INSERT INTO students (name, age, group_name, phone, join_date, avatar_letter) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(name, age || null, group_name || null, phone || null, join_date || null, avatar_letter);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/:id', (req, res) => {
  const { name, age, group_name, phone, join_date } = req.body;
  const student = db.prepare('SELECT id FROM students WHERE id = ?').get(req.params.id);
  if (!student) return res.status(404).json({ error: 'الطالب غير موجود' });
  const avatar_letter = name ? name.trim()[0] : undefined;
  db.prepare(
    'UPDATE students SET name=?, age=?, group_name=?, phone=?, join_date=?, avatar_letter=? WHERE id=?'
  ).run(name, age || null, group_name || null, phone || null, join_date || null, avatar_letter || null, req.params.id);
  res.json({ ok: true });
});

router.delete('/:id', (req, res) => {
  const student = db.prepare('SELECT id FROM students WHERE id = ?').get(req.params.id);
  if (!student) return res.status(404).json({ error: 'الطالب غير موجود' });
  db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
