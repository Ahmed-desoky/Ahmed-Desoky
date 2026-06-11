"use client"
import { useState } from "react"
import { Sun, Moon, Monitor, Check, Bell, BellOff } from "lucide-react"
import { useTheme } from "next-themes"
import { useAuthStore } from "@/store/auth.store"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { user } = useAuthStore()
  const [tab, setTab] = useState<'account' | 'notifications' | 'appearance' | 'platform'>('appearance')
  const [notifs, setNotifs] = useState({ attendance: true, memorization: true, achievements: true, system: false })
  const [toast, setToast] = useState('')

  function showToast(msg: string) { setToast(msg); setTimeout(() => setToast(''), 2500) }

  const tabs = [
    { key: 'account', label: 'الحساب' },
    { key: 'notifications', label: 'الإشعارات' },
    { key: 'appearance', label: 'المظهر' },
    { key: 'platform', label: 'المنصة' },
  ] as const

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-medium text-gray-900 dark:text-white">الإعدادات</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">إدارة إعدادات حسابك والمنصة</p>
      </div>

      <div className="flex gap-1 border-b border-gray-100 dark:border-gray-800">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm border-b-2 transition-colors ${tab === t.key ? 'border-[#0F6E56] text-[#0F6E56]' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'account' && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5 space-y-4 max-w-lg">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">بيانات الحساب</h3>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-[#E1F5EE] dark:bg-[#0F6E56]/20 flex items-center justify-center text-2xl font-medium text-[#0F6E56]">
              {user?.nameAr?.[0]}
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900 dark:text-white">{user?.nameAr}</div>
              <div className="text-xs text-gray-400">{user?.email}</div>
            </div>
          </div>
          {[
            { label: 'الاسم الكامل', val: user?.nameAr ?? '' },
            { label: 'البريد الإلكتروني', val: user?.email ?? '' },
          ].map(({ label, val }) => (
            <div key={label}>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</label>
              <input defaultValue={val} className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0F6E56]/30" />
            </div>
          ))}
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">كلمة المرور الجديدة</label>
            <input type="password" placeholder="••••••••" className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0F6E56]/30" />
          </div>
          <button onClick={() => showToast('تم حفظ التغييرات بنجاح')} className="px-5 py-2 bg-[#0F6E56] hover:bg-[#085041] text-white text-sm rounded-lg transition-colors">
            حفظ التغييرات
          </button>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5 space-y-4 max-w-lg">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">إعدادات الإشعارات</h3>
          {[
            { key: 'attendance', label: 'إشعارات الحضور', desc: 'تنبيهات غياب وتأخر الطلاب' },
            { key: 'memorization', label: 'إشعارات الحفظ', desc: 'تحديثات جلسات الحفظ اليومية' },
            { key: 'achievements', label: 'إشعارات الإنجازات', desc: 'إنجازات الطلاب والشارات' },
            { key: 'system', label: 'إشعارات النظام', desc: 'تحديثات المنصة والاشتراك' },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-800 last:border-0">
              <div className="flex items-start gap-2.5">
                {notifs[key as keyof typeof notifs] ? (
                  <Bell className="w-4 h-4 text-[#0F6E56] mt-0.5" strokeWidth={1.5} />
                ) : (
                  <BellOff className="w-4 h-4 text-gray-400 mt-0.5" strokeWidth={1.5} />
                )}
                <div>
                  <div className="text-sm text-gray-700 dark:text-gray-300">{label}</div>
                  <div className="text-[10px] text-gray-400">{desc}</div>
                </div>
              </div>
              <button
                onClick={() => setNotifs(n => ({ ...n, [key]: !n[key as keyof typeof notifs] }))}
                className={`relative w-10 h-5 rounded-full transition-colors ${notifs[key as keyof typeof notifs] ? 'bg-[#0F6E56]' : 'bg-gray-300 dark:bg-gray-600'}`}>
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all shadow ${notifs[key as keyof typeof notifs] ? 'right-0.5' : 'right-5'}`} />
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'appearance' && (
        <div className="max-w-lg space-y-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">وضع العرض</h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'light', label: 'فاتح', icon: Sun, preview: 'bg-white text-gray-900' },
                { key: 'dark', label: 'داكن', icon: Moon, preview: 'bg-gray-900 text-white' },
                { key: 'system', label: 'تلقائي', icon: Monitor, preview: 'bg-gradient-to-br from-white to-gray-900' },
              ].map(({ key, label, icon: Icon, preview }) => (
                <button key={key} onClick={() => setTheme(key)}
                  className={`relative p-4 rounded-xl border-2 transition-all ${theme === key ? 'border-[#0F6E56]' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}>
                  {theme === key && (
                    <div className="absolute top-2 left-2 w-4 h-4 rounded-full bg-[#0F6E56] flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-white" strokeWidth={2} />
                    </div>
                  )}
                  <div className={`w-full h-12 rounded-lg mb-2 border border-gray-200 ${preview}`} />
                  <Icon className="w-4 h-4 mx-auto text-gray-500 dark:text-gray-400 mb-1" strokeWidth={1.5} />
                  <div className="text-xs text-center text-gray-600 dark:text-gray-400">{label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'platform' && (
        <div className="max-w-lg space-y-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">بيانات الدار</h3>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">اسم الدار</label>
              <input defaultValue="دار الإتقان لتحفيظ القرآن الكريم" className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0F6E56]/30" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">البريد الإلكتروني للتواصل</label>
              <input defaultValue="info@daral-itqan.com" className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0F6E56]/30" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">رقم التواصل</label>
              <input defaultValue="0500000000" dir="ltr" className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0F6E56]/30" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-5">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">الاشتراك الحالي</h3>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-[#0F6E56]">Pro</span>
                <p className="text-xs text-gray-400 mt-0.5">ينتهي في ٣١ ديسمبر ٢٠٢٥</p>
              </div>
              <a href="/subscription" className="px-4 py-2 text-xs bg-[#E1F5EE] dark:bg-[#0F6E56]/20 text-[#0F6E56] rounded-lg hover:bg-[#0F6E56]/10 transition-colors">
                ترقية الباقة
              </a>
            </div>
          </div>

          <button onClick={() => showToast('تم حفظ إعدادات الدار')} className="px-5 py-2 bg-[#0F6E56] hover:bg-[#085041] text-white text-sm rounded-lg transition-colors">
            حفظ الإعدادات
          </button>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm px-5 py-2.5 rounded-full shadow-lg z-50">
          ✓ {toast}
        </div>
      )}
    </div>
  )
}
