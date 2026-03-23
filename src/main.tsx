import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/global.css';
import { useOwnerStore } from './store/ownerStore';
import OwnerLogin from './pages/OwnerLogin';
import Dashboard from './pages/Dashboard';
import AdminsPage from './pages/AdminsPage';
import IncomePage from './pages/IncomePage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import OwnerOrdersPage from './pages/OwnerOrdersPage';
import OwnerLayout from './components/OwnerLayout';
import WarehousesPage from './pages/WarehousesPage';
import ProductsPage from './pages/ProductsPage';

function Protected({ children }: { children: React.ReactNode }) {
  const { token, loaded } = useOwnerStore();
  if (!loaded) return null;
  return token ? <OwnerLayout>{children}</OwnerLayout> : <Navigate to="/login" />;
}

function App() {
  const { loadFromStorage, token, user } = useOwnerStore();

  useEffect(() => { loadFromStorage(); }, []);



  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<OwnerLogin />} />
        <Route path="/" element={<Protected><Dashboard /></Protected>} />
        <Route path="/orders" element={<Protected><OwnerOrdersPage /></Protected>} />
        <Route path="/admins" element={<Protected><AdminsPage /></Protected>} />
        <Route path="/income" element={<Protected><IncomePage /></Protected>} />
        <Route path="/warehouses" element={<Protected><WarehousesPage /></Protected>} />
        <Route path="/announcements" element={<Protected><AnnouncementsPage /></Protected>} />
        <Route path="/products" element={<Protected><ProductsPage /></Protected>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={6000}
        rtl={true}
        toastStyle={{ fontFamily: 'Cairo, sans-serif', fontSize: 14 }}
      />
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
