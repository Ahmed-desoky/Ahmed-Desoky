"use client"
import { useState, use } from "react"
import { ArrowRight, Phone, BookOpen, MapPin, School, Star, Award, Trophy, Calendar, Zap, Lock, Printer } from "lucide-react"
import Link from "next/link"
import { mockStudents, mockCircles, mockAttendance, mockSessions } from "@/lib/mock-data"

const toAr = (n: number) => Math.round(n).toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d])

const ATTENDANCE_COLORS: Record<string, string> = {
  present: 'bg-emerald-500 text-white',
  absent: 'bg-red-400 text-white',
  late: 'bg-amber-400 text-white',
  excused: 'bg-blue-400 text-white',
}

const BADGE_META: Record<string, { icon: React.ElementType; label: string }> = {
  khatim: { icon: Trophy, label: 'ختم القرآن الكريم' },
  streak_30: { icon: Calendar, label: '٣٠ يوم انتظام' },
  streak_60: { icon: Calendar, label: '٦٠ يوم انتظام' },
  streak_90: { icon: Calendar, label: '٩٠ يوم انتظام' },
  perfect_week: { icon: Star, label: 'أسبوع كامل الحضور' },
  top_student: { icon: Award, label: 'أفضل طالب الشهر' },
  early_bird: { icon: Zap, label: 'المبكر الدؤوب' },
  first_juz: { icon: BookOpen, label: 'أول جزء' },
  five_juz: { icon: BookOpen, label: 'خمسة أجزاء' },
  ten_juz: { icon: BookOpen, label: 'عشرة أجزاء' },
  fifteen_juz: { icon: BookOpen, label: 'خمسة عشر جزءاً' },
}

