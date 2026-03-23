import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { IconWarehouse, IconPlus, IconEdit, IconTrash, IconX, IconBox, IconCategory, IconSearch, IconArrowLeft, IconCheck } from '../components/Icons';

type View = 'warehouses' | 'categories' | 'products';

export default function WarehousesPage() {
  const [view,        setView]        = useState<View>('warehouses');
  const [warehouses,  setWarehouses]  = useState<any[]>([]);
  const [categories,  setCategories]  = useState<any[]>([]);
  const [products,    setProducts]    = useState<any[]>([]);
  const [selWarehouse, setSelWarehouse] = useState<any>(null);
  const [selCategory,  setSelCategory]  = useState<any>(null);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [modal,       setModal]       = useState<'warehouse' | 'category' | 'product' | null>(null);
  const [editing,     setEditing]     = useState<any>(null);
  const [saving,      setSaving]      = useState(false);
  const [productPage, setProductPage] = useState(1);
  const [productTotal, setProductTotal] = useState(0);
  const [hasMore,     setHasMore]     = useState(false);
  const logoRef = useRef<HTMLInputElement>(null);
  const imgRef  = useRef<HTMLInputElement>(null);

  const emptyWarehouse = { name: '', location: '', phone: '', description: '', logo: '', isActive: true };
  const emptyCategory  = { name: '' };
  const emptyProduct   = { name: '', scientificName: '', barcode: '', company: '', price: '', unit: 'علبة', description: '', imageUrl: '', imageName: '' };

  const [wForm, setWForm] = useState(emptyWarehouse);
  const [cForm, setCForm] = useState(emptyCategory);
  const [pForm, setPForm] = useState(emptyProduct);

  // ── Barcode scanner state ──
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);

  useEffect(() => { fetchWarehouses(); }, []);

  const fetchWarehouses = async () => {
    setLoading(true);
    try { const { data } = await api.get('/warehouses'); setWarehouses(data); }
    catch { toast.error('خطأ في التحميل'); }
    setLoading(false);
  };

  const fetchCategories = async (warehouseId: number) => {
    setLoading(true);
    try { const { data } = await api.get('/categories', { params: { warehouseId } }); setCategories(data); }
    catch { toast.error('خطأ'); }
    setLoading(false);
  };

  const fetchProducts = async (categoryId: number, page = 1, append = false) => {
    if (!append) setLoading(true);
    try {
      const { data } = await api.get('/products', { params: { categoryId, page, limit: 20 } });
      const prods = data.products || data;
      setProducts(prev => append ? [...prev, ...prods] : prods);
      setHasMore(data.hasMore ?? false);
      setProductTotal(data.total ?? prods.length);
    } catch { toast.error('خطأ'); }
    setLoading(false);
  };

  const handleSelectWarehouse = (w: any) => {
    setSelWarehouse(w); setView('categories'); fetchCategories(w.id);
  };
  const handleSelectCategory = (c: any) => {
    setSelCategory(c); setView('products'); setProductPage(1); fetchProducts(c.id, 1);
  };
  const goBack = () => {
    if (view === 'products') { setView('categories'); setSelCategory(null); setProducts([]); }
    else if (view === 'categories') { setView('warehouses'); setSelWarehouse(null); setCategories([]); }
  };

  // ── Save handlers ──
  const saveWarehouse = async () => {
    if (!wForm.name || !wForm.location || !wForm.phone) { toast.error('يرجى ملء الحقول المطلوبة'); return; }
    setSaving(true);
    try {
      const { imageName, ...payload } = wForm as any;
      if (editing) await api.put(`/warehouses/${editing.id}`, payload);
      else         await api.post('/warehouses', payload);
      toast.success(editing ? 'تم التحديث' : 'تم الإضافة');
      setModal(null); fetchWarehouses();
    } catch (e: any) { toast.error(e.response?.data?.message || 'خطأ'); }
    setSaving(false);
  };

  const saveCategory = async () => {
    if (!cForm.name) { toast.error('اسم التصنيف مطلوب'); return; }
    setSaving(true);
    try {
      if (editing) await api.put(`/categories/${editing.id}`, cForm);
      else         await api.post('/categories', { ...cForm, warehouseId: selWarehouse.id });
      toast.success(editing ? 'تم التحديث' : 'تم الإضافة');
      setModal(null); fetchCategories(selWarehouse.id);
    } catch (e: any) { toast.error(e.response?.data?.message || 'خطأ'); }
    setSaving(false);
  };

  const saveProduct = async () => {
    if (!pForm.name || !pForm.price) { toast.error('الاسم والسعر مطلوبان'); return; }
    setSaving(true);
    try {
      const { imageName, ...payload } = pForm as any;
      const body = { ...payload, categoryId: selCategory.id, warehouseId: selWarehouse.id, price: parseFloat(payload.price) };
      if (editing) await api.put(`/products/${editing.id}`, body);
      else         await api.post('/products', body);
      toast.success(editing ? 'تم التحديث' : 'تم الإضافة');
      setModal(null); fetchProducts(selCategory.id, 1);
    } catch (e: any) { toast.error(e.response?.data?.message || 'خطأ'); }
    setSaving(false);
  };

  const deleteItem = async (type: string, id: number) => {
    if (!confirm('تأكيد الحذف؟')) return;
    try {
      if (type === 'warehouse') { await api.delete(`/warehouses/${id}`); fetchWarehouses(); }
      if (type === 'category')  { await api.delete(`/categories/${id}`);  fetchCategories(selWarehouse.id); }
      if (type === 'product')   { await api.delete(`/products/${id}`);    fetchProducts(selCategory.id, 1); }
      toast.success('تم الحذف');
    } catch { toast.error('خطأ'); }
  };

  const handleImg = (setter: (s: any) => void, field: string, nameField: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { toast.error('الصورة أكبر من 3MB'); return; }
    const reader = new FileReader();
    reader.onload = () => setter((p: any) => ({ ...p, [field]: reader.result, [nameField]: file.name }));
    reader.readAsDataURL(file);
  };

  const fmt = (n: number) => new Intl.NumberFormat('ar-SY').format(n) + ' ل.س';

  // Breadcrumb
  const Breadcrumb = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16, fontSize: 13, color: 'var(--tx2)' }}>
      <button onClick={() => { setView('warehouses'); setSelWarehouse(null); setSelCategory(null); }}
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: view !== 'warehouses' ? 'var(--p)' : 'var(--tx)', fontWeight: 600 }}>
        المستودعات
      </button>
      {selWarehouse && (
        <>
          <span>/</span>
          <button onClick={() => view === 'products' ? goBack() : null}
            style={{ background: 'none', border: 'none', cursor: view === 'products' ? 'pointer' : 'default', color: view === 'categories' ? 'var(--tx)' : 'var(--p)', fontWeight: 600 }}>
            {selWarehouse.name}
          </button>
        </>
      )}
      {selCategory && <><span>/</span><span style={{ color: 'var(--tx)', fontWeight: 600 }}>{selCategory.name}</span></>}
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {view !== 'warehouses' && (
            <button onClick={goBack}
              style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--s2)', border: '1px solid var(--bdr)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx2)' }}>
              <IconArrowLeft size={16} />
            </button>
          )}
          <div>
            <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {view === 'warehouses' && <><IconWarehouse size={20} /> المستودعات</>}
              {view === 'categories' && <><IconCategory size={20} /> {selWarehouse?.name} — التصنيفات</>}
              {view === 'products'   && <><IconBox size={20} /> {selCategory?.name} — المنتجات</>}
            </h1>
            <Breadcrumb />
          </div>
        </div>
        <button className="btn btn-green"
          onClick={() => {
            setEditing(null);
            if (view === 'warehouses') { setWForm(emptyWarehouse); setModal('warehouse'); }
            if (view === 'categories') { setCForm(emptyCategory);  setModal('category');  }
            if (view === 'products')   { setPForm(emptyProduct);   setModal('product');   }
          }}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <IconPlus size={16} />
          {view === 'warehouses' ? 'مستودع جديد' : view === 'categories' ? 'تصنيف جديد' : 'منتج جديد'}
        </button>
      </div>

      {/* Search */}
      <div className="search-bar" style={{ marginBottom: 16 }}>
        <IconSearch size={16} />
        <input placeholder={view === 'warehouses' ? 'بحث عن مستودع...' : view === 'categories' ? 'بحث عن تصنيف...' : 'بحث عن منتج، باركود، شركة...'}
          value={search} onChange={e => setSearch(e.target.value)} />
        {search && <button onClick={() => setSearch('')}><IconX size={14} /></button>}
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : (
        <>
          {/* ── WAREHOUSES ── */}
          {view === 'warehouses' && (
            <div className="warehouses-cards">
              {warehouses.filter(w => !search || w.name.includes(search) || w.location.includes(search)).map(w => (
                <div key={w.id} className="warehouse-card" style={{ cursor: 'pointer' }}>
                  <div onClick={() => handleSelectWarehouse(w)} style={{ flex: 1 }}>
                    <div className="warehouse-card-logo">
                      {w.logo ? <img src={w.logo} alt={w.name} /> : <IconWarehouse size={32} />}
                    </div>
                    <div className="warehouse-card-body">
                      <div className="warehouse-card-name">{w.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--tx3)' }}>{w.location}</div>
                      <div style={{ fontSize: 11, color: 'var(--tx3)', marginTop: 2 }}>{w.phone}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, padding: '8px 12px', borderTop: '1px solid var(--bdr2)' }}>
                    <button onClick={() => { setEditing(w); setWForm({ name: w.name, location: w.location, phone: w.phone, description: w.description||'', logo: w.logo||'', isActive: w.isActive }); setModal('warehouse'); }}
                      className="btn btn-outline btn-sm" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                      <IconEdit size={13} /> تعديل
                    </button>
                    <button onClick={() => deleteItem('warehouse', w.id)} className="btn btn-danger btn-sm" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                      <IconTrash size={13} /> حذف
                    </button>
                  </div>
                </div>
              ))}
              {warehouses.length === 0 && (
                <div className="empty-state"><div className="empty-icon" style={{ color: 'var(--tx3)' }}><IconWarehouse size={40} /></div><div className="empty-text">لا توجد مستودعات</div></div>
              )}
            </div>
          )}

          {/* ── CATEGORIES ── */}
          {view === 'categories' && (
            <div style={{ display: 'grid', gap: 12 }}>
              {categories.filter(c => !search || c.name.includes(search)).map(c => (
                <div key={c.id} className="card" style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => { setEditing(c); setCForm({ name: c.name }); setModal('category'); }}
                      className="btn btn-outline btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <IconEdit size={13} /> تعديل
                    </button>
                    <button onClick={() => deleteItem('category', c.id)} className="btn btn-danger btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <IconTrash size={13} /> حذف
                    </button>
                  </div>
                  <div onClick={() => handleSelectCategory(c)} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{c.name}</div>
                    </div>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--pf)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--p)' }}>
                      <IconCategory size={18} />
                    </div>
                  </div>
                </div>
              ))}
              {categories.length === 0 && (
                <div className="empty-state"><div className="empty-text">لا توجد تصنيفات — أضف تصنيفاً جديداً</div></div>
              )}
            </div>
          )}

          {/* ── PRODUCTS ── */}
          {view === 'products' && (
            <>
              <div style={{ fontSize: 13, color: 'var(--tx2)', marginBottom: 12 }}>{productTotal} منتج</div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>المنتج</th>
                      <th>الباركود</th>
                      <th>الشركة</th>
                      <th>السعر</th>
                      <th>الوحدة</th>
                      <th>إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.filter(p => !search || p.name.includes(search) || p.barcode?.includes(search) || p.company?.includes(search)).map(p => (
                      <tr key={p.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 36, height: 36, borderRadius: 6, overflow: 'hidden', background: 'var(--pf)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--p)' }}>
                              {p.imageUrl ? <img src={p.imageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <IconBox size={18} />}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                              {p.scientificName && <div style={{ fontSize: 11, color: 'var(--tx3)' }}>{p.scientificName}</div>}
                            </div>
                          </div>
                        </td>
                        <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--tx2)' }}>{p.barcode || '—'}</td>
                        <td style={{ fontSize: 13 }}>{p.company || '—'}</td>
                        <td style={{ fontWeight: 700, color: 'var(--p)' }}>{fmt(p.price)}</td>
                        <td style={{ fontSize: 13 }}>{p.unit}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button onClick={() => { setEditing(p); setPForm({ name: p.name, scientificName: p.scientificName||'', barcode: p.barcode||'', company: p.company||'', price: p.price, unit: p.unit||'علبة', description: p.description||'', imageUrl: p.imageUrl||'', imageName: p.imageUrl ? 'الصورة الحالية' : '' }); setModal('product'); }}
                              className="btn btn-outline btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                              <IconEdit size={12} />
                            </button>
                            <button onClick={() => deleteItem('product', p.id)} className="btn btn-danger btn-sm" style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                              <IconTrash size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {hasMore && (
                <div style={{ textAlign: 'center', marginTop: 16 }}>
                  <button className="btn btn-outline" onClick={() => { const np = productPage + 1; setProductPage(np); fetchProducts(selCategory.id, np, true); }}>
                    عرض المزيد ({productTotal - products.length} متبقي)
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ══ Modal: Warehouse ══ */}
      {modal === 'warehouse' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <button className="modal-close" onClick={() => setModal(null)}><IconX size={14} /></button>
              <div className="modal-title">{editing ? 'تعديل مستودع' : 'مستودع جديد'}</div>
            </div>
            <div className="input-wrap"><label className="input-label">الاسم *</label><input className="input-field" value={wForm.name} onChange={e => setWForm({...wForm, name: e.target.value})} /></div>
            <div className="input-row">
              <div><label className="input-label">الموقع *</label><input className="input-field" value={wForm.location} onChange={e => setWForm({...wForm, location: e.target.value})} /></div>
              <div><label className="input-label">الهاتف *</label><input className="input-field" value={wForm.phone} onChange={e => setWForm({...wForm, phone: e.target.value})} /></div>
            </div>
            <div className="input-wrap"><label className="input-label">الوصف</label><textarea className="input-field" rows={2} value={wForm.description} onChange={e => setWForm({...wForm, description: e.target.value})} style={{ resize: 'vertical' }} /></div>
            {/* Logo */}
            <div className="input-wrap">
              <label className="input-label">الشعار</label>
              <input ref={logoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImg(setWForm, 'logo', 'logoName')} />
              {!wForm.logo ? (
                <button type="button" onClick={() => logoRef.current?.click()} style={{ width: '100%', padding: 14, border: '2px dashed var(--bdr)', borderRadius: 'var(--r2)', background: 'var(--s2)', cursor: 'pointer', fontSize: 13, color: 'var(--tx2)' }}>
                  اضغط لرفع الشعار
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'var(--pf)', padding: 10, borderRadius: 'var(--r2)' }}>
                  <img src={wForm.logo} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }} />
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setWForm(p => ({...p, logo: ''}))}>حذف</button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => logoRef.current?.click()}>تغيير</button>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="btn btn-green" style={{ flex: 1, padding: 12 }} onClick={saveWarehouse} disabled={saving}>{saving ? '...' : 'حفظ'}</button>
              <button className="btn btn-outline" style={{ flex: 1, padding: 12 }} onClick={() => setModal(null)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {/* ══ Modal: Category ══ */}
      {modal === 'category' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <button className="modal-close" onClick={() => setModal(null)}><IconX size={14} /></button>
              <div className="modal-title">{editing ? 'تعديل تصنيف' : 'تصنيف جديد'}</div>
            </div>
            <div className="input-wrap"><label className="input-label">اسم التصنيف *</label><input className="input-field" value={cForm.name} onChange={e => setCForm({...cForm, name: e.target.value})} placeholder="مثال: أدوية الضغط" autoFocus /></div>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="btn btn-green" style={{ flex: 1, padding: 12 }} onClick={saveCategory} disabled={saving}>{saving ? '...' : 'حفظ'}</button>
              <button className="btn btn-outline" style={{ flex: 1, padding: 12 }} onClick={() => setModal(null)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {/* ══ Modal: Product ══ */}
      {modal === 'product' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <button className="modal-close" onClick={() => setModal(null)}><IconX size={14} /></button>
              <div className="modal-title">{editing ? 'تعديل منتج' : 'منتج جديد'}</div>
            </div>
            <div className="input-row" style={{ marginBottom: 14 }}>
              <div><label className="input-label">الاسم *</label><input className="input-field" value={pForm.name} onChange={e => setPForm({...pForm, name: e.target.value})} /></div>
              <div><label className="input-label">الاسم العلمي</label><input className="input-field" value={pForm.scientificName} onChange={e => setPForm({...pForm, scientificName: e.target.value})} /></div>
            </div>
            <div className="input-row" style={{ marginBottom: 14 }}>
              <div>
                <label className="input-label">الباركود</label>
                <input className="input-field" value={pForm.barcode} onChange={e => setPForm({...pForm, barcode: e.target.value})} placeholder="امسح أو أدخل يدوياً" />
              </div>
              <div><label className="input-label">الشركة</label><input className="input-field" value={pForm.company} onChange={e => setPForm({...pForm, company: e.target.value})} /></div>
            </div>
            <div className="input-row" style={{ marginBottom: 14 }}>
              <div><label className="input-label">السعر (ل.س) *</label><input className="input-field" type="number" value={pForm.price} onChange={e => setPForm({...pForm, price: e.target.value})} /></div>
              <div>
                <label className="input-label">الوحدة</label>
                <select className="input-field" value={pForm.unit} onChange={e => setPForm({...pForm, unit: e.target.value})}>
                  {['علبة','شريط','قنينة','أنبوب','قطارة','حقنة','كيس','غرام'].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="input-wrap">
              <label className="input-label">الوصف</label>
              <textarea className="input-field" rows={2} value={pForm.description} onChange={e => setPForm({...pForm, description: e.target.value})} style={{ resize: 'vertical' }} />
            </div>
            {/* Image */}
            <div className="input-wrap">
              <label className="input-label">صورة المنتج</label>
              <input ref={imgRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImg(setPForm, 'imageUrl', 'imageName')} />
              {!pForm.imageUrl ? (
                <button type="button" onClick={() => imgRef.current?.click()} style={{ width: '100%', padding: 12, border: '2px dashed var(--bdr)', borderRadius: 'var(--r2)', background: 'var(--s2)', cursor: 'pointer', fontSize: 13, color: 'var(--tx2)' }}>
                  رفع صورة
                </button>
              ) : (
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'var(--pf)', padding: 10, borderRadius: 'var(--r2)' }}>
                  <img src={pForm.imageUrl} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }} />
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setPForm(p => ({...p, imageUrl: '', imageName: ''}))}>حذف</button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => imgRef.current?.click()}>تغيير</button>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button className="btn btn-green" style={{ flex: 1, padding: 12 }} onClick={saveProduct} disabled={saving}>{saving ? '...' : 'حفظ'}</button>
              <button className="btn btn-outline" style={{ flex: 1, padding: 12 }} onClick={() => setModal(null)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}