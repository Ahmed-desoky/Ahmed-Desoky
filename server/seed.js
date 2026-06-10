const db = require('./database');
const bcrypt = require('bcryptjs');

console.log('Seeding database...');

db.prepare('DELETE FROM sessions').run();
db.prepare('DELETE FROM payments').run();
db.prepare('DELETE FROM students').run();
db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('students','sessions','payments')").run();

const students = [
  { name: 'عبدالرحمن محمد الأنصاري', age: 12, group_name: 'المجموعة الأولى', phone: '0501234567', join_date: '2024-01-10' },
  { name: 'يوسف أحمد الشمري', age: 13, group_name: 'المجموعة الأولى', phone: '0502345678', join_date: '2024-01-15' },
  { name: 'عمر خالد العتيبي', age: 11, group_name: 'المجموعة الأولى', phone: '0503456789', join_date: '2024-02-01' },
  { name: 'سلمان فيصل القحطاني', age: 14, group_name: 'المجموعة الثانية', phone: '0504567890', join_date: '2024-02-10' },
  { name: 'إبراهيم ناصر الزهراني', age: 12, group_name: 'المجموعة الثانية', phone: '0505678901', join_date: '2024-03-01' },
];

const insertStudent = db.prepare(
  'INSERT INTO students (name, age, group_name, phone, join_date, avatar_letter) VALUES (?, ?, ?, ?, ?, ?)'
);

const ids = students.map(s => {
  const res = insertStudent.run(s.name, s.age, s.group_name, s.phone, s.join_date, s.name[0]);
  return res.lastInsertRowid;
});

const sessionData = [
  { grades: ['excellent', 'excellent', 'very_good', 'excellent', 'good'], surahs: ['البقرة ١-٢٠', 'البقرة ٢١-٤٠', 'البقرة ٤١-٦٠', 'آل عمران ١-١٥', 'آل عمران ١٦-٣٠'] },
  { grades: ['very_good', 'excellent', 'very_good', 'good', 'very_good'], surahs: ['الفاتحة', 'البقرة ١-١٠', 'البقرة ١١-٢٠', 'البقرة ٢١-٣٠', 'البقرة ٣١-٤٠'] },
  { grades: ['good', 'very_good', 'excellent', 'good', 'repeat'], surahs: ['الناس', 'الفلق', 'الإخلاص', 'المسد', 'النصر'] },
  { grades: ['excellent', 'excellent', 'excellent', 'very_good', 'excellent'], surahs: ['يس ١-٢٠', 'يس ٢١-٤٠', 'يس ٤١-٦٠', 'الرحمن ١-٢٠', 'الرحمن ٢١-٤٠'] },
  { grades: ['repeat', 'good', 'very_good', 'good', 'excellent'], surahs: ['الكهف ١-١٠', 'الكهف ١١-٢٠', 'الكهف ٢١-٣٠', 'مريم ١-١٥', 'طه ١-٢٠'] },
];

const insertSession = db.prepare(
  'INSERT INTO sessions (student_id, date, grade, surah, notes) VALUES (?, ?, ?, ?, ?)'
);

const today = new Date();
ids.forEach((id, i) => {
  const data = sessionData[i];
  data.grades.forEach((grade, j) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (j * 7 + 3));
    const dateStr = d.toISOString().split('T')[0];
    insertSession.run(id, dateStr, grade, data.surahs[j], null);
  });
});

const insertPayment = db.prepare(
  'INSERT OR REPLACE INTO payments (student_id, month, paid, paid_at) VALUES (?, ?, ?, ?)'
);

const months = [];
for (let i = 0; i < 3; i++) {
  const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
  months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
}

const paymentMatrix = [
  [true, true, true],
  [true, true, false],
  [true, false, false],
  [true, true, true],
  [false, true, true],
];

ids.forEach((id, i) => {
  months.forEach((month, j) => {
    const paid = paymentMatrix[i][j];
    insertPayment.run(id, month, paid ? 1 : 0, paid ? new Date().toISOString() : null);
  });
});

const hash = bcrypt.hashSync('admin123', 10);
db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('admin_password_hash', hash);
db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('subscription_fee', '200');
db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('academy_name', 'دار تحفيظ القرآن الكريم');

console.log('✅ Seed complete! 5 students, sessions, payments, and default settings added.');
console.log('Admin password: admin123');
