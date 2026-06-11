"use client"
import { Check, X } from "lucide-react"

const PLANS = [
  {
    name: 'مجاني',
    price: null,
    period: null,
    highlight: false,
    features: ['٥٠ طالب', '٣ حلقات', 'تقارير أساسية', 'تسجيل الحضور', 'لوحة التحكم'],
    missing: ['إشعارات واتساب', 'تقارير PDF', 'لوحة الشرف المتقدمة', 'الذكاء الاصطناعي', 'دعم مخصص'],
    cta: 'البدء مجاناً',
  },
  {
    name: 'Pro',
    price: '$49',
    period: 'شهرياً',
    highlight: true,
    badge: 'الأكثر شيوعاً',
    features: ['٥٠٠ طالب', '٢٠ حلقة', 'جميع التقارير + PDF', 'إشعارات واتساب', 'لوحة الشرف المتقدمة', 'تحليلات متقدمة', 'ذكاء اصطناعي محدود', 'دعم أولوية'],
    missing: ['تعدد الفروع', 'API مفتوح', 'ذكاء اصطناعي كامل'],
    cta: 'ابدأ الآن',
  },
  {
    name: 'Enterprise',
    price: null,
    period: null,
    highlight: false,
    customPrice: 'تواصل معنا',
    features: ['طلاب غير محدود', 'حلقات غير محدودة', 'تعدد الفروع', 'API مفتوح', 'علامة تجارية خاصة', 'ذكاء اصطناعي كامل', 'دعم 24/7 مخصص', 'تدريب الفريق'],
    missing: [],
    cta: 'تواصل معنا',
  },
]

const COMPARISON = [
  { feature: 'عدد الطلاب', free: '٥٠', pro: '٥٠٠', enterprise: 'غير محدود' },
  { feature: 'عدد الحلقات', free: '٣', pro: '٢٠', enterprise: 'غير محدود' },
  { feature: 'تسجيل الحضور', free: true, pro: true, enterprise: true },
  { feature: 'تقارير PDF', free: false, pro: true, enterprise: true },
  { feature: 'إشعارات واتساب', free: false, pro: true, enterprise: true },
  { feature: 'لوحة الشرف', free: 'أساسية', pro: 'متقدمة', enterprise: 'متقدمة' },
  { feature: 'الذكاء الاصطناعي', free: false, pro: 'محدود', enterprise: 'كامل' },
  { feature: 'API مفتوح', free: false, pro: false, enterprise: true },
  { feature: 'تعدد الفروع', free: false, pro: false, enterprise: true },
  { feature: 'الدعم الفني', free: 'مجتمع', pro: 'أولوية', enterprise: '24/7 مخصص' },
]

export default function SubscriptionPage() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-lg font-medium text-gray-900 dark:text-white">اختر الباقة المناسبة</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">ابدأ مجاناً وارقَّ عند الحاجة</p>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PLANS.map(plan => (
          <div key={plan.name} className={`relative bg-white dark:bg-gray-900 rounded-2xl p-6 flex flex-col ${plan.highlight ? 'border-2 border-[#0F6E56]' : 'border border-gray-100 dark:border-gray-800'}`}>
            {plan.highlight && plan.badge && (
              <div className="absolute -top-3 right-1/2 translate-x-1/2 bg-[#0F6E56] text-white text-[10px] px-3 py-1 rounded-full">
                {plan.badge}
              </div>
            )}

            <div className="mb-5">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">{plan.name}</h3>
              <div className="mt-3">
                {plan.customPrice ? (
                  <span className="text-xl font-medium text-gray-900 dark:text-white">{plan.customPrice}</span>
                ) : plan.price ? (
                  <div>
                    <span className="text-3xl font-medium text-gray-900 dark:text-white">{plan.price}</span>
                    <span className="text-sm text-gray-400 mr-1">/ {plan.period}</span>
                  </div>
                ) : (
                  <span className="text-2xl font-medium text-[#0F6E56]">مجاناً</span>
                )}
              </div>
            </div>

            <div className="flex-1 space-y-2 mb-5">
              {plan.features.map(f => (
                <div key={f} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Check className="w-4 h-4 text-[#0F6E56] shrink-0" strokeWidth={1.5} />
                  {f}
                </div>
              ))}
              {plan.missing.map(f => (
                <div key={f} className="flex items-center gap-2 text-sm text-gray-400">
                  <X className="w-4 h-4 text-gray-300 shrink-0" strokeWidth={1.5} />
                  {f}
                </div>
              ))}
            </div>

            <button className={`w-full py-2.5 text-sm rounded-xl font-medium transition-colors ${plan.highlight ? 'bg-[#0F6E56] hover:bg-[#085041] text-white' : 'border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
              {plan.cta}
            </button>
          </div>
        ))}
      </div>

      {/* Feature Comparison */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4 text-center">مقارنة تفصيلية</h3>
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400">الميزة</th>
                {['مجاني', 'Pro', 'Enterprise'].map(p => (
                  <th key={p} className={`px-4 py-3 text-center text-xs font-medium ${p === 'Pro' ? 'text-[#0F6E56]' : 'text-gray-500 dark:text-gray-400'}`}>{p}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {COMPARISON.map(row => (
                <tr key={row.feature} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/20">
                  <td className="px-5 py-3 text-sm text-gray-700 dark:text-gray-300">{row.feature}</td>
                  {[row.free, row.pro, row.enterprise].map((val, i) => (
                    <td key={i} className="px-4 py-3 text-center">
                      {typeof val === 'boolean' ? (
                        val ? <Check className="w-4 h-4 text-[#0F6E56] mx-auto" strokeWidth={1.5} /> :
                          <X className="w-4 h-4 text-gray-300 dark:text-gray-600 mx-auto" strokeWidth={1.5} />
                      ) : (
                        <span className="text-xs text-gray-600 dark:text-gray-400">{val}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
