import { IconAnnounce, IconEdit, IconTrash, IconPlus, IconUpload } from '../components/Icons';
import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';

const BG_COLORS = [
  { label: 'أسود', value: '#0f172a' },
  { label: 'أزرق داكن', value: '#1e3a5f' },
  { label: 'أخضر داكن', value: '#14532d' },
  { label: 'بنفسجي', value: '#2e1065' },
  { label: 'بني احمر', value: '#431407' },
  { label: 'رمادي', value: '#1f2937' },
];

const BADGE_COLORS = [
  { label: 'ذهبي', value: '#f59e0b' },
  { label: 'أخضر', value: '#22c55e' },
  { label: 'أزرق', value: '#3b82f6' },
  { label: 'أحمر', value: '#ef4444' },
  { label: 'بنفسجي', value: '#8b5cf6' },
];

const emptyForm = { title: '', subtitle: '', description: '', bgColor: '#0f172a', badgeText: '', badgeColor: '#f59e0b', isActive: true, sortOrder: 0, image: '', imageName: '', minOrderAmount: '' };

export default function AnnouncementsPage() {
  const [items,     setItems]     = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing,   setEditing]   = useState<any>(null);
  const [saving,    setSaving]    = useState(false);
  const [form,      setForm]      = useState(emptyForm);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    setLoading(true);
    try { const { data } = await api.get('/announcements'); setItems(data); }
    catch { toast.error('خطأ في التحميل'); }
    setLoading(false);
  };

  const handleImg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { toast.error('حجم الصورة يجب أن لا يتجاوز 3 ميغابايت'); return; }
    const reader = new FileReader();
    reader.onload = () => setForm(p => ({ ...p, image: reader.result as string, imageName: file.name }));
    reader.readAsDataURL(file);
  };

  const openModal = (item?: any) => {
    setEditing(item || null);
    setForm(item ? { title: item.title, subtitle: item.subtitle||'', description: item.description||'', bgColor: item.bgColor, badgeText: item.badgeText||'', badgeColor: item.badgeColor||'#f59e0b', isActive: item.isActive, sortOrder: item.sortOrder, image: item.image||'', imageName: item.image ? 'الصورة الحالية' : '', minOrderAmount: item.minOrderAmount||'' }
                  : emptyForm);
    setShowModal(true);
  };

  const save = async () => {
    if (!form.title) { toast.error('العنوان مطلوب'); return; }
    setSaving(true);
    try {
      const { imageName, ...payload } = form;
      if (editing) await api.put(`/announcements/${editing.id}`, payload);
      else         await api.post('/announcements', payload);
      toast.success(editing ? 'تم التحديث' : 'تم الإضافة');
      setShowModal(false); fetchItems();
    } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
    setSaving(false);
  };

  const del = async (id: number) => {
    if (!confirm('حذف الإعلان؟')) return;
    try { await api.delete(`/announcements/${id}`); toast.success('تم الحذف'); fetchItems(); }
    catch { toast.error('خطأ'); }
  };

  const toggle = async (item: any) => {
    try { await api.put(`/announcements/${item.id}`, { ...item, isActive: !item.isActive }); fetchItems(); }
    catch { toast.error('خطأ'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">إدارة الإعلانات</h1>
          <div style={{ fontSize: 13, color: 'var(--tx2)', marginTop: 3 }}>{items.length} إعلان — تظهر في الصفحة الرئيسية للصيدلاني</div>
        </div>
        <button className="btn btn-green" onClick={() => openModal()}>+ إضافة إعلان</button>
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div> : (
        <div style={{ display: 'grid', gap: 16 }}>
          {items.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📢</div><div className="empty-text">لا توجد إعلانات</div></div>
          ) : items.map(item => (
            <div key={item.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {/* Preview strip */}
              <div style={{ background: item.bgColor, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                {item.image && <img src={item.image} alt="" style={{ width: 60, height: 60, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />}
                <div style={{ flex: 1, minWidth: 0 }}>
                  {item.badgeText && <span style={{ background: item.badgeColor, color: 'white', borderRadius: 999, padding: '2px 10px', fontSize: 11, fontWeight: 700, display: 'inline-block', marginBottom: 6 }}>{item.badgeText}</span>}
                  <div style={{ color: 'white', fontWeight: 800, fontSize: 15 }}>{item.title}</div>
                  {item.subtitle && <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 }}>{item.subtitle}</div>}
                </div>
                <span style={{ background: item.isActive ? '#dcfce7' : '#fee2e2', color: item.isActive ? '#15803d' : '#b91c1c', borderRadius: 999, padding: '4px 12px', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                  {item.isActive ? '● نشط' : '○ مخفي'}
                </span>
              </div>

              {/* Actions */}
              <div style={{ padding: '10px 16px', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button className="btn btn-danger btn-sm" onClick={() => del(item.id)}>حذف</button>
                <button className="btn btn-outline btn-sm" onClick={() => toggle(item)}>{item.isActive ? 'إخفاء' : 'إظهار'}</button>
                <button className="btn btn-green btn-sm"   onClick={() => openModal(item)}>تعديل</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              <div className="modal-title">{editing ? 'تعديل إعلان' : 'إضافة إعلان جديد'}</div>
            </div>

            {/* Preview */}
            <div style={{ background: form.bgColor, borderRadius: 'var(--r2)', padding: '14px 16px', marginBottom: 20 }}>
              {form.badgeText && <span style={{ background: form.badgeColor, color: 'white', borderRadius: 999, padding: '2px 10px', fontSize: 11, fontWeight: 700, display: 'inline-block', marginBottom: 8 }}>{form.badgeText}</span>}
              <div style={{ color: 'white', fontWeight: 800, fontSize: 16 }}>{form.title || 'العنوان'}</div>
              {form.subtitle && <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 }}>{form.subtitle}</div>}
            </div>

            <div className="input-wrap">
              <label className="input-label">العنوان *</label>
              <input className="input-field" placeholder="عرض فاتورة 200,000 ل.س" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
            </div>
            <div className="input-wrap">
              <label className="input-label">العنوان الفرعي</label>
              <input className="input-field" placeholder="احصل على هدية مجانية" value={form.subtitle} onChange={e => setForm({...form, subtitle: e.target.value})} />
            </div>
            <div className="input-wrap">
              <label className="input-label">التفاصيل</label>
              <textarea className="input-field" rows={3} placeholder="اكتب تفاصيل العرض..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{ resize: 'vertical' }} />
            </div>

            <div className="input-row" style={{ marginBottom: 14 }}>
              <div>
                <label className="input-label">نص الشارة</label>
                <input className="input-field" placeholder="🎁 عرض خاص" value={form.badgeText} onChange={e => setForm({...form, badgeText: e.target.value})} />
              </div>
              <div>
                <label className="input-label">لون الشارة</label>
                <select className="input-field" value={form.badgeColor} onChange={e => setForm({...form, badgeColor: e.target.value})}>
                  {BADGE_COLORS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
            </div>

            <div className="input-row" style={{ marginBottom: 14 }}>
              <div>
                <label className="input-label">لون الخلفية</label>
                <select className="input-field" value={form.bgColor} onChange={e => setForm({...form, bgColor: e.target.value})}>
                  {BG_COLORS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="input-label">الترتيب</label>
                <input className="input-field" type="number" value={form.sortOrder} onChange={e => setForm({...form, sortOrder: parseInt(e.target.value)||0})} />
              </div>
            </div>

            <div className="input-wrap">
              <label className="input-label">🎁 حد الطلب لتفعيل التنبيه (ل.س)</label>
              <input className="input-field" type="number" placeholder="مثال: 200000 — اتركه فارغاً إذا لم يكن العرض مرتبطاً بمبلغ" value={form.minOrderAmount} onChange={e => setForm({...form, minOrderAmount: e.target.value})} />
              <div style={{ fontSize: 11, color: 'var(--tx3)', marginTop: 4 }}>عند تجاوز هذا المبلغ يصل تنبيه للأدمن تلقائياً مع الطلب</div>
            </div>

            {/* Image upload */}
            <div className="input-wrap">
              <label className="input-label">صورة الإعلان (اختياري)</label>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImg} />
              {!form.image ? (
                <button type="button" onClick={() => fileRef.current?.click()}
                  style={{ width: '100%', padding: 14, border: '2px dashed var(--bdr)', borderRadius: 'var(--r2)', background: 'var(--s2)', cursor: 'pointer', fontSize: 13, color: 'var(--tx2)', fontWeight: 600 }}>
                  📷 اضغط لرفع صورة
                </button>
              ) : (
                <div style={{ border: '2px solid var(--p)', borderRadius: 'var(--r2)', overflow: 'hidden' }}>
                  <img src={form.image} alt="" style={{ width: '100%', maxHeight: 140, objectFit: 'cover', display: 'block' }} />
                  <div style={{ padding: '8px 12px', background: 'var(--pf)', display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => { setForm(p => ({...p, image: '', imageName: ''})); if (fileRef.current) fileRef.current.value=''; }}>حذف</button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}>تغيير</button>
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="btn btn-green" style={{ flex: 1, padding: 12 }} onClick={save} disabled={saving}>{saving ? '...' : 'حفظ'}</button>
              <button className="btn btn-outline" style={{ flex: 1, padding: 12 }} onClick={() => setShowModal(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}