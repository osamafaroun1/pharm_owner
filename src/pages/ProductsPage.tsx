import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
import BarcodeScanner from '../components/BarcodeScanner';
import { IconBox, IconEdit, IconTrash, IconPlus, IconSearch, IconFilter, IconWarehouse, IconCategory, IconX, IconImage } from '../components/Icons';

export default function ProductsPage() {
  const [warehouses,    setWarehouses]    = useState<any[]>([]);
  const [categories,    setCategories]    = useState<any[]>([]);
  const [products,      setProducts]      = useState<any[]>([]);
  const [total,         setTotal]         = useState(0);
  const [loading,       setLoading]       = useState(true);
  const [loadingMore,   setLoadingMore]   = useState(false);
  const [page,          setPage]          = useState(1);
  const [hasMore,       setHasMore]       = useState(false);

  // Filters
  const [filterWarehouse, setFilterWarehouse] = useState('');
  const [filterCategory,  setFilterCategory]  = useState('');
  const [search,          setSearch]          = useState('');
  const [searchInput,     setSearchInput]     = useState('');

  // Modals
  const [showModal,          setShowModal]          = useState(false);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [editing,            setEditing]            = useState<any>(null);
  const [saving,             setSaving]             = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const emptyForm = {
    name: '', scientificName: '', barcode: '', company: '',
    categoryId: '', warehouseId: '', price: '', unit: 'علبة',
    description: '', isActive: true, imageUrl: '', imageName: '',
  };
  const [form, setForm] = useState(emptyForm);

  // حساب التصنيفات المفلترة حسب المستودع المختار
  const filteredCategories = filterWarehouse
    ? categories.filter(c => c.warehouseId === parseInt(filterWarehouse))
    : categories;

  const formCategories = form.warehouseId
    ? categories.filter(c => c.warehouseId === parseInt(form.warehouseId))
    : categories;

  useEffect(() => {
    fetchMeta();
  }, []);

  useEffect(() => {
    setPage(1);
    setProducts([]);
  }, [filterWarehouse, filterCategory, search]);

  useEffect(() => {
    fetchProducts(page, page === 1);
  }, [filterWarehouse, filterCategory, search, page]);

  const fetchMeta = async () => {
    try {
      const [w, c] = await Promise.all([api.get('/warehouses'), api.get('/categories')]);
      setWarehouses(w.data);
      setCategories(c.data);
    } catch {}
  };

  const fetchProducts = async (p: number, reset: boolean) => {
    if (reset) setLoading(true); else setLoadingMore(true);
    try {
      const params: any = { page: p, limit: 25 };
      if (filterWarehouse) params.warehouseId = filterWarehouse;
      if (filterCategory)  params.categoryId  = filterCategory;
      if (search)          params.search       = search;

      const { data } = await api.get('/products', { params });
      const list: any[] = Array.isArray(data) ? data : (Array.isArray(data?.products) ? data.products : []);
      setProducts(prev => reset ? list : [...prev, ...list]);
      setHasMore(!Array.isArray(data) && (data.hasMore ?? false));
      setTotal(!Array.isArray(data) ? (data.total ?? list.length) : list.length);
    } catch { toast.error('خطأ في تحميل المنتجات'); }
    setLoading(false);
    setLoadingMore(false);
  };

  const handleImg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { toast.error('حجم الصورة يجب أن لا يتجاوز 3 ميغابايت'); return; }
    if (!file.type.startsWith('image/')) { toast.error('يرجى رفع صورة فقط'); return; }
    const reader = new FileReader();
    reader.onload = () => setForm(p => ({ ...p, imageUrl: reader.result as string, imageName: file.name }));
    reader.readAsDataURL(file);
  };

  const openModal = (p?: any) => {
    setEditing(p || null);
    setForm(p ? {
      name: p.name, scientificName: p.scientificName || '', barcode: p.barcode || '',
      company: p.company || '', categoryId: String(p.categoryId),
      warehouseId: String(p.warehouseId), price: String(p.price),
      unit: p.unit || 'علبة', description: p.description || '',
      isActive: p.isActive, imageUrl: p.imageUrl || '', imageName: p.imageUrl ? 'الصورة الحالية' : '',
    } : emptyForm);
    setShowModal(true);
  };

  const save = async () => {
    if (!form.name || !form.categoryId || !form.warehouseId || !form.price) {
      toast.error('يرجى ملء الحقول المطلوبة'); return;
    }
    setSaving(true);
    try {
      const { imageName, ...payload } = form;
      const data = { ...payload, price: parseFloat(payload.price), categoryId: parseInt(payload.categoryId), warehouseId: parseInt(payload.warehouseId) };
      if (editing) await api.put(`/products/${editing.id}`, data);
      else         await api.post('/products', data);
      toast.success(editing ? 'تم التحديث' : 'تمت الإضافة');
      setShowModal(false);
      setPage(1); setProducts([]);
      fetchProducts(1, true);
    } catch (e: any) { toast.error(e.response?.data?.message || 'خطأ'); }
    setSaving(false);
  };

  const del = async (id: number) => {
    if (!confirm('حذف المنتج؟')) return;
    try { await api.delete(`/products/${id}`); toast.success('تم الحذف'); setProducts(prev => prev.filter(p => p.id !== id)); setTotal(t => t - 1); }
    catch { toast.error('خطأ'); }
  };

  const fmt = (n: number) => new Intl.NumberFormat('ar-SY').format(n);

  return (
    <div>
      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <h1 className="page-title">إدارة المنتجات</h1>
          <div style={{ fontSize: 13, color: 'var(--tx2)', marginTop: 3 }}>{total} منتج</div>
        </div>
        <button className="btn btn-green" onClick={() => openModal()}>
          <IconPlus size={16} /> إضافة منتج
        </button>
      </div>

      {/* ── Filters Bar ── */}
      <div className="card" style={{ padding: '12px 16px', marginBottom: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 10, alignItems: 'end' }}>
          {/* Search */}
          <div>
            <label className="input-label">بحث</label>
            <div style={{ position: 'relative' }}>
              <input className="input-field" placeholder="اسم الدواء، باركود، شركة..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && setSearch(searchInput)}
                style={{ paddingLeft: 36 }} />
              <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--tx3)' }}>
                <IconSearch size={15} />
              </span>
            </div>
          </div>

          {/* Warehouse filter */}
          <div>
            <label className="input-label">المستودع</label>
            <select className="input-field" value={filterWarehouse}
              onChange={e => { setFilterWarehouse(e.target.value); setFilterCategory(''); }}>
              <option value="">كل المستودعات</option>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>

          {/* Category filter */}
          <div>
            <label className="input-label">التصنيف</label>
            <select className="input-field" value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
              <option value="">كل التصنيفات</option>
              {filteredCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {/* Search button + clear */}
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-green" onClick={() => setSearch(searchInput)} style={{ padding: '0 16px', height: 42 }}>
              <IconSearch size={15} />
            </button>
            {(search || filterWarehouse || filterCategory) && (
              <button className="btn btn-outline" onClick={() => { setSearch(''); setSearchInput(''); setFilterWarehouse(''); setFilterCategory(''); }} style={{ padding: '0 12px', height: 42 }}>
                <IconX size={15} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Table ── */}
      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" style={{ color: 'var(--tx3)' }}><IconBox size={44} /></div>
          <div className="empty-text">لا توجد منتجات</div>
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>المنتج</th>
                  <th>الباركود</th>
                  <th>التصنيف</th>
                  <th>المستودع</th>
                  <th>السعر</th>
                  <th>الحالة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {(Array.isArray(products) ? products : []).map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {p.imageUrl
                          ? <img src={p.imageUrl} alt={p.name} style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                          : <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--pf)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--p)', flexShrink: 0 }}><IconBox size={18} /></div>
                        }
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14 }}>{p.name}</div>
                          {p.scientificName && <div style={{ fontSize: 11, color: 'var(--tx3)' }}>{p.scientificName}</div>}
                          {p.company && <div style={{ fontSize: 11, color: 'var(--tx3)' }}>{p.company}</div>}
                        </div>
                      </div>
                    </td>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 13, background: 'var(--s2)', padding: '2px 8px', borderRadius: 4 }}>{p.barcode || '—'}</span></td>
                    <td style={{ fontSize: 13 }}>{p.category?.name || '—'}</td>
                    <td style={{ fontSize: 13 }}>{p.warehouse?.name || '—'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--p)', fontSize: 14 }}>{fmt(p.price)} ل.س</td>
                    <td>
                      <span style={{ background: p.isActive ? '#dcfce7' : '#fee2e2', color: p.isActive ? '#15803d' : '#b91c1c', borderRadius: 20, padding: '3px 10px', fontSize: 12, fontWeight: 600 }}>
                        {p.isActive ? 'نشط' : 'مخفي'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openModal(p)}><IconEdit size={13} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => del(p.id)}><IconTrash size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Load more */}
          {hasMore && (
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <button className="btn btn-outline" onClick={() => setPage(prev => prev + 1)} disabled={loadingMore}>
                {loadingMore ? 'جاري التحميل...' : `عرض المزيد (${total - products.length} متبقي)`}
              </button>
            </div>
          )}
        </>
      )}

      {/* ── Modal ── */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              <div className="modal-title">{editing ? 'تعديل منتج' : 'إضافة منتج جديد'}</div>
            </div>

            <div className="input-row" style={{ marginBottom: 14 }}>
              <div><label className="input-label">المستودع *</label>
                <select className="input-field" value={form.warehouseId}
                  onChange={e => setForm({ ...form, warehouseId: e.target.value, categoryId: '' })}>
                  <option value="">-- اختر مستودعاً --</option>
                  {warehouses.filter(w => w.isActive).map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
              <div><label className="input-label">التصنيف *</label>
                <select className="input-field" value={form.categoryId}
                  onChange={e => setForm({ ...form, categoryId: e.target.value })}>
                  <option value="">-- اختر تصنيفاً --</option>
                  {formCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div className="input-row" style={{ marginBottom: 14 }}>
              <div><label className="input-label">اسم المنتج *</label>
                <input className="input-field" placeholder="باراسيتامول" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div><label className="input-label">الاسم العلمي</label>
                <input className="input-field" placeholder="Paracetamol 500mg" value={form.scientificName} onChange={e => setForm({ ...form, scientificName: e.target.value })} />
              </div>
            </div>

            <div className="input-row" style={{ marginBottom: 14 }}>
              <div><label className="input-label">الباركود</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input className="input-field" style={{ flex: 1 }} placeholder="أدخل أو امسح الباركود"
                    value={form.barcode} onChange={e => setForm({ ...form, barcode: e.target.value })} />
                  <button type="button" onClick={() => setShowBarcodeScanner(true)}
                    style={{ width: 42, height: 42, background: '#0f172a', color: 'white', border: 'none', borderRadius: 'var(--r1)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 5v4M3 3h4M21 3h-4M21 5v4M3 19v-4M3 21h4M21 21h-4M21 19v-4"/>
                      <line x1="7" y1="8" x2="7" y2="16"/><line x1="10" y1="8" x2="10" y2="16"/>
                      <line x1="13" y1="8" x2="13" y2="16"/><line x1="16" y1="9" x2="16" y2="16"/>
                    </svg>
                  </button>
                </div>
              </div>
              <div><label className="input-label">الشركة</label>
                <input className="input-field" placeholder="تامر" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
              </div>
            </div>

            <div className="input-row" style={{ marginBottom: 14 }}>
              <div><label className="input-label">السعر (ل.س) *</label>
                <input className="input-field" type="number" placeholder="5000" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
              </div>
              <div><label className="input-label">الوحدة</label>
                <select className="input-field" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                  {['علبة','شريط','قنينة','أنبوب','قطارة','حقنة','كيس','لتر','غرام'].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label className="input-label">الوصف</label>
              <textarea className="input-field" rows={2} value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                style={{ resize: 'vertical' }} />
            </div>

            {/* Image */}
            <div style={{ marginBottom: 14 }}>
              <label className="input-label">صورة المنتج</label>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImg} />
              {!form.imageUrl ? (
                <button type="button" onClick={() => fileRef.current?.click()}
                  style={{ width: '100%', padding: 12, border: '2px dashed var(--bdr)', borderRadius: 'var(--r2)', background: 'var(--s2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--tx2)', fontWeight: 600 }}>
                  <IconImage size={16} /> رفع صورة
                </button>
              ) : (
                <div style={{ border: '2px solid var(--p)', borderRadius: 'var(--r2)', overflow: 'hidden' }}>
                  <img src={form.imageUrl} alt="" style={{ width: '100%', maxHeight: 120, objectFit: 'cover', display: 'block' }} />
                  <div style={{ padding: '8px 12px', background: 'var(--pf)', display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-danger btn-sm"
                      onClick={() => { setForm(p => ({ ...p, imageUrl: '', imageName: '' })); if (fileRef.current) fileRef.current.value = ''; }}>حذف</button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}>تغيير</button>
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <input type="checkbox" id="isActive" checked={form.isActive}
                onChange={e => setForm({ ...form, isActive: e.target.checked })} />
              <label htmlFor="isActive" style={{ cursor: 'pointer', fontSize: 14 }}>منتج نشط (ظاهر للصيادلة)</label>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-green" style={{ flex: 1, padding: 12 }} onClick={save} disabled={saving}>
                {saving ? 'جاري الحفظ...' : 'حفظ'}
              </button>
              <button className="btn btn-outline" style={{ flex: 1, padding: 12 }} onClick={() => setShowModal(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {/* Barcode Scanner */}
      {showBarcodeScanner && (
        <BarcodeScanner
          onScan={(code) => { setForm(prev => ({ ...prev, barcode: code })); setShowBarcodeScanner(false); toast.success(`الباركود: ${code}`); }}
          onClose={() => setShowBarcodeScanner(false)}
        />
      )}
    </div>
  );
}