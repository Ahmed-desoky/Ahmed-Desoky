import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import GradeBadge from '../../components/GradeBadge';

function Modal({ title, onClose, onSubmit, loading, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-navy-800 border border-gold/20 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gold/20">
          <h3 className="text-white font-bold text-lg">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">✕</button>
        </div>
        <form onSubmit={onSubmit}>
          <div className="p-5 space-y-4">{children}</div>
          <div className="p-5 border-t border-gold/10 flex gap-3 justify-end">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-gray-400 hover:text-white text-sm">إلغاء</button>
            <button type="submit" disabled={loading} className="px-6 py-2 bg-gold hover:bg-gold-light text-navy-900 font-bold rounded-lg text-sm disabled:opacity-50 transition-colors">
              {loading ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const INPUT = "w-full bg-navy-900 border border-gold/20 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/60 transition-colors placeholder:text-gray-600 text-sm";
const LABEL = "block text-gold text-sm font-medium mb-1.5";

const emptyForm = { name: '', age: '', group_name: '', phone: '', join_date: '' };

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('');
  const [groups, setGroups] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [deleteStudent, setDeleteStudent] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const load = async () => {
    const params = {};
    if (search) params.search = search;
    if (groupFilter) params.group = groupFilter;
    const r = await api.get('/students', { params });
    setStudents(r.data);
    const g = [...new Set(r.data.map(s => s.group_name).filter(Boolean))];
    setGroups(g);
  };

  useEffect(() => { load(); }, [search, groupFilter]);

  const openAdd = () => { setForm(emptyForm); setShowAdd(true); };
  const openEdit = (s) => {
    setForm({ name: s.name, age: s.age || '', group_name: s.group_name || '', phone: s.phone || '', join_date: s.join_date || '' });
    setEditStudent(s);
  };

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api.post('/students', form); setShowAdd(false); load(); } finally { setSaving(false); }
  };

  const handleEdit = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api.put(`/students/${editStudent.id}`, form); setEditStudent(null); load(); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    await api.delete(`/students/${deleteStudent.id}`);
    setDeleteStudent(null);
    load();
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-white">إدارة الطلاب</h1>
        <button onClick={openAdd} className="bg-gold hover:bg-gold-light text-navy-900 font-bold px-5 py-2 rounded-xl text-sm transition-colors">
          + إضافة طالب
        </button>
      </div>

      <div className="flex gap-3 mb-5 flex-wrap">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="بحث بالاسم..."
          className="flex-1 min-w-48 bg-navy-800 border border-gold/20 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/40 text-sm placeholder:text-gray-500"
        />
        <select
          value={groupFilter}
          onChange={e => setGroupFilter(e.target.value)}
          className="bg-navy-800 border border-gold/20 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none"
        >
          <option value="">كل المجموعات</option>
          {groups.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      <div className="bg-navy-800 border border-gold/20 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b border-gold/20">
                {['الطالب','المجموعة','الجلسات','آخر تقييم','الرسوم','إجراءات'].map(h => (
                  <th key={h} className="py-3 px-4 text-right text-gold text-sm font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr
                  key={s.id}
                  onClick={() => navigate(`/admin/students/${s.id}`)}
                  className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gold/20 border border-gold/30 flex items-center justify-center text-gold font-bold text-sm flex-shrink-0">
                        {s.avatar_letter}
                      </div>
                      <span className="text-white font-medium text-sm">{s.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-400 text-sm">{s.group_name || '—'}</td>
                  <td className="py-3 px-4 text-gold font-semibold text-sm">{s.sessions_count}</td>
                  <td className="py-3 px-4"><GradeBadge grade={s.last_grade} /></td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${s.current_month_paid ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {s.current_month_paid ? 'مدفوع' : 'غير مدفوع'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                      <button onClick={() => openEdit(s)} className="text-gold text-xs hover:text-gold-light px-2 py-1 rounded border border-gold/30 hover:border-gold/60 transition-colors">تعديل</button>
                      <button onClick={() => setDeleteStudent(s)} className="text-red-400 text-xs hover:text-red-300 px-2 py-1 rounded border border-red-500/30 hover:border-red-500/50 transition-colors">حذف</button>
                    </div>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr><td colSpan={6} className="py-12 text-center text-gray-500">لا يوجد طلاب</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add modal */}
      {showAdd && (
        <Modal title="إضافة طالب جديد" onClose={() => setShowAdd(false)} onSubmit={handleAdd} loading={saving}>
          <StudentForm form={form} setForm={setForm} groups={groups} />
        </Modal>
      )}

      {/* Edit modal */}
      {editStudent && (
        <Modal title="تعديل بيانات الطالب" onClose={() => setEditStudent(null)} onSubmit={handleEdit} loading={saving}>
          <StudentForm form={form} setForm={setForm} groups={groups} />
        </Modal>
      )}

      {/* Delete confirm */}
      {deleteStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-navy-800 border border-red-500/30 rounded-2xl w-full max-w-sm p-6 shadow-2xl text-center">
            <div className="text-4xl mb-3">⚠️</div>
            <h3 className="text-white font-bold text-lg mb-2">تأكيد الحذف</h3>
            <p className="text-gray-400 text-sm mb-6">هل أنت متأكد من حذف الطالب <span className="text-white font-semibold">{deleteStudent.name}</span>؟ سيتم حذف جميع جلساته ومدفوعاته.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setDeleteStudent(null)} className="px-5 py-2 rounded-lg text-gray-400 hover:text-white border border-white/10 text-sm">إلغاء</button>
              <button onClick={handleDelete} className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg text-sm transition-colors">حذف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StudentForm({ form, setForm, groups }) {
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const INPUT = "w-full bg-navy-900 border border-gold/20 text-white rounded-xl px-4 py-2.5 focus:outline-none focus:border-gold/60 transition-colors placeholder:text-gray-600 text-sm";
  const LABEL = "block text-gold text-sm font-medium mb-1.5";
  return (
    <>
      <div><label className={LABEL}>الاسم الكامل *</label><input value={form.name} onChange={set('name')} required placeholder="عبدالرحمن محمد" className={INPUT} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className={LABEL}>العمر</label><input type="number" value={form.age} onChange={set('age')} placeholder="12" className={INPUT} /></div>
        <div>
          <label className={LABEL}>المجموعة</label>
          <input list="groups-list" value={form.group_name} onChange={set('group_name')} placeholder="المجموعة الأولى" className={INPUT} />
          <datalist id="groups-list">{groups.map(g => <option key={g} value={g} />)}</datalist>
        </div>
      </div>
      <div><label className={LABEL}>رقم الهاتف</label><input value={form.phone} onChange={set('phone')} placeholder="05xxxxxxxx" dir="ltr" className={INPUT} /></div>
      <div><label className={LABEL}>تاريخ الانضمام</label><input type="date" value={form.join_date} onChange={set('join_date')} className={INPUT} /></div>
    </>
  );
}
