import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import GradeBadge from '../../components/GradeBadge';

const MEDAL = { 1: '🥇', 2: '🥈', 3: '🥉' };

function Stars({ score }) {
  const stars = Math.round(score);
  return (
    <span className="text-gold text-sm">
      {'★'.repeat(stars)}{'☆'.repeat(4 - stars)}
    </span>
  );
}

export default function Leaderboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/public/leaderboard').then(r => { setData(r.data); setLoading(false); });
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center">
      <div className="text-gold text-xl">جاري التحميل...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-navy-900 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <div className="text-gold text-5xl mb-3">🏆</div>
          <h1 className="text-3xl font-extrabold text-white">ترتيب الطلاب</h1>
          <p className="text-gray-400 mt-2 text-sm">مرتب حسب متوسط آخر ٥ جلسات</p>
        </div>

        {/* Top 3 podium */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {data.slice(0, 3).map((s, i) => (
            <div
              key={s.id}
              className={`bg-navy-800 border rounded-xl p-4 text-center transition-all ${
                i === 0 ? 'border-yellow-400/60 scale-105' : i === 1 ? 'border-gray-300/40' : 'border-amber-700/40'
              }`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="text-3xl mb-2">{MEDAL[s.rank]}</div>
              <div className="text-white font-bold text-sm">{s.name}</div>
              <div className="text-gray-400 text-xs mt-1">{s.group_name}</div>
              <Stars score={s.avg} />
            </div>
          ))}
        </div>

        {/* Full list */}
        <div className="bg-navy-800 border border-gold/20 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gold/20">
                <th className="py-3 px-4 text-right text-gold text-sm font-semibold">الترتيب</th>
                <th className="py-3 px-4 text-right text-gold text-sm font-semibold">الاسم</th>
                <th className="py-3 px-4 text-right text-gold text-sm font-semibold hidden sm:table-cell">المجموعة</th>
                <th className="py-3 px-4 text-right text-gold text-sm font-semibold">التقييم</th>
                <th className="py-3 px-4 text-right text-gold text-sm font-semibold hidden sm:table-cell">آخر جلسة</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s, i) => (
                <tr
                  key={s.id}
                  className={`border-b border-white/5 hover:bg-white/5 transition-colors ${
                    i < 3 ? 'bg-gold/5' : ''
                  }`}
                >
                  <td className="py-3 px-4">
                    <span className="text-lg">{MEDAL[s.rank] || s.rank}</span>
                  </td>
                  <td className="py-3 px-4 text-white font-medium">{s.name}</td>
                  <td className="py-3 px-4 text-gray-400 text-sm hidden sm:table-cell">{s.group_name}</td>
                  <td className="py-3 px-4"><Stars score={s.avg} /></td>
                  <td className="py-3 px-4 hidden sm:table-cell"><GradeBadge grade={s.lastGrade} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
