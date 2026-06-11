"use client"
import { useState } from "react"
import { CheckCircle, ChevronLeft, ChevronRight } from "lucide-react"
import { mockStudents, mockCircles, mockSessions } from "@/lib/mock-data"

const toAr = (n: number) => n.toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d])

function scoreToGrade(s: number) {
  if (s >= 95) return 'A+'; if (s >= 85) return 'A'; if (s >= 75) return 'B+'; if (s >= 65) return 'B'; return 'C'
}

export default function MemorizationPage() {
  const [selectedCircle, setSelectedCircle] = useState(mockCircles[0].id)
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null)
  const [saved, setSaved] = useState<Set<string>>(new Set())
  const [toast, setToast] = useState('')

  // Form state
  const [form, setForm] = useState({ fromPage: '', toPage: '', reviewFrom: '', reviewTo: '', score: 85, tajweed: 'good', notes: '', notifyParent: true })

  const circleStudents = mockStudents.filter(s => s.circleId === selectedCircle && s.status === 'active')
  const student = mockStudents.find(s => s.id === selectedStudent)

  function handleSave() {
    if (!selectedStudent) return
    setSaved(prev => new Set([...prev, selectedStudent]))
    const next = circleStudents.find(s => !saved.has(s.id) && s.id !== selectedStudent)
    setToast(`تم حفظ جلسة ${student?.nameAr}`)
    setTimeout(() => setToast(''), 3000)
    if (next) setSelectedStudent(next.id)
    else setSelectedStudent(null)
    setForm({ fromPage: '', toPage: '', reviewFrom: '', reviewTo: '', score: 85, tajweed: 'good', notes: '', notifyParent: true })
  }

  const grade = scoreToGrade(form.score)
  const GRADE_COLOR: Record<string, string> = {
    'A+': 'text-emerald-600', 'A': 'text-green-600', 'B+': 'text-blue-600', 'B': 'text-amber-600', 'C': 'text-red-600'
  }

  return (
    <div className="space-y-5 pb-4">
      <div>
        <h2 className="text-base font-medium text-gray-900 dark:text-white">الحفظ اليومي</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">تسجيل جلسات الحفظ</p>
      </div>

      {/* Circle Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-gray-100 dark:border-gray-800">
        {mockCircles.map(c => (
          <button key={c.id} onClick={() => { setSelectedCircle(c.id); setSelectedStudent(null) }}
            className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors ${selectedCircle === c.id ? 'border-[#0F6E56] text-[#0F6E56]' : 'border-transparent text-gray-500 dark:text-gray-400'}`}>
            {c.nameAr}
          </button>
        ))}
      </div>

      {/* Progress */}
      <div className="text-sm text-gray-500 dark:text-gray-400">
        تم تسجيل <span className="font-medium text-gray-900 dark:text-white">{toAr(saved.size)}</span> / <span className="font-medium">{toAr(circleStudents.length)}</span> طالب
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Student List */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden">
          <div className="p-3 border-b border-gray-100 dark:border-gray-800 text-xs font-medium text-gray-500 dark:text-gray-400">الطلاب</div>
          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {circleStudents.map(s => {
              const lastSess = mockSessions.find(sess => sess.studentId === s.id)
              const isSaved = saved.has(s.id)
              return (
                <button key={s.id} onClick={() => setSelectedStudent(s.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-right hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${selectedStudent === s.id ? 'bg-[#E1F5EE] dark:bg-[#0F6E56]/10' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 ${isSaved ? 'bg-emerald-500 text-white' : 'bg-[#E1F5EE] dark:bg-[#0F6E56]/20 text-[#0F6E56]'}`}>
                    {isSaved ? <CheckCircle className="w-4 h-4" strokeWidth={1.5} /> : s.nameAr[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-900 dark:text-white truncate">{s.nameAr}</div>
                    <div className="text-[10px] text-gray-400">{lastSess ? `آخر جلسة: ${lastSess.date}` : 'لا توجد جلسات'}</div>
                  </div>
                  {isSaved && <span className="text-[10px] text-emerald-500">✓</span>}
                </button>
              )
            })}
          </div>
        </div>

        {/* Session Form */}
        <div className="lg:col-span-3">
          {!selectedStudent ? (
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-12 text-center">
              <div className="text-4xl mb-3">📖</div>
              <p className="text-sm text-gray-400">اختر طالباً لتسجيل جلسة الحفظ</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-gray-800">
                <div className="w-10 h-10 rounded-full bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center text-lg font-medium text-[#0F6E56]">
                  {student?.nameAr[0]}
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{student?.nameAr}</div>
                  <div className="text-xs text-gray-400">الجزء {toAr(student?.currentJuz ?? 0)} · ص {toAr(student?.lastPage ?? 0)}</div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">الحفظ الجديد</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">من صفحة</label>
                    <input type="number" value={form.fromPage} onChange={e => setForm(f => ({...f, fromPage: e.target.value}))}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0F6E56]/30" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">إلى صفحة</label>
                    <input type="number" value={form.toPage} onChange={e => setForm(f => ({...f, toPage: e.target.value}))}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0F6E56]/30" />
                  </div>
                </div>
                {form.fromPage && form.toPage && +form.toPage > +form.fromPage && (
                  <p className="text-[10px] text-[#0F6E56] mt-1">{toAr(+form.toPage - +form.fromPage)} صفحة</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">المراجعة</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">من صفحة</label>
                    <input type="number" value={form.reviewFrom} onChange={e => setForm(f => ({...f, reviewFrom: e.target.value}))}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0F6E56]/30" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 mb-1">إلى صفحة</label>
                    <input type="number" value={form.reviewTo} onChange={e => setForm(f => ({...f, reviewTo: e.target.value}))}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0F6E56]/30" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                  التقييم: <span className={`font-medium ${GRADE_COLOR[grade]}`}>{grade}</span>
                </label>
                <div className="flex items-center gap-3">
                  <input type="range" min={0} max={100} value={form.score} onChange={e => setForm(f => ({...f, score: +e.target.value}))}
                    className="flex-1 accent-[#0F6E56]" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white w-10 text-center">{toAr(form.score)}%</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">ملاحظات التجويد</label>
                <select value={form.tajweed} onChange={e => setForm(f => ({...f, tajweed: e.target.value}))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none">
                  <option value="excellent">ممتاز</option>
                  <option value="good">جيد</option>
                  <option value="needs_work">يحتاج مراجعة</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">ملاحظات حرة</label>
                <textarea rows={2} value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))}
                  placeholder="أضف ملاحظاتك هنا..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none resize-none" />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button onClick={() => setForm(f => ({...f, notifyParent: !f.notifyParent}))}
                    className={`relative w-10 h-5 rounded-full transition-colors ${form.notifyParent ? 'bg-[#0F6E56]' : 'bg-gray-300 dark:bg-gray-600'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${form.notifyParent ? 'right-0.5' : 'right-5'}`} />
                  </button>
                  <span className="text-xs text-gray-500 dark:text-gray-400">إرسال إشعار لولي الأمر</span>
                </div>
                <button onClick={handleSave} className="px-5 py-2 bg-[#0F6E56] hover:bg-[#085041] text-white text-sm rounded-lg transition-colors">
                  حفظ الجلسة
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm px-5 py-2.5 rounded-full shadow-lg z-50">
          ✓ {toast}
        </div>
      )}
    </div>
  )
}
