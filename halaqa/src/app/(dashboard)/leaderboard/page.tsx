"use client"
import { useState } from "react"
import { Trophy, Crown, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { mockStudents, mockCircles } from "@/lib/mock-data"

const toAr = (n: number) => Math.round(n).toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d])

const PODIUM_COLORS = ['text-amber-500', 'text-gray-400', 'text-orange-600']
const PODIUM_BORDERS = ['ring-2 ring-amber-400', 'ring-2 ring-gray-300', 'ring-2 ring-orange-500']
const PODIUM_HEIGHTS = ['order-2', 'order-1', 'order-3']

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month')
  const [category, setCategory] = useState<'total' | 'memorization' | 'attendance'>('total')

  const sorted = [...mockStudents]
    .filter(s => s.status === 'active')
    .sort((a, b) => {
      if (category === 'total') return b.totalScore - a.totalScore
      if (category === 'memorization') return b.totalPagesMemorized - a.totalPagesMemorized
      return b.commitmentScore - a.commitmentScore
    })

  const top3 = sorted.slice(0, 3)
  const rest = sorted.slice(3, 20)
  const khatems = mockStudents.filter(s => s.currentJuz >= 30)

  function getCircleName(id: string) { return mockCircles.find(c => c.id === id)?.nameAr ?? '' }
  function getMetric(s: typeof mockStudents[0]) {
    if (category === 'total') return `${toAr(s.totalScore)}%`
    if (category === 'memorization') return `${toAr(s.totalPagesMemorized)} صفحة`
    return `${toAr(s.commitmentScore)}/١٥`
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-medium text-gray-900 dark:text-white">لوحة الشرف</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">ترتيب الطلاب حسب الأداء</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          {([['week','هذا الأسبوع'],['month','هذا الشهر'],['year','هذا العام']] as const).map(([k,l]) => (
            <button key={k} onClick={() => setPeriod(k)}
              className={`px-4 py-2 text-xs transition-colors ${period === k ? 'bg-[#0F6E56] text-white' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
              {l}
            </button>
          ))}
        </div>
        <div className="flex border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          {([['total','التقييم العام'],['memorization','الحفظ'],['attendance','الحضور']] as const).map(([k,l]) => (
            <button key={k} onClick={() => setCategory(k)}
              className={`px-4 py-2 text-xs transition-colors ${category === k ? 'bg-[#0F6E56] text-white' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Podium */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-6">
        <div className="flex items-end justify-center gap-4">
          {[1, 0, 2].map(i => {
            const s = top3[i]
            if (!s) return null
            const rank = i + 1
            return (
              <div key={s.id} className={`flex flex-col items-center gap-2 ${PODIUM_HEIGHTS[i]}`}>
                <div className="relative">
                  <div className={`w-16 h-16 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-2xl font-medium text-[#0F6E56] ${PODIUM_BORDERS[i]}`}>
                    {s.nameAr[0]}
                  </div>
                  {rank === 1 && (
                    <Crown className={`absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-5 ${PODIUM_COLORS[i]}`} strokeWidth={1.5} />
                  )}
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{s.nameAr.split(' ').slice(0, 2).join(' ')}</div>
                  <div className="text-[10px] text-gray-400">{getCircleName(s.circleId)}</div>
                  <div className={`text-sm font-medium mt-1 ${PODIUM_COLORS[i]}`}>{getMetric(s)}</div>
                </div>
                <div className={`w-full text-center py-2 rounded-lg text-2xl font-medium ${PODIUM_COLORS[i]} bg-gray-50 dark:bg-gray-800 ${i === 0 ? 'h-20' : i === 1 ? 'h-14' : 'h-10'} flex items-center justify-center`}>
                  {toAr(rank)}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Rankings Table */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 text-xs font-medium text-gray-500 dark:text-gray-400 grid grid-cols-12 gap-2">
          <span className="col-span-1">#</span>
          <span className="col-span-5">الطالب</span>
          <span className="col-span-3">الحلقة</span>
          <span className="col-span-2 text-center">النتيجة</span>
          <span className="col-span-1 text-center">التغيير</span>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-gray-800">
          {rest.map((s, i) => {
            const rank = i + 4
            const change = ((s.id.charCodeAt(8) ?? 0) % 5) - 2
            return (
              <div key={s.id} className="px-4 py-3 grid grid-cols-12 gap-2 items-center hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                <span className="col-span-1 text-sm text-gray-500">{toAr(rank)}</span>
                <div className="col-span-5 flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center text-xs text-[#0F6E56] shrink-0">{s.nameAr[0]}</div>
                  <span className="text-sm text-gray-900 dark:text-white truncate">{s.nameAr}</span>
                </div>
                <span className="col-span-3 text-xs text-gray-400 truncate">{getCircleName(s.circleId)}</span>
                <span className="col-span-2 text-sm font-medium text-gray-700 dark:text-gray-300 text-center">{getMetric(s)}</span>
                <div className="col-span-1 flex justify-center">
                  {change > 0 ? <TrendingUp className="w-3.5 h-3.5 text-emerald-500" strokeWidth={1.5} /> :
                   change < 0 ? <TrendingDown className="w-3.5 h-3.5 text-red-400" strokeWidth={1.5} /> :
                   <Minus className="w-3.5 h-3.5 text-gray-300" strokeWidth={1.5} />}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Khatems Wall */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">جدار الخاتمين 🎉</h3>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {khatems.map(s => (
            <div key={s.id} className="shrink-0 w-44 bg-white dark:bg-gray-900 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4 text-center">
              <div className="relative inline-block mb-2">
                <div className="w-14 h-14 rounded-full bg-[#FAEEDA] dark:bg-amber-900/20 flex items-center justify-center text-2xl font-medium text-amber-700">
                  {s.nameAr[0]}
                </div>
                <Crown className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 text-amber-500" strokeWidth={1.5} />
              </div>
              <div className="text-xs font-medium text-gray-900 dark:text-white">{s.nameAr.split(' ').slice(0, 2).join(' ')}</div>
              <div className="text-[10px] text-amber-600 dark:text-amber-400 mt-1">ختم القرآن الكريم كاملاً</div>
              <div className="text-[10px] text-gray-400 mt-1">{getCircleName(s.circleId)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
