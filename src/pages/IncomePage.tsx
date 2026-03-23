import { IconIncome, IconChart } from '../components/Icons';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';

export default function IncomePage() {
  const [incomes,   setIncomes]   = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], amount: '', description: '' });

  useEffect(() => { fetchIncomes(); }, []);

  const fetchIncomes = async () => {
    setLoading(true);
    try { const { data } = await api.get('/owner/incomes'); setIncomes(data); }
    catch { toast.error('خطأ في التحميل'); }
    setLoading(false);
  };

  const save = async () => {
    if (!form.amount || !form.date) { toast.error('يرجى ملء الحقول المطلوبة'); return; }
    setSaving(true);
    try {
      await api.post('/owner/incomes', form);
      toast.success('تم إضافة الدخل');
      setShowModal(false);
      setForm({ date: new Date().toISOString().split('T')[0], amount: '', description: '' });
      fetchIncomes();
    } catch (err: any) { toast.error(err.response?.data?.message || 'خطأ'); }
    setSaving(false);
  };

  const fmt   = (n: number) => new Intl.NumberFormat('ar-SY').format(n) + ' ل.س';
  const total = incomes.reduce((s, i) => s + parseFloat(i.amount), 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">الدخل اليومي</h1>
          <div style={{ fontSize: 13, color: 'var(--tx2)', marginTop: 3 }}>{incomes.length} سجل</div>
        </div>
        <button className="btn btn-green" onClick={() => setShowModal(true)}>+ إضافة دخل</button>
      </div>

      {/* Total card */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', color: 'white', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 40 }}>💰</div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 900, fontSize: 28, color: '#f59e0b' }}>{fmt(total)}</div>
            <div style={{ opacity: .65, fontSize: 13 }}>إجمالي الدخل المسجل</div>
          </div>
        </div>
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div> : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>الوصف</th><th>المبلغ</th><th>التاريخ</th></tr></thead>
              <tbody>
                {incomes.length === 0 ? (
                  <tr><td colSpan={3} style={{ textAlign: 'center', padding: 40, color: 'var(--tx3)' }}>لا توجد سجلات</td></tr>
                ) : incomes.map(income => (
                  <tr key={income.id}>
                    <td style={{ color: 'var(--tx2)' }}>{income.description || '—'}</td>
                    <td style={{ fontWeight: 700, color: '#f59e0b', fontSize: 16 }}>{fmt(income.amount)}</td>
                    <td style={{ fontWeight: 600 }}>{new Date(income.date).toLocaleDateString('ar-SY', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              <div className="modal-title">إضافة دخل يومي</div>
            </div>
            <div className="input-wrap">
              <label className="input-label">التاريخ *</label>
              <input className="input-field" type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
            </div>
            <div className="input-wrap">
              <label className="input-label">المبلغ (ل.س) *</label>
              <input className="input-field" type="number" placeholder="50000" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
            </div>
            <div className="input-wrap">
              <label className="input-label">الوصف</label>
              <input className="input-field" placeholder="مدفوعات من الصيادلة..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-green" style={{ flex: 1, padding: 12 }} onClick={save} disabled={saving}>{saving ? '...' : 'إضافة'}</button>
              <button className="btn btn-outline" style={{ flex: 1, padding: 12 }} onClick={() => setShowModal(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}