const router = require('express').Router();
const db = require('../database');

const GRADE_SCORE = { excellent: 4, very_good: 3, good: 2, repeat: 1 };

function partialName(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return parts[0] + ' ' + parts[parts.length - 1][0] + '.';
}

router.get('/stats', (req, res) => {
  const totalStudents = db.prepare('SELECT COUNT(*) as c FROM students').get().c;
  const totalSessions = db.prepare('SELECT COUNT(*) as c FROM sessions').get().c;
  const excellentCount = db.prepare("SELECT COUNT(DISTINCT student_id) as c FROM sessions WHERE grade = 'excellent'").get().c;
  res.json({ totalStudents, totalSessions, excellentCount });
});

router.get('/leaderboard', (req, res) => {
  const students = db.prepare('SELECT id, name, group_name FROM students').all();
  const ranked = students.map(s => {
    const last5 = db.prepare(
      'SELECT grade FROM sessions WHERE student_id = ? ORDER BY date DESC, id DESC LIMIT 5'
    ).all(s.id);
    const avg = last5.length
      ? last5.reduce((sum, r) => sum + (GRADE_SCORE[r.grade] || 0), 0) / last5.length
      : 0;
    const lastGrade = last5[0]?.grade || null;
    return { id: s.id, name: partialName(s.name), group_name: s.group_name, avg, lastGrade, sessionCount: last5.length };
  });
  ranked.sort((a, b) => b.avg - a.avg);
  res.json(ranked.map((s, i) => ({ ...s, rank: i + 1 })));
});

router.get('/students', (req, res) => {
  const students = db.prepare('SELECT id, name, group_name FROM students ORDER BY name').all();
  const result = students.map(s => {
    const sessions_count = db.prepare('SELECT COUNT(*) as c FROM sessions WHERE student_id = ?').get(s.id).c;
    const lastSession = db.prepare('SELECT grade FROM sessions WHERE student_id = ? ORDER BY date DESC, id DESC LIMIT 1').get(s.id);
    return {
      id: s.id,
      name: partialName(s.name),
      group_name: s.group_name,
      sessions_count,
      last_grade: lastSession?.grade || null
    };
  });
  res.json(result);
});

module.exports = router;
