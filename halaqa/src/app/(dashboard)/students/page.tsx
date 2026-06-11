"use client"
import { useEffect, useState, useMemo } from "react"
import { Search, LayoutGrid, List } from "lucide-react"
import Link from "next/link"
import { mockStudents, mockCircles } from "@/lib/mock-data"
import type { Student } from "@/types"

const toAr = (n: number) => Math.round(n).toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d])

function scoreToGrade(s: number) {
  if (s >= 95) return 'A+'; if (s >= 85) return 'A'; if (s >= 75) return 'B+'; if (s >= 65) return 'B'; return 'C'
}

const GRADE_COLOR: Record<string, string> = {
  'A+': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  'A': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  'B+': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'B': 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  'C': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

function Skel({ className = '' }) {
  return <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded ${className}`} />
}

export default function StudentsPage() {
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'table' | 'grid'>('table')
  const [search, setSearch] = useState('')
  const [circleFilter, setCircleFilter] = useState('all')
  const [gradeFilter, setGradeFilter] = useState('all')

  useEffect(() => { const t = setTimeout(() => setLoading(false), 400); return () => clearTimeout(t) }, [])

  const filtered = useMemo(() => {
    return mockStudents.filter(s => {
      const matchSearch = !search || s.nameAr.includes(search)
      const matchCircle = circleFilter === 'all' || s.circleId === circleFilter
      const matchGrade = gradeFilter === 'all' || scoreToGrade(s.totalScore) === gradeFilter
      return matchSearch && matchCircle && matchGrade
    })
  }, [search, circleFilter, gradeFilter])

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-medium text-gray-900 dark:text-white">الطلاب</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{toAr(mockStudents.filter(s => s.status === 'active').length)} طالب نشط</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" strokeWidth={1.5} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="ابحث عن طالب..."
            className="w-full pr-9 pl-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0F6E56]/30"
          />
        </div>
        <select value={circleFilter} onChange={e => setCircleFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none">
          <option value="all">جميع الحلقات</option>
          {mockCircles.map(c => <option key={c.id} value={c.id}>{c.nameAr}</option>)}
        </select>
        <select value={gradeFilter} onChange={e => setGradeFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none">
          <option value="all">جميع التقديرات</option>
          {['A+','A','B+','B','C'].map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <button onClick={() => setView('table')} className={`p-2 ${view === 'table' ? 'bg-gray-100 dark:bg-gray-800' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}>
            <List className="w-4 h-4 text-gray-500" strokeWidth={1.5} />
          </button>
          <button onClick={() => setView('grid')} className={`p-2 ${view === 'grid' ? 'bg-gray-100 dark:bg-gray-800' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}>
            <LayoutGrid className="w-4 h-4 text-gray-500" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Table View */}
      {view === 'table' && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                {['#', 'الطالب', 'الحلقة', 'الجزء الحالي', 'الصفحات', 'الدرجة', 'التقدير', 'الحالة'].map(h => (
                  <th key={h} className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
              {loading ? Array(8).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={8} className="px-4 py-3"><Skel className="h-4 w-full" /></td></tr>
              )) : filtered.map((s, i) => {
                const g = scoreToGrade(s.totalScore)
                return (
                  <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-3 text-xs text-gray-400">{toAr(i + 1)}</td>
                    <td className="px-4 py-3">
                      <Link href={`/students/${s.id}`} className="flex items-center gap-2 group">
                        <div className="w-7 h-7 rounded-full bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center text-xs text-[#0F6E56] shrink-0">{s.nameAr[0]}</div>
                        <span className="text-sm text-gray-900 dark:text-white group-hover:text-[#0F6E56] transition-colors">{s.nameAr}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">{mockCircles.find(c => c.id === s.circleId)?.nameAr}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{toAr(s.currentJuz)}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{toAr(s.totalPagesMemorized)}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{toAr(s.totalScore)}%</td>
                    <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${GRADE_COLOR[g]}`}>{g}</span></td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${s.status === 'active' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-gray-100 text-gray-500'}`}>
                        {s.status === 'active' ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="p-12 text-center text-sm text-gray-400">لا توجد نتائج تطابق البحث</div>
          )}
        </div>
      )}

      {/* Grid View */}
      {view === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {loading ? Array(6).fill(0).map((_, i) => <Skel key={i} className="h-28 rounded-xl" />) : (
            filtered.map(s => {
              const g = scoreToGrade(s.totalScore)
              return (
                <Link key={s.id} href={`/students/${s.id}`} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-4 hover:border-[#0F6E56]/30 transition-colors flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center text-lg font-medium text-[#0F6E56] shrink-0">{s.nameAr[0]}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 dark:text-white truncate">{s.nameAr}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{mockCircles.find(c => c.id === s.circleId)?.nameAr}</div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-xs text-gray-500">ج{toAr(s.currentJuz)}</span>
                      <span className="text-xs text-gray-300 dark:text-gray-600">·</span>
                      <span className="text-xs text-gray-500">{toAr(s.totalScore)}%</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${GRADE_COLOR[g]}`}>{g}</span>
                    </div>
                  </div>
                </Link>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
