"use client"
import { useEffect, useState } from "react"
import { TrendingUp, Users, BookOpen, Award, Star, BookMarked } from "lucide-react"
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts"
import Link from "next/link"
import { mockStudents, mockCircles, mockAttendance, mockSessions } from "@/lib/mock-data"

const toAr = (n: number) => Math.round(n).toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d])

const GRADE_COLOR: Record<string, string> = {
  'A+': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  'A': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'B+': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'B': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  'C': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

function scoreToGrade(s: number) {
  if (s >= 95) return 'A+'
  if (s >= 85) return 'A'
  if (s >= 75) return 'B+'
  if (s >= 65) return 'B'
  return 'C'
}

const monthlyData = [
  { month: 'يناير', pages: 320 }, { month: 'فبراير', pages: 410 },
  { month: 'مارس', pages: 380 }, { month: 'أبريل', pages: 520 },
  { month: 'مايو', pages: 490 }, { month: 'يونيو', pages: 610 },
]

function Skel({ className = '' }) {
  return <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded-lg ${className}`} />
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  useEffect(() => { const t = setTimeout(() => setLoading(false), 400); return () => clearTimeout(t) }, [])

  const activeStudents = mockStudents.filter(s => s.status === 'active').length
  const khatems = mockStudents.filter(s => s.currentJuz >= 30).length
  const totalJuz = mockStudents.reduce((a, s) => a + s.currentJuz, 0)
  const avgScore = mockStudents.reduce((a, s) => a + s.totalScore, 0) / mockStudents.length
  const attendanceRate = mockAttendance.length
    ? Math.round(mockAttendance.filter(r => r.status === 'present').length / mockAttendance.length * 100)
    : 0

  const circleAttendance = mockCircles.map(c => {
    const recs = mockAttendance.filter(r => r.circleId === c.id)
    return { name: c.nameAr.replace('حلقة ', ''), rate: recs.length ? Math.round(recs.filter(r => r.status === 'present').length / recs.length * 100) : 0 }
  })

  const topStudents = [...mockStudents].sort((a, b) => b.totalScore - a.totalScore).slice(0, 5)

  const kpis = [
    { label: 'إجمالي الطلاب', val: toAr(activeStudents), badge: '+٣ هذا الشهر', icon: Users, cls: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
    { label: 'الحلقات النشطة', val: toAr(mockCircles.filter(c => c.status === 'active').length), icon: Users, cls: 'text-teal-600 bg-teal-50 dark:bg-teal-900/20' },
    { label: 'معدل الحضور', val: `${attendanceRate}%`, trend: true, icon: TrendingUp, cls: 'text-green-600 bg-green-50 dark:bg-green-900/20' },
    { label: 'الأجزاء المحفوظة', val: toAr(totalJuz), icon: BookOpen, cls: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' },
    { label: 'الخاتمون', val: toAr(khatems), icon: Award, cls: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20' },
    { label: 'متوسط التقييم', val: `${toAr(avgScore)}%`, icon: Star, cls: 'text-rose-600 bg-rose-50 dark:bg-rose-900/20' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-medium text-gray-900 dark:text-white">لوحة التحكم</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">دار الإتقان لتحفيظ القرآن الكريم</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((k, i) => {
          const Icon = k.icon
          return loading ? <Skel key={i} className="h-24 rounded-xl" /> : (
            <div key={i} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${k.cls}`}>
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </div>
                {k.badge && <span className="text-[10px] bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-full">{k.badge}</span>}
                {k.trend && <TrendingUp className="w-3.5 h-3.5 text-green-500" strokeWidth={1.5} />}
              </div>
              <div className="text-xl font-medium text-gray-900 dark:text-white">{k.val}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{k.label}</div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">معدل الحفظ الشهري</h3>
          {loading ? <Skel className="h-44" /> : (
            <ResponsiveContainer width="100%" height={170}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v} صفحة`, '']} />
                <Line type="monotone" dataKey="pages" stroke="#0F6E56" strokeWidth={2} dot={{ r: 3, fill: '#0F6E56' }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">معدل الحضور بالحلقات</h3>
          {loading ? <Skel className="h-44" /> : (
            <ResponsiveContainer width="100%" height={170}>
              <BarChart data={circleAttendance}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v}%`, 'الحضور']} />
                <Bar dataKey="rate" fill="#1D9E75" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">أفضل الطلاب هذا الشهر</h3>
          {loading ? <Skel className="h-40" /> : (
            <div className="space-y-2">
              {topStudents.map((s, i) => {
                const g = scoreToGrade(s.totalScore)
                return (
                  <Link key={s.id} href={`/students/${s.id}`} className="flex items-center gap-3 py-1.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 -mx-2 px-2 rounded-lg transition-colors">
                    <span className="w-5 text-center text-xs text-gray-400">{toAr(i + 1)}</span>
                    <div className="w-7 h-7 rounded-full bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center text-xs font-medium text-[#0F6E56]">{s.nameAr[0]}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-gray-900 dark:text-white truncate">{s.nameAr}</div>
                      <div className="text-xs text-gray-400 truncate">{mockCircles.find(c => c.id === s.circleId)?.nameAr}</div>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-300">{toAr(s.totalScore)}%</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${GRADE_COLOR[g]}`}>{g}</span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">آخر الجلسات المسجلة</h3>
          {loading ? <Skel className="h-40" /> : (
            <div className="space-y-2">
              {mockSessions.slice(0, 5).map(sess => {
                const student = mockStudents.find(s => s.id === sess.studentId)
                return (
                  <div key={sess.id} className="flex items-center gap-3 py-1.5">
                    <div className="w-7 h-7 rounded-full bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center text-xs font-medium text-[#0F6E56]">{student?.nameAr[0]}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-gray-900 dark:text-white truncate">{student?.nameAr}</div>
                      <div className="text-xs text-gray-400">{sess.date}</div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${sess.score >= 85 ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400' : sess.score >= 70 ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
                      {toAr(sess.score)}%
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
