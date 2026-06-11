import type { User, Dar, Circle, Student, AttendanceRecord, MemorizationSession, Badge, JuzProgress } from '@/types'

// ── Dar ──────────────────────────────────────────────────────────────────────
export const mockDar: Dar = {
  id: 'dar-1',
  name: 'Dar Al-Itqan for Quran Memorization',
  nameAr: 'دار الإتقان لتحفيظ القرآن الكريم',
  plan: 'pro',
  studentsCount: 40,
  circlesCount: 5,
  createdAt: '2022-01-01',
}

// ── Circles ───────────────────────────────────────────────────────────────────
export const mockCircles: Circle[] = [
  { id: 'circle-1', darId: 'dar-1', nameAr: 'حلقة الفجر', sheikhId: 'sheikh-1', studentsCount: 9, days: ['الأحد', 'الثلاثاء', 'الخميس'], time: '06:00', ageGroup: '10-14', status: 'active' },
  { id: 'circle-2', darId: 'dar-1', nameAr: 'حلقة النور', sheikhId: 'sheikh-1', assistantId: 'sheikh-2', studentsCount: 8, days: ['السبت', 'الاثنين', 'الأربعاء'], time: '08:00', ageGroup: '8-12', status: 'active' },
  { id: 'circle-3', darId: 'dar-1', nameAr: 'حلقة الإتقان', sheikhId: 'sheikh-2', studentsCount: 9, days: ['الأحد', 'الثلاثاء', 'الخميس'], time: '16:00', ageGroup: '14-18', status: 'active' },
  { id: 'circle-4', darId: 'dar-1', nameAr: 'حلقة الرحمن', sheikhId: 'sheikh-3', studentsCount: 7, days: ['السبت', 'الاثنين'], time: '18:00', ageGroup: '7-10', status: 'active' },
  { id: 'circle-5', darId: 'dar-1', nameAr: 'حلقة التجويد', sheikhId: 'sheikh-3', studentsCount: 7, days: ['الجمعة'], time: '10:00', ageGroup: '12-16', status: 'active' },
]

// ── Users ─────────────────────────────────────────────────────────────────────
export const mockUsers: User[] = [
  { id: 'admin-1', name: 'Super Admin', nameAr: 'المدير العام', email: 'admin@halaqa.com', role: 'super_admin' },
  { id: 'daradmin-1', name: 'Dar Admin', nameAr: 'مدير الدار', email: 'daradmin@halaqa.com', role: 'dar_admin', darId: 'dar-1' },
  { id: 'sheikh-1', name: 'Sheikh Mohammed Al-Omari', nameAr: 'الشيخ محمد العمري', email: 'sheikh@halaqa.com', role: 'sheikh', darId: 'dar-1' },
  { id: 'sheikh-2', name: 'Sheikh Khalid Al-Sayed', nameAr: 'الشيخ خالد السيد', email: 'sheikh2@halaqa.com', role: 'sheikh', darId: 'dar-1' },
  { id: 'sheikh-3', name: 'Sheikh Yousef Al-Ali', nameAr: 'الشيخ يوسف العلي', email: 'sheikh3@halaqa.com', role: 'sheikh', darId: 'dar-1' },
  { id: 'parent-1', name: 'Parent User', nameAr: 'ولي الأمر', email: 'parent@halaqa.com', role: 'parent', darId: 'dar-1' },
  { id: 'student-user-1', name: 'Student User', nameAr: 'الطالب', email: 'student@halaqa.com', role: 'student', darId: 'dar-1' },
]

// ── Helpers ───────────────────────────────────────────────────────────────────
function makeBadges(unlocked: number): Badge[] {
  const types = ['حافظ الجزء', 'مواظب', 'متميز', 'ختم القرآن', 'مجتهد', 'مبدع']
  return types.map((type, i): Badge => ({
    id: `badge-${i}`,
    type,
    locked: i >= unlocked,
    unlockedAt: i < unlocked ? '2024-01-01' : undefined,
  }))
}

function makeJuzProgress(completed: number): JuzProgress[] {
  return Array.from({ length: 30 }, (_, i): JuzProgress => {
    const juzNumber = i + 1
    const pagesMemorized = juzNumber <= completed ? 20 : juzNumber === completed + 1 ? (i * 7) % 16 : 0
    const totalPages = 20
    return { juzNumber, pagesMemorized, totalPages, percentage: Math.round((pagesMemorized / totalPages) * 100) }
  })
}

function grade(score: number): string {
  if (score >= 95) return 'ممتاز+'
  if (score >= 90) return 'ممتاز'
  if (score >= 80) return 'جيد جداً'
  if (score >= 70) return 'جيد'
  if (score >= 60) return 'مقبول'
  return 'ضعيف'
}

const arabicNames = [
  'أحمد محمد الأنصاري', 'محمد عبدالله الحربي', 'عبدالرحمن سالم النجدي',
  'عمر خالد العتيبي', 'يوسف إبراهيم القرشي', 'علي حسن المطيري',
  'إبراهيم عبدالعزيز الشمري', 'سعد فهد الغامدي', 'فيصل عبدالرحمن الزهراني',
  'خالد سعود الدوسري', 'عبدالله ناصر الرشيدي', 'نايف مساعد السبيعي',
  'ماجد عبدالكريم البلوي', 'سلطان يحيى الثقفي', 'راشد جابر الحربي',
  'بدر حمد الأحمدي', 'وليد سليمان الرويلي', 'تركي صالح القحطاني',
  'عبدالعزيز مطلق العجمي', 'سلطان ربيع العنزي', 'صالح علي المقرن',
  'ناصر فاهد الحميدي', 'جابر راشد الصاعدي', 'حمد سلطان الجهني',
  'زياد نايف البقمي', 'طارق عامر الشهري', 'بسام ماجد العسيري',
  'هشام صالح المهنا', 'مشعل وليد الصقري', 'أنس عبدالله العمري',
  'كريم يوسف السالم', 'لؤي محمد الخالدي', 'وائل أحمد الحمود',
  'دانيال سعد الصالح', 'شهاب الدين علي الهندي', 'رامي حسن الشيخ',
  'سامي جمال العلي', 'مازن طارق اليامي', 'قيس ناصر الفارسي',
  'عوض ربيع الجابري',
]

