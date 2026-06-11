"use client"
import { useState } from "react"
import { Bell, BookOpen, Award, AlertTriangle, Settings, CalendarCheck, CheckCheck } from "lucide-react"
import { mockStudents } from "@/lib/mock-data"

interface Notification {
  id: string
  type: 'attendance' | 'memorization' | 'achievement' | 'alert' | 'system'
  titleAr: string
  messageAr: string
  read: boolean
  createdAt: string
  studentId?: string
}

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'achievement', titleAr: 'إنجاز جديد', messageAr: 'محمد أحمد الأنصاري أتم حفظ الجزء العاشر', read: false, createdAt: new Date().toISOString(), studentId: 'student-1' },
  { id: 'n2', type: 'attendance', titleAr: 'غياب مسجل', messageAr: 'عبدالله محمد الحربي غائب اليوم', read: false, createdAt: new Date().toISOString(), studentId: 'student-2' },
  { id: 'n3', type: 'memorization', titleAr: 'جلسة حفظ', messageAr: 'تم تسجيل جلسة حفظ لـ عمر خالد العتيبي بدرجة ٩٢%', read: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: 'n4', type: 'achievement', titleAr: 'ختم القرآن', messageAr: 'يوسف إبراهيم القرشي أتم حفظ القرآن الكريم كاملاً! مبارك', read: false, createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: 'n5', type: 'system', titleAr: 'تحديث النظام', messageAr: 'تم تحديث منصة حلقة إلى الإصدار الجديد بنجاح', read: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 'n6', type: 'alert', titleAr: 'تنبيه حضور', messageAr: '٥ طلاب لم يُسجَّل حضورهم اليوم في حلقة الفجر', read: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 'n7', type: 'attendance', titleAr: 'نسبة حضور منخفضة', messageAr: 'نسبة حضور حلقة التجويد انخفضت إلى ٦٥% هذا الأسبوع', read: true, createdAt: new Date(Date.now() - 172800000).toISOString() },
  { id: 'n8', type: 'memorization', titleAr: 'تقدم ممتاز', messageAr: 'علي حسن المطيري أنهى مراجعة الجزء الخامس بتقييم ممتاز', read: true, createdAt: new Date(Date.now() - 172800000).toISOString() },
  { id: 'n9', type: 'system', titleAr: 'تذكير الاشتراك', messageAr: 'اشتراكك Pro ينتهي خلال ٣٠ يوماً. جدد الآن للاستمرار', read: true, createdAt: new Date(Date.now() - 432000000).toISOString() },
  { id: 'n10', type: 'achievement', titleAr: 'أفضل طالب', messageAr: 'إبراهيم عبدالعزيز الشمري حصل على لقب أفضل طالب لشهر يونيو', read: true, createdAt: new Date(Date.now() - 432000000).toISOString() },
]

const TYPE_ICONS = {
  attendance: CalendarCheck, memorization: BookOpen, achievement: Award,
  alert: AlertTriangle, system: Settings,
}
const TYPE_COLORS = {
  attendance: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20',
  memorization: 'text-[#0F6E56] bg-[#E1F5EE] dark:bg-[#0F6E56]/20',
  achievement: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20',
  alert: 'text-red-500 bg-red-50 dark:bg-red-900/20',
  system: 'text-gray-500 bg-gray-100 dark:bg-gray-800',
}

function formatTime(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const diff = now.getTime() - d.getTime()
  if (diff < 3600000) return `منذ ${Math.floor(diff / 60000)} دقيقة`
  if (diff < 86400000) return `منذ ${Math.floor(diff / 3600000)} ساعة`
  if (diff < 172800000) return 'أمس'
  return d.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })
}

function getGroup(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  if (diff < 86400000) return 'اليوم'
  if (diff < 172800000) return 'أمس'
  if (diff < 604800000) return 'هذا الأسبوع'
  return 'أقدم'
}

type NotifType = 'all' | 'attendance' | 'memorization' | 'achievement' | 'alert' | 'system'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS)
  const [filter, setFilter] = useState<NotifType>('all')

  const filtered = notifications.filter(n => filter === 'all' || n.type === filter)
  const unread = notifications.filter(n => !n.read).length

  function markAllRead() {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  function markRead(id: string) {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }

  // Group notifications
  const groups: Record<string, Notification[]> = {}
  filtered.forEach(n => {
    const g = getGroup(n.createdAt)
    if (!groups[g]) groups[g] = []
    groups[g].push(n)
  })

  const filters: { key: NotifType; label: string }[] = [
    { key: 'all', label: 'الكل' },
    { key: 'attendance', label: 'الحضور' },
    { key: 'memorization', label: 'الحفظ' },
    { key: 'achievement', label: 'الإنجازات' },
    { key: 'alert', label: 'التنبيهات' },
    { key: 'system', label: 'النظام' },
  ]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-medium text-gray-900 dark:text-white">الإشعارات</h2>
          {unread > 0 && <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{unread} إشعار غير مقروء</p>}
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300">
            <CheckCheck className="w-3.5 h-3.5" strokeWidth={1.5} /> تعليم الكل كمقروء
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-gray-100 dark:border-gray-800">
        {filters.map(({ key, label }) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`px-4 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors ${filter === key ? 'border-[#0F6E56] text-[#0F6E56]' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Notification Groups */}
      <div className="space-y-6">
        {Object.entries(groups).map(([group, items]) => (
          <div key={group}>
            <h3 className="text-xs font-medium text-gray-400 dark:text-gray-500 mb-3">{group}</h3>
            <div className="space-y-1">
              {items.map(n => {
                const Icon = TYPE_ICONS[n.type]
                const colorCls = TYPE_COLORS[n.type]
                return (
                  <div key={n.id} onClick={() => markRead(n.id)}
                    className={`flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-colors ${n.read ? 'bg-transparent hover:bg-gray-50 dark:hover:bg-gray-800/30' : 'bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 hover:border-[#0F6E56]/20'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${colorCls}`}>
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <span className={`text-sm font-medium ${n.read ? 'text-gray-600 dark:text-gray-400' : 'text-gray-900 dark:text-white'}`}>{n.titleAr}</span>
                        <span className="text-[10px] text-gray-400 shrink-0 mt-0.5">{formatTime(n.createdAt)}</span>
                      </div>
                      <p className={`text-xs mt-0.5 ${n.read ? 'text-gray-400' : 'text-gray-600 dark:text-gray-300'}`}>{n.messageAr}</p>
                    </div>
                    {!n.read && <div className="w-2 h-2 rounded-full bg-[#0F6E56] mt-1.5 shrink-0" />}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <Bell className="w-10 h-10 text-gray-200 dark:text-gray-700 mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-sm text-gray-400">لا توجد إشعارات</p>
          </div>
        )}
      </div>
    </div>
  )
}
