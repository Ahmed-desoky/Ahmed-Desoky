import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Settings() {
  const [form, setForm] = useState({ academy_name: '', subscription_fee: '', new_password: '', confirm_password: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/settings').then(r => {
      setForm(f => ({ ...f, academy_name: r.data.academy_name || '', subscription_fee: r.data.subscription_fee || '200' }));
    });
  }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (form.new_password && form.new_password !== form.confirm_password) {
      return setError('كلمتا المرور غير متطابقتان');
    }
    setLoading(true);
    try {
      const payload = { academy_name: form.academy_name, subscription_fee: form.subscription_fee };
      if (form.new_password) payload.new_password = form.new_password;
      await api.put('/settings', payload);
      setSuccess('تم حفظ الإعدادات بنجاح');
      setForm(f => ({ ...f, new_password: '', confirm_password: '' }));
    } catch (err) {
      setError(err.response?.data?.error || 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  const INPUT = "w-full bg-navy-900 border border-gold/20 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-gold/60 transition-colors placeholder:text-gray-600";
  const LABEL = "block text-gold text-sm font-medium mb-2";

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-8">⚙️ الإعدادات</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-navy-800 border border-gold/20 rounded-2xl p-6 space-y-5">
          <h2 className="text-gold font-semibold border-b border-gold/20 pb-3">إعدادات الأكاديمية</h2>
          <div>
            <label className={LABEL}>اسم الأكاديمية</label>
            <input value={form.academy_name} onChange={set('academy_name')} className={INPUT} placeholder="دار تحفيظ القرآن الكريم" />
          </div>
          <div>
            <label className={LABEL}>رسوم الاشتراك الشهري (ج.م)</label>
            <input type="number" value={form.subscription_fee} onChange={set('subscription_fee')} className={INPUT} placeholder="200" min="0" />
          </div>
        </div>

        <div className="bg-navy-800 border border-gold/20 rounded-2xl p-6 space-y-5">
          <h2 className="text-gold font-semibold border-b border-gold/20 pb-3">تغيير كلمة المرور</h2>
          <div>
            <label className={LABEL}>كلمة المرور الجديدة</label>
            <input type="password" value={form.new_password} onChange={set('new_password')} className={INPUT} placeholder="اتركه فارغاً إن لم تريد التغيير" />
          </div>
          <div>
            <label className={LABEL}>تأكيد كلمة المرور</label>
            <input type="password" value={form.confirm_password} onChange={set('confirm_password')} className={INPUT} placeholder="أعد كتابة كلمة المرور" />
          </div>
        </div>

        {error && (
          <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">{error}</div>
        )}
        {success && (
          <div className="text-green-400 text-sm bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3">✓ {success}</div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gold hover:bg-gold-light disabled:opacity-50 text-navy-900 font-bold py-3 rounded-xl transition-colors"
        >
          {loading ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
        </button>
      </form>
    </div>
  );
}
