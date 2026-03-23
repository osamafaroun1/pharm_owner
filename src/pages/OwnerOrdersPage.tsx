import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { IconOrders, IconSearch, IconX, IconCheck, IconTruck, IconFilter } from '../components/Icons';

const STATUS = [
  { value: '',           label: 'كل الطلبات' },
  { value: 'pending',    label: 'بانتظار التأكيد' },
  { value: 'confirmed',  label: 'تم التأكيد' },
  { value: 'delivering', label: 'جاري التوصيل' },
  { value: 'delivered',  label: 'تم التسليم' },
  { value: 'cancelled',  label: 'ملغي' },
];

const statusMap: any = {
  pending:    { label: 'بانتظار التأكيد', color: '#fef3c7', textColor: '#92400e' },
  confirmed:  { label: 'تم التأكيد',      color: '#dbeafe', textColor: '#1e40af' },
  delivering: { label: 'جاري التوصيل',    color: '#ede9fe', textColor: '#5b21b6' },
  delivered:  { label: 'تم التسليم',      color: '#dcfce7', textColor: '#15803d' },
  cancelled:  { label: 'ملغي',            color: '#fee2e2', textColor: '#b91c1c' },
};

const nextStatus: any = {
  pending:    { label: 'تأكيد الطلب',    next: 'confirmed',  Icon: IconCheck },
  confirmed:  { label: 'بدء التوصيل',    next: 'delivering', Icon: IconTruck },
  delivering: { label: 'تأكيد التسليم',  next: 'delivered',  Icon: IconCheck },
};

