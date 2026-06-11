"use client"
import { useEffect, useState } from "react"
import { Plus, Users, Clock, BookOpen } from "lucide-react"
import Link from "next/link"
import { mockCircles, mockUsers } from "@/lib/mock-data"
import type { Circle } from "@/types"

const toAr = (n: number) => n.toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d])

function Skel({ className = '' }) {
  return <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl ${className}`} />
}

export default function CirclesPage() {
  const [loading, setLoading] = useState(true)
  const [circles, setCircles] = useState<Circle[]>([])
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => { setCircles(mockCircles); setLoading(false) }, 400)
    return () => clearTimeout(t)
  }, [])

  const getSheikhName = (id: string) => mockUsers.find(u => u.id === id)?.nameAr ?? id

  const AGE_LABELS: Record<string, string> = {
    'children': 'أطفال', 'youth': 'ناشئون', 'adults': 'بالغون',
    '7-10': '٧-١٠ سنوات', '8-12': '٨-١٢ سنة', '10-14': '١٠-١٤ سنة',
    '12-16': '١٢-١٦ سنة', '14-18': '١٤-١٨ سنة',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-medium text-gray-900 dark:text-white">الحلقات</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{toAr(circles.length)} حلقة نشطة</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-[#0F6E56] hover:bg-[#085041] text-white text-sm rounded-lg transition-colors">
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          إنشاء حلقة جديدة
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading ? Array(5).fill(0).map((_, i) => <Skel key={i} className="h-44" />) : (
          circles.map(circle => (
            <Link key={circle.id} href={`/circles/${circle.id}`} className="block bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5 hover:border-[#0F6E56]/30 dark:hover:border-[#0F6E56]/40 transition-colors group">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-[#0F6E56] transition-colors">{circle.nameAr}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{getSheikhName(circle.sheikhId)}</p>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${circle.status === 'active' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'}`}>
                  {circle.status === 'active' ? 'نشطة' : 'متوقفة'}
                </span>
              </div>

              <div className="space-y-2 mt-4">
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <Users className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{toAr(circle.studentsCount)} طالب</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{circle.days.join(' · ')} — {circle.time}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{AGE_LABELS[circle.ageGroup] ?? circle.ageGroup}</span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* New Circle Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">إنشاء حلقة جديدة</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">اسم الحلقة</label>
                <input className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0F6E56]/30" placeholder="حلقة البيان" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">الشيخ</label>
                <select className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none">
                  {mockUsers.filter(u => u.role === 'sheikh').map(u => <option key={u.id} value={u.id}>{u.nameAr}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">وقت الحلقة</label>
                <input type="time" className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">الفئة العمرية</label>
                <select className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none">
                  <option>أطفال</option><option>ناشئون</option><option>بالغون</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">إلغاء</button>
              <button onClick={() => setShowModal(false)} className="flex-1 py-2 text-sm rounded-lg bg-[#0F6E56] hover:bg-[#085041] text-white transition-colors">إنشاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
