import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useOwnerStore } from '../store/ownerStore';
import { IconChart, IconOrders, IconUsers, IconIncome, IconWarehouse, IconBox, IconAnnounce, IconLogout, IconMenu, IconX, IconStar } from './Icons';

const NAV = [
  { path: '/',               label: 'لوحة التحكم', Icon: IconChart     },
  { path: '/orders',         label: 'الطلبيات',    Icon: IconOrders    },
  { path: '/admins',         label: 'الأدمن',       Icon: IconUsers     },
  { path: '/income',         label: 'الدخل',        Icon: IconIncome    },
  { path: '/warehouses',     label: 'المستودعات',   Icon: IconWarehouse },
  { path: '/products',       label: 'المنتجات',     Icon: IconBox       },
  { path: '/announcements',  label: 'الإعلانات',    Icon: IconAnnounce  },
];

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  const loc      = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useOwnerStore();
  const [open, setOpen]  = useState(false);

  const currentTitle = NAV.find(n => n.path === loc.pathname)?.label ?? 'لوحة المالك';

  useEffect(() => setOpen(false), [loc.pathname]);
  const onResize = useCallback(() => { if (window.innerWidth >= 768) setOpen(false); }, []);
  useEffect(() => {
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [onResize]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <div className="app-layout">
      {open && <div className="sidebar-overlay visible" onClick={() => setOpen(false)} />}

      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo" style={{ display:'flex', alignItems:'center', gap:8 }}>
            <IconStar size={18} /> الموزع الدوائي
          </div>
          <div className="sidebar-role">لوحة المالك</div>
        </div>
        <div className="sidebar-user">
          <div className="sidebar-av" style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)' }}>
            {user?.firstName?.charAt(0)}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="sidebar-uname">{user?.firstName} {user?.lastName}</div>
            <div className="sidebar-usub">مالك النظام</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(({ path, label, Icon }) => (
            <Link key={path} to={path} className={`sidebar-item${loc.pathname === path ? ' active' : ''}`}>
              <span className="sidebar-item-icon"><Icon size={18} /></span>
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="sidebar-logout" onClick={() => { logout(); navigate('/login'); }}
            style={{ display:'flex', alignItems:'center', gap:8 }}>
            <IconLogout size={16} /> تسجيل الخروج
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
        <header className="topbar">
          <button className="hamburger" style={{ background: '#0f0c29' }} onClick={() => setOpen(v => !v)}>
            {open ? <IconX size={18} /> : <IconMenu size={18} />}
          </button>
          <span className="topbar-title">{currentTitle}</span>
          <div className="sidebar-av" style={{ width: 34, height: 34, fontSize: 13, background: 'linear-gradient(135deg,#f59e0b,#d97706)' }}>
            {user?.firstName?.charAt(0)}
          </div>
        </header>
        <main className="main-content">{children}</main>
        <nav className="bottom-nav">
          {NAV.slice(0, 4).map(({ path, label, Icon }) => (
            <Link key={path} to={path} className={`bottom-nav-item${loc.pathname === path ? ' active' : ''}`}>
              <span><Icon size={20} /></span>
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}