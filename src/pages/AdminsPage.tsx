import { IconUsers, IconEdit, IconTrash, IconPlus } from '../components/Icons';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';

export default function AdminsPage() {
  const [admins,    setAdmins]    = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing,   setEditing]   = useState<any>(null);
  const [saving,    setSaving]    = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', username: '', password: '' });

  useEffect(() => { fetchAdmins(); }, []);

  const fetchAdmins = async () => {
    setLoading(true);
    try { const { data } = await api.get('/owner/admins'); setAdmins(data); }
    catch { toast.error('خطأ في التحميل'); }
    setLoading(false);
  };

  const openModal = (a?: any) => {
    setEditing(a || null);
    setForm(a ? { firstName: a.firstName, lastName: a.lastName, phone: a.phone, username: a.username||'', password: '' } : { firstName: '', lastName: '', phone: '', username: '', password: '' });
    setShowModal(true);
  };

  const save = async () => {
    if (!form.firstName || !form.username || (!editing && !form.password)) { toast.error('يرجى ملء الحقول المطلوبة'); return; }
    setSaving(true);
    try {
      if (editing) await api.put(`/owner/admins/${editing.id}`, form);
      else         await api.post('/owner/admins', form);
      toast.success(editing ? 'تم التحديث' : 'تم إنشاء الأدمن');
      setShowModal(false); fetchAdmins();
    } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
    setSaving(false);
  };

  const del = async (id: number) => {
    if (!confirm('حذف الأدمن؟')) return;
    try { await api.delete(`/owner/admins/${id}`); toast.success('تم الحذف'); fetchAdmins(); }
    catch { toast.error('خطأ'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">إدارة الأدمن</h1>
          <div style={{ fontSize: 13, color: 'var(--tx2)', marginTop: 3 }}>{admins.length} أدمن</div>
        </div>
        <button className="btn btn-green" onClick={() => openModal()}>+ إضافة أدمن</button>
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div> : (
        <div className="admins-grid">
          {admins.length === 0 ? (
            <div className="empty-state" style={{ gridColumn: '1/-1' }}>
              <div className="empty-icon">👥</div>
              <div className="empty-text">لا يوجد أدمن</div>
            </div>
          ) : admins.map(a => (
            <div key={a.id} className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                <div className="admin-card-av">{a.firstName?.charAt(0)}</div>
                <div style={{ textAlign: 'right', flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{a.firstName} {a.lastName}</div>
                  <div style={{ color: 'var(--tx2)', fontSize: 13 }}>@{a.username}</div>
                  <div style={{ color: 'var(--tx3)', fontSize: 12 }}>📞 {a.phone}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => del(a.id)}>حذف</button>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => openModal(a)}>تعديل</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              <div className="modal-title">{editing ? 'تعديل الأدمن' : 'إضافة أدمن جديد'}</div>
            </div>
            {[['firstName','الاسم الأول *'],['lastName','الاسم الأخير'],['phone','رقم الهاتف'],['username','اسم المستخدم *']].map(([k,l]) => (
              <div key={k} className="input-wrap">
                <label className="input-label">{l}</label>
                <input className="input-field" value={(form as any)[k]} onChange={e => setForm({...form, [k]: e.target.value})} />
              </div>
            ))}
            <div className="input-wrap">
              <label className="input-label">{editing ? 'كلمة مرور جديدة (فارغة للإبقاء)' : 'كلمة المرور *'}</label>
              <input className="input-field" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button className="btn btn-green" style={{ flex: 1, padding: 12 }} onClick={save} disabled={saving}>{saving ? '...' : 'حفظ'}</button>
              <button className="btn btn-outline" style={{ flex: 1, padding: 12 }} onClick={() => setShowModal(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}