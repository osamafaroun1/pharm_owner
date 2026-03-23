import { IconUser, IconLock, IconStar } from '../components/Icons';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useOwnerStore } from '../store/ownerStore';

export default function OwnerLogin() {
  const [form, setForm]   = useState({ identity: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login }   = useOwnerStore();
  const navigate    = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.identity || !form.password) { toast.error('يرجى ملء جميع الحقول'); return; }
    setLoading(true);
    try { await login(form.identity, form.password); toast.success('مرحباً!'); navigate('/'); }
    catch (err: any) { toast.error(err.response?.data?.message || 'خطأ في تسجيل الدخول'); }
    setLoading(false);
  };

  return (
    <div className="login-bg">
      <div className="login-card">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 52, marginBottom: 8 }}>👑</div>
          <div className="login-logo">الموزع الدوائي</div>
          <div className="login-sub">بوابة المالك</div>
        </div>

        <div style={{ display: 'flex', gap: 8, background: 'var(--bdr2)', borderRadius: 14, padding: 5, marginBottom: 24 }}>
          {[{ id:'pharmacist', label:'💊 صيدلي' }, { id:'admin', label:'🔧 أدمن' }, { id:'owner', label:'👑 مالك', active:true }].map(r => (
            <div key={r.id}
              style={{ flex:1, textAlign:'center', padding:'10px 6px', borderRadius:10, fontSize:14, fontWeight:600, cursor: r.active ? 'default' : 'pointer', background: r.active ? 'white' : 'transparent', color: r.active ? '#f59e0b' : 'var(--tx3)', boxShadow: r.active ? 'var(--sh0)' : 'none', transition:'all .2s' }}
              onClick={() => { if (r.id==='pharmacist') window.location.href='http://localhost:3001'; if (r.id==='admin') window.location.href='http://localhost:3002'; }}>
              {r.label}
            </div>
          ))}
        </div>

        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 17, textAlign: 'right', marginBottom: 20 }}>تسجيل الدخول</div>
          <form onSubmit={handleLogin}>
            <div className="input-wrap">
              <label className="input-label">اسم المستخدم *</label>
              <input className="input-field" placeholder="owner" value={form.identity} onChange={e => setForm({...form, identity: e.target.value})} />
            </div>
            <div className="input-wrap" style={{ marginBottom: 24 }}>
              <label className="input-label">كلمة المرور *</label>
              <input className="input-field" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', padding: 14, fontSize: 15, background: '#f59e0b' }} type="submit" disabled={loading}>
              {loading ? 'جاري الدخول...' : 'دخول →'}
            </button>
          </form>
          <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--tx3)', marginTop: 20 }}>© 2026 نظام الموزع الدوائي</p>
        </div>
      </div>
    </div>
  );
}