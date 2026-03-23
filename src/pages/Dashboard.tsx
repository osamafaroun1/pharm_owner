import { IconChart, IconOrders, IconUsers, IconIncome, IconWarehouse } from '../components/Icons';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';

export default function Dashboard() {
  const [stats,   setStats]   = useState<any>(null);
  const [orders,  setOrders]  = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [s, o] = await Promise.all([api.get('/owner/stats'), api.get('/orders')]);
      setStats(s.data); setOrders(o.data.slice(0, 10));
    } catch { toast.error('خطأ في التحميل'); }
    setLoading(false);
  };

  const fmt = (n: number) => new Intl.NumberFormat('ar-SY').format(n) + ' ل.س';
  const statusMap: any = {
    pending:    { label: 'انتظار',  color: '#f59e0b', bg: '#fef3c7' },
    confirmed:  { label: 'مؤكد',   color: '#22c55e', bg: '#dcfce7' },
    delivering: { label: 'توصيل',  color: '#3b82f6', bg: '#dbeafe' },
    delivered:  { label: 'مُسلَّم', color: '#8b5cf6', bg: '#ede9fe' },
    cancelled:  { label: 'ملغي',   color: '#ef4444', bg: '#fee2e2' },
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">لوحة التحكم</h1>
          <div style={{ fontSize: 13, color: 'var(--tx2)', marginTop: 3 }}>نظرة عامة على النظام</div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: 'إجمالي الطلبيات', value: stats?.totalOrders || 0,     icon: '📋', color: '#3b82f6' },
          { label: 'طلبات معلقة',     value: stats?.pendingOrders || 0,   icon: '⏳', color: '#f59e0b' },
          { label: 'طلبات مُسلَّمة',  value: stats?.deliveredOrders || 0, icon: '🎉', color: '#22c55e' },
          { label: 'الصيادلة النشطون',value: stats?.totalPharmacists || 0,icon: '👨‍⚕️',color: '#8b5cf6' },
          { label: 'دخل اليوم',       value: fmt(stats?.totalTodayIncome || 0), icon: '💰', color: '#f59e0b', isPrice: true },
        ].map((s, i) => (
          <div key={i} className="stat-card" style={{ borderRightColor: s.color }}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ fontSize: s.isPrice ? 18 : 28, color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--bdr2)' }}>
          <div className="card-title">آخر الطلبيات</div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>الحالة</th><th>المبلغ</th><th>الصيدلاني</th><th>رقم الطلب</th><th>التاريخ</th></tr></thead>
            <tbody>
              {orders.map(order => {
                const s = statusMap[order.status];
                return (
                  <tr key={order.id}>
                    <td><span style={{ background: s?.bg, color: s?.color, padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{s?.label}</span></td>
                    <td style={{ fontWeight: 700, color: 'var(--p)' }}>{fmt(order.totalAmount)}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{order.pharmacist?.pharmacyName}</div>
                      <div style={{ fontSize: 12, color: 'var(--tx3)' }}>{order.pharmacist?.phone}</div>
                    </td>
                    <td style={{ fontWeight: 600 }}>{order.orderNumber}{order.offerNote && <span style={{ marginRight: 6, background: '#dcfce7', color: '#15803d', borderRadius: 20, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>🎁 عرض</span>}</td>
                    <td style={{ color: 'var(--tx3)', fontSize: 13 }}>{new Date(order.createdAt).toLocaleDateString('ar-SY')}</td>
                  </tr>
                );
              })}
              {orders.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--tx3)' }}>لا توجد طلبات</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}