"use client"
import { useEffect, useState } from "react"
import { use } from "react"
import { ArrowRight, Users, Clock, BookOpen, Edit } from "lucide-react"
import Link from "next/link"
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts"
import { mockCircles, mockUsers, mockStudents, mockAttendance, mockSessions } from "@/lib/mock-data"
import type { Circle, Student } from "@/types"

const toAr = (n: number) => Math.round(n).toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d])

function scoreToGrade(s: number) {
  if (s >= 95) return 'A+'; if (s >= 85) return 'A'; if (s >= 75) return 'B+'; if (s >= 65) return 'B'; return 'C'
}

const GRADE_COLOR: Record<string, string> = {
  'A+': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  'A': 'bg-green-100 text-green-700', 'B+': 'bg-blue-100 text-blue-700',
  'B': 'bg-amber-100 text-amber-700', 'C': 'bg-red-100 text-red-700',
}

const ATTENDANCE_COLOR: Record<string, string> = {
  present: 'bg-emerald-500', absent: 'bg-red-400', late: 'bg-amber-400', excused: 'bg-blue-400'
}

export default function CircleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [tab, setTab] = useState<'students' | 'attendance' | 'sessions' | 'stats'>('students')
  const [loading, setLoading] = useState(true)

  useEffect(() => { const t = setTimeout(() => setLoading(false), 400); return () => clearTimeout(t) }, [])

  const circle = mockCircles.find(c => c.id === id)
  if (!circle) return <div className="text-gray-500">الحلقة غير موجودة</div>

  const sheikh = mockUsers.find(u => u.id === circle.sheikhId)
  const students = mockStudents.filter(s => s.circleId === id)
  const attendance = mockAttendance.filter(r => r.circleId === id)

  // Last 30 days for calendar
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (29 - i))
    const dateStr = d.toISOString().split('T')[0]
    const dayRecs = attendance.filter(r => r.date === dateStr)
    const rate = dayRecs.length ? Math.round(dayRecs.filter(r => r.status === 'present').length / dayRecs.length * 100) : -1
    return { date: d.getDate(), rate, day: d.toLocaleDateString('ar-SA', { weekday: 'short' }) }
  })

  const sessions = mockSessions.filter(s => s.circleId === id)

  const statsLine = Array.from({ length: 7 }, (_, i) => ({
    day: `يوم ${i + 1}`,
    rate: 70 + Math.floor(((id.charCodeAt(7) ?? 0) + i * 7) % 30),
  }))

  const tabs = [
    { key: 'students', label: 'الطلاب' },
    { key: 'attendance', label: 'الحضور' },
    { key: 'sessions', label: 'الجلسات' },
    { key: 'stats', label: 'الإحصائيات' },
  ] as const

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/circles" className="hover:text-[#0F6E56] transition-colors">الحلقات</Link>
        <ArrowRight className="w-3.5 h-3.5 rotate-180" strokeWidth={1.5} />
        <span className="text-gray-900 dark:text-white">{circle.nameAr}</span>
      </div>

      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-medium text-gray-900 dark:text-white">{circle.nameAr}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{sheikh?.nameAr}</p>
            <div className="flex flex-wrap gap-3 mt-3">
              <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                <Users className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{toAr(students.length)} طالب</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{circle.days.join(' · ')} — {circle.time}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{circle.ageGroup}</span>
              </div>
            </div>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300">
            <Edit className="w-3.5 h-3.5" strokeWidth={1.5} /> تعديل
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 dark:border-gray-800 gap-1">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm border-b-2 transition-colors ${tab === t.key ? 'border-[#0F6E56] text-[#0F6E56]' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'students' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {students.map(s => {
            const g = scoreToGrade(s.totalScore)
            return (
              <Link key={s.id} href={`/students/${s.id}`} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-4 hover:border-[#0F6E56]/30 transition-colors flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center text-sm font-medium text-[#0F6E56] shrink-0">{s.nameAr[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 dark:text-white truncate">{s.nameAr}</div>
                  <div className="text-xs text-gray-400 mt-0.5">الجزء {toAr(s.currentJuz)} · {toAr(s.totalPagesMemorized)} صفحة</div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${GRADE_COLOR[g]}`}>{g}</span>
              </Link>
            )
          })}
        </div>
      )}

      {tab === 'attendance' && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">الحضور — آخر ٣٠ يوم</h3>
          <div className="grid grid-cols-10 gap-1.5">
            {last30.map((day, i) => (
              <div key={i} title={`${day.day} — ${day.rate >= 0 ? day.rate + '%' : 'لا بيانات'}`}
                className={`h-8 rounded flex items-center justify-center text-[10px] text-white font-medium cursor-default
                  ${day.rate < 0 ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600' :
                  day.rate >= 80 ? 'bg-emerald-500' : day.rate >= 50 ? 'bg-amber-400' : 'bg-red-400'}`}>
                {day.date}
              </div>
            ))}
          </div>
          <div className="flex gap-4 mt-4 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500 inline-block"/> ≥٨٠%</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-400 inline-block"/> ٥٠-٧٩%</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-400 inline-block"/> &lt;٥٠%</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-gray-200 dark:bg-gray-700 inline-block"/> لا بيانات</span>
          </div>
        </div>
      )}

      {tab === 'sessions' && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl divide-y divide-gray-50 dark:divide-gray-800">
          {sessions.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-400">لا توجد جلسات مسجلة</div>
          ) : sessions.slice(0, 20).map(sess => {
            const student = mockStudents.find(s => s.id === sess.studentId)
            return (
              <div key={sess.id} className="flex items-center gap-3 p-4">
                <div className="w-8 h-8 rounded-full bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center text-xs font-medium text-[#0F6E56] shrink-0">{student?.nameAr[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-900 dark:text-white">{student?.nameAr}</div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    ص {sess.newMemorizationFrom}–{sess.newMemorizationTo} · مراجعة: {sess.reviewFrom}–{sess.reviewTo}
                  </div>
                </div>
                <div className="text-left">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${sess.score >= 85 ? 'bg-emerald-50 text-emerald-700' : sess.score >= 70 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>{toAr(sess.score)}%</span>
                  <div className="text-[10px] text-gray-400 mt-1 text-center">{sess.date}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {tab === 'stats' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">معدل الحضور الأسبوعي</h3>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={statsLine}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v}%`, 'الحضور']} />
                <Line type="monotone" dataKey="rate" stroke="#0F6E56" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">توزيع الدرجات</h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={['A+','A','B+','B','C'].map(g => ({
                grade: g,
                count: students.filter(s => scoreToGrade(s.totalScore) === g).length
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="grade" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#1D9E75" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
