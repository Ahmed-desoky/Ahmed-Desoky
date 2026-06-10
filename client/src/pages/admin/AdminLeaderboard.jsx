import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import GradeBadge from '../../components/GradeBadge';

const MEDAL = { 1: '🥇', 2: '🥈', 3: '🥉' };

function Stars({ score }) {
  const stars = Math.round(score);
  return <span className="text-gold">{'★'.repeat(stars)}{'☆'.repeat(4 - stars)}</span>;
}

export default function AdminLeaderboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/public/leaderboard').then(r => { setData(r.data); setLoading(false); });
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gold text-xl">جاري التحميل...</div>
    </div>
  );

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">🏆 ترتيب الطلاب</h1>
      <p className="text-gray-400 text-sm mb-6">مرتب حسب متوسط درجات آخر ٥ جلسات</p>

      <div className="bg-navy-800 border border-gold/20 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gold/20">
              <th className="py-3 px-4 text-right text-gold text-sm font-semibold">الترتيب</th>
              <th className="py-3 px-4 text-right text-gold text-sm font-semibold">الاسم</th>
              <th className="py-3 px-4 text-right text-gold text-sm font-semibold hidden sm:table-cell">المجموعة</th>
              <th className="py-3 px-4 text-right text-gold text-sm font-semibold">المتوسط</th>
              <th className="py-3 px-4 text-right text-gold text-sm font-semibold hidden sm:table-cell">آخر جلسة</th>
            </tr>
          </thead>
          <tbody>
            {data.map((s, i) => (
              <tr
                key={s.id}
                onClick={() => navigate(`/admin/students/${s.id}`)}
                className={`border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors ${i < 3 ? 'bg-gold/5' : ''}`}
              >
                <td className="py-3 px-4 text-lg">{MEDAL[s.rank] || s.rank}</td>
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
  );
}
