"use client"
import { useState, useEffect } from "react"
import { ChevronRight, ChevronLeft, CheckCircle } from "lucide-react"
import { mockStudents, mockCircles, mockAttendance } from "@/lib/mock-data"
import type { AttendanceRecord } from "@/types"

const toAr = (n: number) => n.toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d])

const STATUSES = [
  { key: 'present', label: 'حاضر', active: 'bg-emerald-500 text-white border-emerald-500', inactive: 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-emerald-300' },
  { key: 'absent', label: 'غائب', active: 'bg-red-400 text-white border-red-400', inactive: 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-red-300' },
  { key: 'late', label: 'متأخر', active: 'bg-amber-400 text-white border-amber-400', inactive: 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-amber-300' },
  { key: 'excused', label: 'بعذر', active: 'bg-blue-400 text-white border-blue-400', inactive: 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-blue-300' },
] as const

type StatusKey = 'present' | 'absent' | 'late' | 'excused'

function dateToStr(d: Date) {
  return d.toISOString().split('T')[0]
}

export default function AttendancePage() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [selectedCircle, setSelectedCircle] = useState(mockCircles[0].id)
  const [statusMap, setStatusMap] = useState<Record<string, StatusKey>>({})
  const [saved, setSaved] = useState(false)

  const dateStr = dateToStr(selectedDate)
  const circleStudents = mockStudents.filter(s => s.circleId === selectedCircle && s.status === 'active')

  // Preload existing records for selected date/circle
  useEffect(() => {
    const existing = mockAttendance.filter(r => r.circleId === selectedCircle && r.date === dateStr)
    const map: Record<string, StatusKey> = {}
    existing.forEach(r => { map[r.studentId] = r.status })
    setStatusMap(map)
    setSaved(false)
  }, [selectedCircle, dateStr])

  const markedCount = Object.keys(statusMap).length
  const totalCount = circleStudents.length

  function setStatus(studentId: string, status: StatusKey) {
    setStatusMap(prev => ({ ...prev, [studentId]: status }))
    setSaved(false)
  }

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  function prevDay() { setSelectedDate(d => { const n = new Date(d); n.setDate(n.getDate() - 1); return n }) }
  function nextDay() { setSelectedDate(d => { const n = new Date(d); n.setDate(n.getDate() + 1); return n }) }

  return (
    <div className="space-y-5 pb-20">
      <div>
        <h2 className="text-base font-medium text-gray-900 dark:text-white">الحضور</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">تسجيل حضور الطلاب</p>
      </div>

      {/* Date picker */}
      <div className="flex items-center gap-3">
        <button onClick={prevDay} className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <ChevronRight className="w-4 h-4 text-gray-500" strokeWidth={1.5} />
        </button>
        <div className="text-sm font-medium text-gray-900 dark:text-white min-w-40 text-center">
          {selectedDate.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
        <button onClick={nextDay} className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <ChevronLeft className="w-4 h-4 text-gray-500" strokeWidth={1.5} />
        </button>
        <button onClick={() => setSelectedDate(new Date())} className="px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-500">
          اليوم
        </button>
      </div>

      {/* Circle Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-gray-100 dark:border-gray-800">
        {mockCircles.map(c => (
          <button key={c.id} onClick={() => setSelectedCircle(c.id)}
            className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors ${selectedCircle === c.id ? 'border-[#0F6E56] text-[#0F6E56]' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700'}`}>
            {c.nameAr}
          </button>
        ))}
      </div>

      {/* Students Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {circleStudents.map(student => {
          const currentStatus = statusMap[student.id]
          const isComplete = !!currentStatus
          return (
            <div key={student.id} className={`bg-white dark:bg-gray-900 border rounded-xl p-4 transition-colors ${isComplete ? 'border-gray-200 dark:border-gray-700' : 'border-gray-100 dark:border-gray-800'}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium shrink-0 ${isComplete ? 'bg-[#0F6E56] text-white' : 'bg-[#E1F5EE] dark:bg-[#0F6E56]/20 text-[#0F6E56]'}`}>
                  {isComplete ? <CheckCircle className="w-4 h-4" strokeWidth={1.5} /> : student.nameAr[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 dark:text-white truncate">{student.nameAr}</div>
                  <div className="text-[10px] text-gray-400">الجزء {toAr(student.currentJuz)}</div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {STATUSES.map(({ key, label, active, inactive }) => (
                  <button key={key} onClick={() => setStatus(student.id, key)}
                    className={`py-1 text-[11px] rounded-lg border transition-colors ${currentStatus === key ? active : inactive}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 right-0 left-0 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-6 py-3 flex items-center justify-between">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          تم تسجيل <span className="font-medium text-gray-900 dark:text-white">{toAr(markedCount)}</span> / <span className="font-medium">{toAr(totalCount)}</span> طالب
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-xs text-emerald-600 dark:text-emerald-400">✓ تم الحفظ بنجاح</span>}
          <button onClick={handleSave}
            className="px-5 py-2 bg-[#0F6E56] hover:bg-[#085041] text-white text-sm rounded-lg transition-colors disabled:opacity-50">
            حفظ الحضور
          </button>
        </div>
      </div>
    </div>
  )
}
