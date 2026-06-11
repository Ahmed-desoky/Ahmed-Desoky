"use client"
import { useState } from "react"
import { FileText, Users, BookMarked, Download } from "lucide-react"
import { mockStudents, mockCircles } from "@/lib/mock-data"

const toAr = (n: number) => Math.round(n).toString().replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d])

function Toast({ msg, onClose }: { msg: string; onClose: () => void }) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm px-5 py-2.5 rounded-full shadow-lg z-50 flex items-center gap-2">
      <span>✓</span> {msg}
    </div>
  )
}

export default function ReportsPage() {
  const [selectedStudent, setSelectedStudent] = useState(mockStudents[0].id)
  const [selectedCircle, setSelectedCircle] = useState(mockCircles[0].id)
  const [toast, setToast] = useState('')

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const student = mockStudents.find(s => s.id === selectedStudent)

  const reportCards = [
    {
      icon: FileText,
      title: 'تقرير طالب',
      desc: 'تقرير شامل للطالب يتضمن بيانات الحفظ والحضور والتقييمات',
      color: 'text-[#0F6E56] bg-[#E1F5EE] dark:bg-[#0F6E56]/20',
      form: (
        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">اختر الطالب</label>
            <select value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none">
              {mockStudents.map(s => <option key={s.id} value={s.id}>{s.nameAr}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={() => showToast(`جاري معاينة تقرير ${student?.nameAr}`)}
              className="flex-1 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              معاينة
            </button>
            <button onClick={() => showToast(`جاري تحميل تقرير ${student?.nameAr}...`)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm rounded-lg bg-[#0F6E56] hover:bg-[#085041] text-white transition-colors">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} /> تحميل PDF
            </button>
          </div>
        </div>
      ),
    },
    {
      icon: Users,
      title: 'تقرير حلقة',
      desc: 'تقرير مفصل لحلقة كاملة يشمل الطلاب والحضور والإحصائيات',
      color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
      form: (
        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">اختر الحلقة</label>
            <select value={selectedCircle} onChange={e => setSelectedCircle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none">
              {mockCircles.map(c => <option key={c.id} value={c.id}>{c.nameAr}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">الفترة الزمنية</label>
            <select className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none">
              <option>هذا الشهر</option><option>الشهر الماضي</option><option>هذا الفصل</option><option>هذا العام</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={() => showToast('جاري معاينة تقرير الحلقة')}
              className="flex-1 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 transition-colors">
              معاينة
            </button>
            <button onClick={() => showToast('جاري تحميل تقرير الحلقة...')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm rounded-lg bg-[#0F6E56] hover:bg-[#085041] text-white transition-colors">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} /> تحميل PDF
            </button>
          </div>
        </div>
      ),
    },
    {
      icon: BookMarked,
      title: 'تقرير الدار',
      desc: 'تقرير شامل لدار التحفيظ يشمل جميع الحلقات والطلاب والإحصائيات',
      color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20',
      form: (
        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">نوع التقرير</label>
            <select className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none">
              <option>ملخص شهري</option><option>تقرير فصلي</option><option>تقرير سنوي</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={() => showToast('جاري معاينة تقرير الدار')}
              className="flex-1 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 transition-colors">
              معاينة
            </button>
            <button onClick={() => showToast('جاري تحميل تقرير الدار...')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 text-sm rounded-lg bg-[#0F6E56] hover:bg-[#085041] text-white transition-colors">
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} /> تحميل PDF
            </button>
          </div>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-medium text-gray-900 dark:text-white">التقارير</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">توليد وتحميل التقارير</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reportCards.map(({ icon: Icon, title, desc, color, form }) => (
          <div key={title} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h3 className="text-sm font-medium text-gray-900 dark:text-white">{title}</h3>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{desc}</p>
            {form}
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">إحصائيات سريعة</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'إجمالي التقارير المُصدَرة', val: toAr(24) },
            { label: 'آخر تقرير', val: 'قبل يومين' },
            { label: 'تقارير هذا الشهر', val: toAr(8) },
            { label: 'طلاب لديهم تقارير', val: toAr(mockStudents.length) },
          ].map(({ label, val }) => (
            <div key={label} className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <div className="text-lg font-medium text-gray-900 dark:text-white">{val}</div>
              <div className="text-[10px] text-gray-400 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {toast && <Toast msg={toast} onClose={() => setToast('')} />}
    </div>
  )
}