const surahNames = [
  'البقرة', 'آل عمران', 'النساء', 'المائدة', 'الأنعام',
  'الأعراف', 'الأنفال', 'التوبة', 'يونس', 'هود',
  'يوسف', 'الرعد', 'إبراهيم', 'الحجر', 'النحل',
  'الإسراء', 'الكهف', 'مريم', 'طه', 'الأنبياء',
  'الحج', 'المؤمنون', 'النور', 'الفرقان', 'الشعراء',
  'النمل', 'القصص', 'العنكبوت', 'الروم', 'الناس',
]

const circleIds = ['circle-1', 'circle-2', 'circle-3', 'circle-4', 'circle-5']
const schoolNames = ['مدرسة الإتقان', 'مدرسة النور', 'مدرسة التفوق', 'مدرسة العلم', 'المدرسة الأهلية']
const gradeLevels = ['الصف الثالث', 'الصف الرابع', 'الصف الخامس', 'الصف السادس', 'الصف الأول متوسط', 'الصف الثاني متوسط', 'الصف الثالث متوسط']
const addresses = ['حي النزهة', 'حي الروضة', 'حي المروة', 'حي الزهراء', 'حي النور']

// ── Students (40) ──────────────────────────────────────────────────────────────
export const mockStudents: Student[] = arabicNames.map((nameAr, i): Student => {
  const circleId = circleIds[i % 5]
  const currentJuz = i < 5 ? 30 : Math.max(1, 30 - Math.floor(i * 0.6))
  const mem = 60 + ((i * 13) % 40)
  const taj = 55 + ((i * 17) % 44)
  const rev = 60 + ((i * 11) % 40)
  const com = 65 + ((i * 7) % 35)
  const total = Math.round((mem + taj + rev + com) / 4)
  const birthYear = 2010 - Math.floor(i / 5)
  const age = 2024 - birthYear

  return {
    id: `student-${i + 1}`,
    darId: 'dar-1',
    circleId,
    nameAr,
    birthDate: `${birthYear}-${String((i % 9) + 1).padStart(2, '0')}-${String(10 + (i % 18)).padStart(2, '0')}`,
    age,
    phone: `05${String(10000000 + i).padStart(8, '0')}`,
    parentPhone: `05${String(20000000 + i).padStart(8, '0')}`,
    address: addresses[i % 5],
    school: schoolNames[i % 5],
    gradeLevel: gradeLevels[i % 7],
    status: (i < 38 ? 'active' : 'inactive') as 'active' | 'inactive' | 'graduated',
    joinDate: `2022-${String((i % 9) + 1).padStart(2, '0')}-01`,
    currentJuz,
    currentSurah: surahNames[i % 30],
    lastPage: (currentJuz - 1) * 20 + (i % 20),
    totalPagesMemorized: currentJuz === 30 ? 604 : (currentJuz - 1) * 20 + (i % 20),
    dailyTarget: [1, 2, 3][i % 3],
    memorizationScore: mem,
    tajweedScore: taj,
    reviewScore: rev,
    commitmentScore: com,
    totalScore: total,
    grade: grade(total),
    points: total * 10 + (i * 37 % 500),
    badges: makeBadges(Math.min(i + 1, 6)),
    rank: i + 1,
    juzProgress: makeJuzProgress(currentJuz),
  }
})

// ── Attendance (90 days) ──────────────────────────────────────────────────────
const attStatuses: Array<'present' | 'absent' | 'late' | 'excused'> = ['present', 'present', 'present', 'present', 'absent', 'late', 'excused']

function dateMinusDays(days: number): string {
  const d = new Date('2024-06-01')
  d.setDate(d.getDate() - days)
  return d.toISOString().split('T')[0]
}

export const mockAttendance: AttendanceRecord[] = mockStudents.flatMap(student =>
  Array.from({ length: 90 }, (_, day): AttendanceRecord => ({
    id: `att-${student.id}-${day}`,
    studentId: student.id,
    circleId: student.circleId,
    date: dateMinusDays(90 - day),
    status: attStatuses[(student.id.charCodeAt(8) + day) % attStatuses.length],
  }))
)

// ── Memorization Sessions ─────────────────────────────────────────────────────
export const mockSessions: MemorizationSession[] = mockStudents.slice(0, 20).map((student, i): MemorizationSession => ({
  id: `session-${student.id}`,
  studentId: student.id,
  sheikhId: `sheikh-${(i % 3) + 1}`,
  circleId: student.circleId,
  date: dateMinusDays(i),
  newMemorizationFrom: `الآية ${i * 5 + 1}`,
  newMemorizationTo: `الآية ${i * 5 + 10}`,
  reviewFrom: 'الآية 1',
  reviewTo: 'الآية 50',
  score: 70 + ((i * 13) % 30),
  tajweedNote: i % 3 === 0 ? 'يحتاج مراجعة المدود' : 'جيد',
}))
