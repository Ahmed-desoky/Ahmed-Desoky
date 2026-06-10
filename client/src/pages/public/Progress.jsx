import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import GradeBadge from '../../components/GradeBadge';

export default function Progress() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('name');

  useEffect(() => {
    api.get('/public/students').then(r => { setStudents(r.data); setLoading(false); });
  }, []);

  const sorted = [...students].sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name, 'ar');
    if (sort === 'sessions') return b.sessions_count - a.sessions_count;
    const order = { excellent: 4, very_good: 3, good: 2, repeat: 1, null: 0 };
    return (order[b.last_grade] || 0) - (order[a.last_grade] || 0);
  });

  if (loading) return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center">
      <div className="text-gold text-xl">جاري التحميل...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-navy-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-white">تقدم الطلاب</h1>
          <p className="text-gray-400 mt-2 text-sm">متابعة مسيرة الطلاب في حفظ القرآن الكريم</p>
        </div>

        <div className="flex gap-2 mb-6 justify-end flex-wrap">
          {[
            { value: 'name', label: 'أبجدياً' },
            { value: 'sessions', label: 'الأكثر جلسات' },
            { value: 'grade', label: 'الأعلى تقييماً' },
          ].map(opt => (
            <button
              key={opt.value}
              onClick={() => setSort(opt.value)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                sort === opt.value
                  ? 'bg-gold text-navy-900'
                  : 'bg-navy-800 text-gray-300 border border-gold/20 hover:border-gold/40'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="bg-navy-800 border border-gold/20 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gold/20">
                <th className="py-3 px-4 text-right text-gold text-sm font-semibold">#</th>
                <th className="py-3 px-4 text-right text-gold text-sm font-semibold">الاسم</th>
                <th className="py-3 px-4 text-right text-gold text-sm font-semibold hidden sm:table-cell">المجموعة</th>
                <th className="py-3 px-4 text-right text-gold text-sm font-semibold">الجلسات</th>
                <th className="py-3 px-4 text-right text-gold text-sm font-semibold">آخر تقييم</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((s, i) => (
                <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 text-gray-400 text-sm">{i + 1}</td>
                  <td className="py-3 px-4 text-white font-medium">{s.name}</td>
                  <td className="py-3 px-4 text-gray-400 text-sm hidden sm:table-cell">{s.group_name}</td>
                  <td className="py-3 px-4 text-gold font-semibold">{s.sessions_count}</td>
                  <td className="py-3 px-4"><GradeBadge grade={s.last_grade} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