function CircleProgress({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = (value / max) * 100
  const r = 28, circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ
  return (
    <svg width="72" height="72" className="rotate-[-90deg]">
      <circle cx="36" cy="36" r={r} fill="none" stroke="currentColor" strokeWidth="6" className="text-gray-100 dark:text-gray-800" />
      <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="6" strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" />
    </svg>
  )
}

export default function StudentProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [tab, setTab] = useState<'overview' | 'sessions' | 'attendance' | 'achievements' | 'reports'>('overview')

  const student = mockStudents.find(s => s.id === id)
  if (!student) return <div className="p-8 text-center text-gray-400">الطالب غير موجود</div>

  const circle = mockCircles.find(c => c.id === student.circleId)
  const attendanceRecords = mockAttendance.filter(r => r.studentId === id)
  const sessionRecords = mockSessions.filter(s => s.studentId === id)

  const presentCount = attendanceRecords.filter(r => r.status === 'present').length
  const absentCount = attendanceRecords.filter(r => r.status === 'absent').length
  const lateCount = attendanceRecords.filter(r => r.status === 'late').length
  const excusedCount = attendanceRecords.filter(r => r.status === 'excused').length
  const attRate = attendanceRecords.length ? Math.round(presentCount / attendanceRecords.length * 100) : 0

  // Calendar for current month
  const now = new Date()
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const monthCalendar = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), i + 1)
    const dateStr = d.toISOString().split('T')[0]
    const rec = attendanceRecords.find(r => r.date === dateStr)
    return { day: i + 1, status: rec?.status ?? null }
  })

  const scoreToGrade = (s: number) => {
    if (s >= 95) return 'A+'; if (s >= 85) return 'A'; if (s >= 75) return 'B+'; if (s >= 65) return 'B'; return 'C'
  }
  const grade = scoreToGrade(student.totalScore)
  const GRADE_COLOR: Record<string, string> = {
    'A+': 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-400',
    'A': 'text-green-600 bg-green-50', 'B+': 'text-blue-600 bg-blue-50',
    'B': 'text-amber-600 bg-amber-50', 'C': 'text-red-600 bg-red-50',
  }

  const estimatedDays = student.dailyTarget > 0 ? Math.ceil((604 - student.totalPagesMemorized) / student.dailyTarget) : 0
  const estimatedDate = new Date(); estimatedDate.setDate(estimatedDate.getDate() + estimatedDays)

  const tabs = [
    { key: 'overview', label: 'نظرة عامة' },
    { key: 'sessions', label: 'سجل الحفظ' },
    { key: 'attendance', label: 'الحضور' },
    { key: 'achievements', label: 'الإنجازات' },
    { key: 'reports', label: 'التقارير' },
  ] as const

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/students" className="hover:text-[#0F6E56] transition-colors">الطلاب</Link>
        <ArrowRight className="w-3.5 h-3.5 rotate-180" strokeWidth={1.5} />
        <span className="text-gray-900 dark:text-white">{student.nameAr}</span>
      </div>

      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 rounded-full bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center text-3xl font-medium text-[#0F6E56] shrink-0">
            {student.nameAr[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-medium text-gray-900 dark:text-white">{student.nameAr}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{circle?.nameAr} · {toAr(student.age)} سنة</p>
                <p className="text-xs text-gray-400 mt-1">انضم في {new Date(student.joinDate).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })}</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs px-2 py-1 rounded-full ${student.status === 'active' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-gray-100 text-gray-500'}`}>
                  {student.status === 'active' ? 'نشط' : 'غير نشط'}
                </span>
                <span className={`text-sm font-medium px-3 py-1 rounded-full ${GRADE_COLOR[grade]}`}>{grade}</span>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button className="px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300">تعديل البيانات</button>
              <button className="px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300">إرسال إشعار</button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300">
                <Printer className="w-3.5 h-3.5" strokeWidth={1.5} /> طباعة التقرير
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 dark:border-gray-800 gap-1 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors ${tab === t.key ? 'border-[#0F6E56] text-[#0F6E56]' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Overview Tab ── */}
      {tab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Personal Info */}
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">البيانات الشخصية</h3>
              <div className="space-y-3">
                {[
                  { icon: Phone, label: 'الطالب', val: student.phone },
                  { icon: Phone, label: 'ولي الأمر', val: student.parentPhone },
                  { icon: School, label: 'المدرسة', val: student.school },
                  { icon: BookOpen, label: 'المرحلة', val: student.gradeLevel },
                  { icon: MapPin, label: 'العنوان', val: student.address },
                ].map(({ icon: Icon, label, val }) => (
                  <div key={label} className="flex items-start gap-2.5">
                    <Icon className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" strokeWidth={1.5} />
                    <div>
                      <div className="text-[10px] text-gray-400">{label}</div>
                      <div className="text-sm text-gray-700 dark:text-gray-300">{val}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quran Progress Map */}
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">خريطة الحفظ</h3>
              <div className="grid grid-cols-6 gap-1.5">
                {student.juzProgress.map((juz, i) => (
                  <div key={i}
                    title={`الجزء ${i + 1}: ${juz.percentage}%`}
                    className={`h-9 rounded-lg flex items-center justify-center text-[10px] font-medium cursor-default transition-colors
                      ${juz.percentage === 100 ? 'bg-[#0F6E56] text-white' :
                      juz.percentage > 0 ? 'bg-amber-400 text-white' :
                      'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600'}`}>
                    {toAr(i + 1)}
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-3 text-[10px] text-gray-500">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-[#0F6E56] inline-block"/> محفوظ</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-amber-400 inline-block"/> جزئي</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-gray-200 dark:bg-gray-700 inline-block"/> لم يبدأ</span>
              </div>
            </div>

            {/* Progress Stats */}
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">إحصائيات الحفظ</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">السورة الحالية</span>
                  <span className="text-gray-900 dark:text-white font-medium">{student.currentSurah}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">آخر صفحة</span>
                  <span className="text-gray-900 dark:text-white font-medium">{toAr(student.lastPage)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">الهدف اليومي</span>
                  <span className="text-gray-900 dark:text-white font-medium">{toAr(student.dailyTarget)} صفحة</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">إجمالي المحفوظ</span>
                  <span className="text-gray-900 dark:text-white font-medium">{toAr(student.totalPagesMemorized)} / ٦٠٤</span>
                </div>
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>التقدم</span>
                    <span>{toAr(Math.round(student.totalPagesMemorized / 604 * 100))}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-[#0F6E56] rounded-full" style={{ width: `${student.totalPagesMemorized / 604 * 100}%` }} />
                  </div>
                </div>
                {estimatedDays > 0 && (
                  <div className="flex justify-between text-sm mt-2">
                    <span className="text-gray-500 dark:text-gray-400">التاريخ المتوقع للختم</span>
                    <span className="text-gray-900 dark:text-white text-xs">{estimatedDate.toLocaleDateString('ar-SA', { year: 'numeric', month: 'short' })}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-5">تفاصيل التقييم</h3>
            <div className="flex flex-wrap items-center justify-around gap-6">
              {[
                { label: 'الحفظ', value: student.memorizationScore, max: 40, color: '#0F6E56' },
                { label: 'التجويد', value: student.tajweedScore, max: 25, color: '#1D9E75' },
                { label: 'المراجعة', value: student.reviewScore, max: 20, color: '#BA7517' },
                { label: 'الالتزام', value: student.commitmentScore, max: 15, color: '#6366f1' },
              ].map(({ label, value, max, color }) => (
                <div key={label} className="flex flex-col items-center gap-2">
                  <div className="relative w-[72px] h-[72px]">
                    <CircleProgress value={value} max={max} color={color} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{toAr(value)}</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-medium text-gray-700 dark:text-gray-300">{label}</div>
                    <div className="text-[10px] text-gray-400">/{toAr(max)}</div>
                  </div>
                </div>
              ))}
              <div className="flex flex-col items-center gap-2">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-medium ${GRADE_COLOR[grade]}`}>
                  {grade}
                </div>
                <div className="text-xs text-gray-500">المجموع {toAr(student.totalScore)}%</div>
              </div>
            </div>
          </div>

          {/* Recent Sessions */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">آخر الجلسات</h3>
            {sessionRecords.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">لا توجد جلسات مسجلة</p>
            ) : (
              <div className="space-y-2">
                {sessionRecords.slice(0, 5).map(sess => (
                  <div key={sess.id} className="flex items-center gap-3 py-1.5 border-b border-gray-50 dark:border-gray-800/50 last:border-0">
                    <div className="text-xs text-gray-400 w-24 shrink-0">{sess.date}</div>
                    <div className="flex-1 text-xs text-gray-600 dark:text-gray-400">
                      ص {sess.newMemorizationFrom}–{sess.newMemorizationTo}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${sess.score >= 85 ? 'bg-emerald-50 text-emerald-700' : sess.score >= 70 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                      {toAr(sess.score)}%
                    </span>
                    <span className="text-[10px] text-gray-400">{sess.tajweedNote === 'excellent' ? 'ممتاز' : sess.tajweedNote === 'good' ? 'جيد' : 'يحتاج مراجعة'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Sessions Tab ── */}
      {tab === 'sessions' && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl divide-y divide-gray-50 dark:divide-gray-800">
          {sessionRecords.length === 0 ? (
            <div className="p-12 text-center text-sm text-gray-400">لا توجد جلسات مسجلة</div>
          ) : sessionRecords.map(sess => (
            <div key={sess.id} className="p-4 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center text-xs font-medium text-[#0F6E56] shrink-0">
                {toAr(sess.score)}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    الحفظ: ص {sess.newMemorizationFrom} — {sess.newMemorizationTo}
                  </span>
                  <span className="text-xs text-gray-400">{sess.date}</span>
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  المراجعة: ص {sess.reviewFrom} — {sess.reviewTo}
                </div>
                {sess.notes && <div className="text-xs text-gray-400 mt-1 italic">{sess.notes}</div>}
                <span className={`inline-block mt-1.5 text-[10px] px-2 py-0.5 rounded-full ${sess.tajweedNote === 'excellent' ? 'bg-emerald-50 text-emerald-600' : sess.tajweedNote === 'good' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>
                  التجويد: {sess.tajweedNote === 'excellent' ? 'ممتاز' : sess.tajweedNote === 'good' ? 'جيد' : 'يحتاج مراجعة'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Attendance Tab ── */}
      {tab === 'attendance' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'حاضر', count: presentCount, cls: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' },
              { label: 'غائب', count: absentCount, cls: 'text-red-600 bg-red-50 dark:bg-red-900/20' },
              { label: 'متأخر', count: lateCount, cls: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20' },
              { label: 'بعذر', count: excusedCount, cls: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
            ].map(({ label, count, cls }) => (
              <div key={label} className={`rounded-xl p-4 ${cls}`}>
                <div className="text-xl font-medium">{toAr(count)}</div>
                <div className="text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {now.toLocaleDateString('ar-SA', { month: 'long', year: 'numeric' })}
              </h3>
              <span className="text-sm text-[#0F6E56]">نسبة الحضور: {toAr(attRate)}%</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'].map(d => (
                <div key={d} className="h-8 flex items-center justify-center text-[10px] text-gray-400">{d}</div>
              ))}
              {Array.from({ length: new Date(now.getFullYear(), now.getMonth(), 1).getDay() }, (_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {monthCalendar.map(({ day, status }) => (
                <div key={day}
                  className={`h-8 rounded flex items-center justify-center text-[10px] font-medium
                    ${status ? ATTENDANCE_COLORS[status] : 'bg-gray-50 dark:bg-gray-800 text-gray-400'}`}>
                  {toAr(day)}
                </div>
              ))}
            </div>
            <div className="flex gap-4 mt-4 flex-wrap text-[10px] text-gray-500">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block"/> حاضر</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-red-400 inline-block"/> غائب</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-amber-400 inline-block"/> متأخر</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-blue-400 inline-block"/> بعذر</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Achievements Tab ── */}
      {tab === 'achievements' && (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {student.badges.map(badge => {
            const meta = BADGE_META[badge.type] ?? { icon: Star, label: badge.type }
            const Icon = meta.icon
            return (
              <div key={badge.id} className={`bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-4 text-center ${badge.locked ? 'opacity-50 grayscale' : ''}`}>
                <div className={`w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center ${badge.locked ? 'bg-gray-100 dark:bg-gray-800' : 'bg-[#E1F5EE] dark:bg-[#0F6E56]/20'}`}>
                  {badge.locked ? (
                    <Lock className="w-5 h-5 text-gray-400" strokeWidth={1.5} />
                  ) : (
                    <Icon className="w-5 h-5 text-[#0F6E56]" strokeWidth={1.5} />
                  )}
                </div>
                <div className="text-xs font-medium text-gray-700 dark:text-gray-300">{meta.label}</div>
                <div className="text-[10px] text-gray-400 mt-1">
                  {badge.locked ? 'غير محقق بعد' : badge.unlockedAt ? `تم في ${new Date(badge.unlockedAt).toLocaleDateString('ar-SA', { month: 'short', year: 'numeric' })}` : 'محقق'}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ── Reports Tab ── */}
      {tab === 'reports' && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center mx-auto mb-4">
            <Printer className="w-8 h-8 text-[#0F6E56]" strokeWidth={1.5} />
          </div>
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">تقرير الطالب</h3>
          <p className="text-xs text-gray-400 mb-5">تحميل تقرير شامل يتضمن بيانات الطالب والحفظ والحضور</p>
          <button className="px-6 py-2.5 bg-[#0F6E56] hover:bg-[#085041] text-white text-sm rounded-lg transition-colors">
            تحميل PDF
          </button>
        </div>
      )}
    </div>
  )
}
