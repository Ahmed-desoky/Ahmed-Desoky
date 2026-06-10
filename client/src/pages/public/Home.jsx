import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import GradeBadge from '../../components/GradeBadge';

const MEDAL = ['🥇', '🥈', '🥉'];

function Stars({ score }) {
  const stars = Math.round(score);
  return (
    <span className="text-gold text-sm">
      {'★'.repeat(stars)}{'☆'.repeat(4 - stars)}
    </span>
  );
}

export default function Home() {
  const [stats, setStats] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    api.get('/public/stats').then(r => setStats(r.data));
    api.get('/public/leaderboard').then(r => setLeaderboard(r.data.slice(0, 3)));
  }, []);

  return (
    <div className="min-h-screen bg-navy-900">
      {/* Hero */}
      <section className="geometric-bg py-24 px-4 text-center relative">
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="text-gold text-6xl mb-4">☪</div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
            دار تحفيظ القرآن الكريم
          </h1>
          <p className="text-gold/80 text-xl mb-8 font-medium">
            نحفظ كلام الله ونُخرّج حفاظاً
          </p>
          <p className="text-gray-400 text-base max-w-xl mx-auto mb-10">
            مؤسسة تعليمية متخصصة في تحفيظ القرآن الكريم وتجويده، نُعنى بتربية جيل يحمل كتاب الله في صدره
          </p>
          <Link
            to="/contact"
            className="inline-block bg-gold hover:bg-gold-light text-navy-900 font-bold px-8 py-3 rounded-xl transition-colors text-lg"
          >
            تواصل معنا للانضمام
          </Link>
        </div>
      </section>

      {/* Stats bar */}
      {stats && (
        <section className="bg-navy-800 border-y border-gold/20 py-8 px-4">
          <div className="max-w-4xl mx-auto grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-3xl font-bold text-gold">{stats.totalStudents}</div>
              <div className="text-gray-400 text-sm mt-1">طالب مسجل</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gold">{stats.totalSessions}</div>
              <div className="text-gray-400 text-sm mt-1">جلسة تسميع</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gold">{stats.excellentCount}</div>
              <div className="text-gray-400 text-sm mt-1">حصل على ممتاز</div>
            </div>
          </div>
        </section>
      )}

      {/* Top 3 leaderboard */}
      <section className="py-16 px-4">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-8">
            <span className="text-gold">🏆</span> أفضل الطلاب
          </h2>
          <div className="space-y-3">
            {leaderboard.map((s, i) => (
              <div
                key={s.id}
                className="bg-navy-800 border border-gold/20 rounded-xl p-4 flex items-center justify-between hover:border-gold/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{MEDAL[i]}</span>
                  <div>
                    <div className="text-white font-semibold">{s.name}</div>
                    <div className="text-gray-400 text-xs">{s.group_name}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Stars score={s.avg} />
                  <GradeBadge grade={s.lastGrade} />
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-6">
            <Link to="/leaderboard" className="text-gold hover:text-gold-light text-sm font-medium transition-colors">
              عرض الترتيب الكامل ←
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-navy-800 border-t border-gold/20 py-16 px-4 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">انضم إلى أسرة الحفاظ</h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          ابدأ رحلتك مع القرآن الكريم في بيئة تعليمية متميزة بإشراف معلمين متخصصين
        </p>
        <Link
          to="/contact"
          className="inline-block border border-gold text-gold hover:bg-gold hover:text-navy-900 font-bold px-8 py-3 rounded-xl transition-all"
        >
          تواصل معنا
        </Link>
      </section>
    </div>
  );
}
