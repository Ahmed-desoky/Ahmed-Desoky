import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

const MONTH_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

function getLast6Months() {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

function getCurrentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function Payments() {
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState({});
  const [fee, setFee] = useState(200);
  const [loading, setLoading] = useState(true);
  const months = getLast6Months();
  const currentMonth = getCurrentMonth();

  const load = async () => {
    const [sRes, fRes] = await Promise.all([
      api.get('/students'),
      api.get('/settings'),
    ]);
    setStudents(sRes.data);
    setFee(Number(fRes.data.subscription_fee) || 200);

    const map = {};
    for (const s of sRes.data) {
      const detail = await api.get(`/students/${s.id}`);
      map[s.id] = {};
      detail.data.payments.forEach(p => { map[s.id][p.month] = p.paid; });
    }
    setPayments(map);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggle = async (studentId, month) => {
    await api.put(`/payments/${studentId}/${month}`);
    setPayments(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], [month]: !prev[studentId]?.[month] },
    }));
  };

  const totalStudents = students.length;
  const paidInCurrentMonth = students.filter(s => payments[s.id]?.[currentMonth]).length;
  const expected = totalStudents * fee;
  const collected = paidInCurrentMonth * fee;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gold text-xl">جاري التحميل...</div>
    </div>
  );

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">💰 المدفوعات</h1>

      {/* Summary bar */}
      <div className="bg-navy-800 border border-gold/20 rounded-xl p-5 mb-6">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-white font-bold text-xl">{expected.toLocaleString()} ج.م</div>
            <div className="text-gray-400 text-xs mt-1">المتوقع هذا الشهر</div>
          </div>
          <div>
            <div className="text-green-400 font-bold text-xl">{collected.toLocaleString()} ج.م</div>
            <div className="text-gray-400 text-xs mt-1">المحصّل</div>
          </div>
          <div>
            <div className="text-red-400 font-bold text-xl">{(expected - collected).toLocaleString()} ج.م</div>
            <div className="text-gray-400 text-xs mt-1">المتبقي</div>
          </div>
        </div>
      </div>

      {/* Grid table */}
      <div className="bg-navy-800 border border-gold/20 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-gold/20">
                <th className="py-3 px-4 text-right text-gold text-sm font-semibold sticky right-0 bg-navy-800 min-w-[140px]">الطالب</th>
                {months.map(m => {
                  const [y, mo] = m.split('-');
                  const isCurrent = m === currentMonth;
                  return (
                    <th key={m} className={`py-3 px-4 text-center text-sm font-semibold whitespace-nowrap ${isCurrent ? 'text-gold bg-gold/10' : 'text-gray-400'}`}>
                      {MONTH_AR[Number(mo) - 1]}
                      {isCurrent && <span className="mr-1 text-xs">(الحالي)</span>}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 sticky right-0 bg-navy-800 group-hover:bg-white/5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gold/20 flex items-center justify-center text-gold text-xs font-bold flex-shrink-0">
                        {s.avatar_letter}
                      </div>
                      <span className="text-white text-sm font-medium truncate">{s.name}</span>
                    </div>
                  </td>
                  {months.map(m => {
                    const paid = payments[s.id]?.[m];
                    const isCurrent = m === currentMonth;
                    return (
                      <td key={m} className={`py-3 px-4 text-center ${isCurrent ? 'bg-gold/5' : ''}`}>
                        <button
                          onClick={() => toggle(s.id, m)}
                          className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center mx-auto transition-all ${
                            paid
                              ? 'bg-green-500/20 border-green-500/50 text-green-400 hover:bg-red-500/20 hover:border-red-500/50 hover:text-red-400'
                              : 'bg-navy-900 border-white/10 text-gray-600 hover:border-gold/40 hover:text-gold'
                          }`}
                        >
                          {paid ? '✓' : '○'}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