export default function OrdersPage() {
  const [orders,   setOrders]   = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('');
  const [search,   setSearch]   = useState('');
  const [searchIn, setSearchIn] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => { fetchOrders(); }, [filter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filter) params.status = filter;
      const { data } = await api.get('/orders', { params });
      setOrders(data);
    } catch { toast.error('خطأ في التحميل'); }
    setLoading(false);
  };

  const updateStatus = async (id: number, status: string) => {
    setUpdating(true);
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success('تم تحديث الحالة');
      fetchOrders();
      setSelected((prev: any) => prev ? { ...prev, status } : null);
    } catch { toast.error('خطأ'); }
    setUpdating(false);
  };

  const fmt     = (n: number) => new Intl.NumberFormat('ar-SY').format(n) + ' ل.س';
  const fmtDate = (d: string) => new Date(d).toLocaleDateString('ar-SY', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const filtered = orders.filter(o => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      o.orderNumber?.toLowerCase().includes(q) ||
      o.pharmacist?.firstName?.toLowerCase().includes(q) ||
      o.pharmacist?.lastName?.toLowerCase().includes(q) ||
      o.pharmacist?.pharmacyName?.toLowerCase().includes(q) ||
      o.pharmacist?.phone?.includes(q)
    );
  });

  const counts: any = {};
  orders.forEach(o => { counts[o.status] = (counts[o.status] || 0) + 1; });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">الطلبيات</h1>
          <div style={{ fontSize: 13, color: 'var(--tx2)', marginTop: 3 }}>{filtered.length} طلب</div>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {STATUS.filter(s => s.value).map(s => (
          <div key={s.value} style={{ background: statusMap[s.value]?.color, borderRadius: 'var(--r2)', padding: '8px 14px', fontSize: 13 }}>
            <span style={{ fontWeight: 800, color: statusMap[s.value]?.textColor }}>{counts[s.value] || 0}</span>
            <span style={{ color: statusMap[s.value]?.textColor, marginRight: 4, fontSize: 12 }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '12px 16px', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'end' }}>
          <div style={{ flex: 2, minWidth: 180 }}>
            <label className="input-label">بحث</label>
            <div style={{ position: 'relative' }}>
              <input className="input-field" placeholder="اسم الصيدلاني، رقم الطلب، رقم الهاتف..."
                value={searchIn} onChange={e => setSearchIn(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && setSearch(searchIn)}
                style={{ paddingLeft: 36 }} />
              <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--tx3)' }}><IconSearch size={14} /></span>
            </div>
          </div>
          <div style={{ flex: 1, minWidth: 160 }}>
            <label className="input-label">الحالة</label>
            <select className="input-field" value={filter} onChange={e => setFilter(e.target.value)}>
              {STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-green" onClick={() => setSearch(searchIn)} style={{ height: 42, padding: '0 14px' }}><IconSearch size={14} /></button>
            {(search || filter) && (
              <button className="btn btn-outline" onClick={() => { setSearch(''); setSearchIn(''); setFilter(''); }} style={{ height: 42, padding: '0 10px' }}><IconX size={14} /></button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? <div className="loading"><div className="spinner" /></div> :
       filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" style={{ color: 'var(--tx3)' }}><IconOrders size={44} /></div>
          <div className="empty-text">لا توجد طلبات</div>
        </div>
       ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>رقم الطلب</th>
                <th>الصيدلاني</th>
                <th>المستودع</th>
                <th>المبلغ</th>
                <th>التاريخ</th>
                <th>الحالة</th>
                <th>إجراء</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => {
                const sm = statusMap[o.status] || {};
                const ns = nextStatus[o.status];
                return (
                  <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(o)}>
                    <td>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>
                        {o.orderNumber}
                        {o.offerNote && <span style={{ marginRight: 6, background: '#dcfce7', color: '#15803d', borderRadius: 20, padding: '1px 6px', fontSize: 10, fontWeight: 700 }}>🎁</span>}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{o.pharmacist?.firstName} {o.pharmacist?.lastName}</div>
                      <div style={{ fontSize: 12, color: 'var(--tx2)' }}>{o.pharmacist?.pharmacyName}</div>
                      <div style={{ fontSize: 11, color: 'var(--tx3)' }}>{o.pharmacist?.phone}</div>
                    </td>
                    <td style={{ fontSize: 13 }}>{o.warehouse?.name || '—'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--p)', fontSize: 14 }}>{fmt(o.totalAmount)}</td>
                    <td style={{ fontSize: 12, color: 'var(--tx2)' }}>{fmtDate(o.createdAt)}</td>
                    <td>
                      <span style={{ background: sm.color, color: sm.textColor, borderRadius: 20, padding: '3px 10px', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {sm.label}
                      </span>
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      {ns ? (
                        <button className="btn btn-green btn-sm"
                          onClick={() => updateStatus(o.id, ns.next)} disabled={updating}
                          style={{ display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
                          <ns.Icon size={12} /> {ns.label}
                        </button>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--tx3)' }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Details Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
              <div style={{ textAlign: 'right' }}>
                <div className="modal-title">تفاصيل الطلب</div>
                <div style={{ fontSize: 12, color: 'var(--tx2)' }}>{selected.orderNumber}</div>
              </div>
            </div>

            {/* Pharmacist info */}
            <div style={{ background: 'var(--s2)', borderRadius: 'var(--r2)', padding: '12px 14px', marginBottom: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>معلومات الصيدلاني</div>
              <div style={{ fontSize: 13, color: 'var(--tx2)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                <span>الاسم: <strong>{selected.pharmacist?.firstName} {selected.pharmacist?.lastName}</strong></span>
                <span>الهاتف: <strong>{selected.pharmacist?.phone}</strong></span>
                <span>الصيدلية: <strong>{selected.pharmacist?.pharmacyName}</strong></span>
                <span>المستودع: <strong>{selected.warehouse?.name}</strong></span>
              </div>
            </div>

            {/* Items */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>المنتجات ({selected.items?.length})</div>
              {selected.items?.map((item: any) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--bdr2)', fontSize: 14 }}>
                  <span style={{ color: 'var(--p)', fontWeight: 600 }}>{fmt(item.price * item.quantity)}</span>
                  <div style={{ textAlign: 'right' }}>
                    <span>{item.productName}</span>
                    <span style={{ color: 'var(--tx3)', marginRight: 4 }}>× {item.quantity}</span>
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontWeight: 800, fontSize: 16 }}>
                <span style={{ color: 'var(--p)' }}>{fmt(selected.totalAmount)}</span>
                <span>المجموع</span>
              </div>
            </div>

            {selected.notes && (
              <div style={{ background: 'var(--s2)', borderRadius: 'var(--r1)', padding: 12, fontSize: 13, color: 'var(--tx2)', marginBottom: 12 }}>
                ملاحظات: {selected.notes}
              </div>
            )}

            {selected.offerNote && (
              <div style={{ background: 'linear-gradient(135deg,#14532d,#166534)', borderRadius: 'var(--r2)', padding: '12px 16px', marginBottom: 16 }}>
                <div style={{ color: '#86efac', fontWeight: 800, fontSize: 13, marginBottom: 4 }}>عروض مستحقة</div>
                <div style={{ color: 'white', fontSize: 13, whiteSpace: 'pre-line' }}>{selected.offerNote}</div>
              </div>
            )}

            {nextStatus[selected.status] && (
              <button disabled={updating}
                onClick={() => updateStatus(selected.id, nextStatus[selected.status].next)}
                style={{ width: '100%', padding: 13, background: 'var(--p)', color: 'white', borderRadius: 'var(--r2)', fontFamily: 'Cairo', fontWeight: 700, fontSize: 14, cursor: 'pointer', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                {updating ? 'جاري التحديث...' : nextStatus[selected.status].label}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}