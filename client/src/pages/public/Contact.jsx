import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Contact() {
  const [academyName, setAcademyName] = useState('دار تحفيظ القرآن الكريم');

  useEffect(() => {
    api.get('/public/stats').catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-navy-900 py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-gold text-5xl mb-4">☪</div>
          <h1 className="text-3xl font-extrabold text-white">تواصل معنا</h1>
          <p className="text-gray-400 mt-3">يسعدنا التواصل معك لمزيد من المعلومات أو للانضمام إلى الدار</p>
        </div>

        <div className="bg-navy-800 border border-gold/20 rounded-2xl p-8 space-y-6">
          <div className="flex items-center gap-4 p-4 bg-navy-900 rounded-xl border border-gold/10">
            <span className="text-3xl">🕌</span>
            <div>
              <div className="text-gold text-sm font-medium mb-1">اسم المؤسسة</div>
              <div className="text-white font-semibold">{academyName}</div>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-navy-900 rounded-xl border border-gold/10">
            <span className="text-3xl">📞</span>
            <div>
              <div className="text-gold text-sm font-medium mb-1">رقم التواصل</div>
              <div className="text-white font-semibold" dir="ltr">+20 100 000 0000</div>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-navy-900 rounded-xl border border-gold/10">
            <span className="text-3xl">📍</span>
            <div>
              <div className="text-gold text-sm font-medium mb-1">الموقع</div>
              <div className="text-white font-semibold">المسجد الكبير — الدور الثاني</div>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 bg-navy-900 rounded-xl border border-gold/10">
            <span className="text-3xl">🕐</span>
            <div>
              <div className="text-gold text-sm font-medium mb-1">أوقات الدراسة</div>
              <div className="text-white font-semibold">السبت — الخميس / بعد صلاة المغرب</div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-gray-500 text-sm">
          ﴿ وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍ ﴾
        </div>
      </div>
    </div>
  );
}
