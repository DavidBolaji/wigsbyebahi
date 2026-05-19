'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Logo } from '@/components/Logo';
import { X } from 'lucide-react';

interface CategoryPayload {
  id: string;
  name: string;
}

interface ProductPayload {
  id: string;
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  stock: number;
  isFeatured: boolean;
  category: { name: string };
}

interface OrderItemPayload {
  id: string;
  productName: string;
  imageUrl: string;
  quantity: number;
  unitPrice: string;
}

interface OrderPayload {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  transactionId: string;
  txRef: string;
  paymentStatus: string;
  status: string;
  total: string;
  orderItems: OrderItemPayload[];
  createdAt: string;
}

const emptyForm = {
  name: '', description: '', price: '', imageUrl: '',
  stock: 10, category: '', isFeatured: false,
};

const STATUS_CYCLE: Record<string, string> = {
  PROCESSING: 'SHIPPED',
  SHIPPED: 'DELIVERED',
  DELIVERED: 'PROCESSING',
};

const STATUS_COLORS: Record<string, string> = {
  PROCESSING: 'text-amber-600',
  SHIPPED: 'text-blue-600',
  DELIVERED: 'text-emerald-600',
};

export default function AdminPage() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [products, setProducts] = useState<ProductPayload[]>([]);
  const [categories, setCategories] = useState<CategoryPayload[]>([]);
  const [orders, setOrders] = useState<OrderPayload[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersHasMore, setOrdersHasMore] = useState(false);
  const [orderQ, setOrderQ] = useState('');
  const [orderFrom, setOrderFrom] = useState('');
  const [orderTo, setOrderTo] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductPayload | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [productsLoading, setProductsLoading] = useState(false);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);
  const [deletingOrder, setDeletingOrder] = useState(false);
  const [confirmDeleteCategoryId, setConfirmDeleteCategoryId] = useState<string | null>(null);
  const [categoryDeleteError, setCategoryDeleteError] = useState('');
  const [deletingCategory, setDeletingCategory] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });

  const orderScrollRef = useRef<HTMLDivElement>(null);
  const orderSentinelRef = useRef<HTMLDivElement>(null);
  const orderLoadingRef = useRef(false);
  const orderPageRef = useRef(1);
  const orderHasMoreRef = useRef(false);
  const orderFiltersRef = useRef({ q: '', from: '', to: '' });
  const ordersReady = useRef(false);

  useEffect(() => {
    const auth = localStorage.getItem('wigsbyebahi.adminAuth');
    if (auth !== 'true') { router.replace('/admin/login'); return; }
    setAuthenticated(true);
  }, [router]);

  useEffect(() => {
    if (!authenticated) return;
    fetchProducts(); fetchCategories();
    ordersReady.current = true;
    orderFiltersRef.current = { q: '', from: '', to: '' };
    loadOrdersFresh('', '', '');
  }, [authenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ordersReady.current) return;
    const t = setTimeout(() => {
      orderFiltersRef.current = { q: orderQ, from: orderFrom, to: orderTo };
      loadOrdersFresh(orderQ, orderFrom, orderTo);
    }, 400);
    return () => clearTimeout(t);
  }, [orderQ, orderFrom, orderTo]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const sentinel = orderSentinelRef.current;
    const container = orderScrollRef.current;
    if (!sentinel || !container) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) loadMoreOrders(); },
      { root: container, rootMargin: '200px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const uploadImage = async (file: File) => {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_PRESET;
    if (!cloudName || !uploadPreset) { setUploadMessage('Cloudinary is not configured.'); return; }
    setUploading(true); setUploadMessage('Uploading image…');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    try {
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/upload`, { method: 'POST', body: formData });
      const data = await response.json();
      if (!response.ok || !data.secure_url) throw new Error('Upload failed');
      setForm((c) => ({ ...c, imageUrl: data.secure_url }));
      setUploadMessage('Image uploaded successfully.');
    } catch { setUploadMessage('Image upload failed.'); }
    finally { setUploading(false); }
  };

  const fetchProducts = async () => {
    setProductsLoading(true);
    try {
      const res = await fetch('/api/products?page=1&limit=100');
      if (!res.ok) return;
      const payload = await res.json();
      setProducts(payload.items ?? payload);
    } finally { setProductsLoading(false); }
  };

  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    if (res.ok) setCategories(await res.json());
  };

  const loadOrdersFresh = async (q: string, from: string, to: string) => {
    if (orderLoadingRef.current) return;
    orderLoadingRef.current = true; orderPageRef.current = 1; setOrdersLoading(true);
    try {
      const params = new URLSearchParams({ page: '1', limit: '10' });
      if (q) params.set('q', q); if (from) params.set('from', from); if (to) params.set('to', to);
      const res = await fetch(`/api/orders?${params}`);
      if (!res.ok) return;
      const payload = await res.json();
      setOrders(payload.items);
      const more = 1 < payload.totalPages;
      orderHasMoreRef.current = more; setOrdersHasMore(more);
    } finally {
      setOrdersLoading(false); orderLoadingRef.current = false;
      setTimeout(loadMoreOrders, 50);
    }
  };

  const loadMoreOrders = async () => {
    if (orderLoadingRef.current || !orderHasMoreRef.current) return;
    orderLoadingRef.current = true; setOrdersLoading(true);
    const nextPage = orderPageRef.current + 1;
    const { q, from, to } = orderFiltersRef.current;
    try {
      const params = new URLSearchParams({ page: String(nextPage), limit: '10' });
      if (q) params.set('q', q); if (from) params.set('from', from); if (to) params.set('to', to);
      const res = await fetch(`/api/orders?${params}`);
      if (!res.ok) return;
      const payload = await res.json();
      setOrders((prev) => [...prev, ...payload.items]);
      orderPageRef.current = nextPage;
      const more = nextPage < payload.totalPages;
      orderHasMoreRef.current = more; setOrdersHasMore(more);
    } finally { setOrdersLoading(false); orderLoadingRef.current = false; }
  };

  const featuredCount = useMemo(() => products.filter((p) => p.isFeatured).length, [products]);

  const resetForm = () => {
    setForm({ ...emptyForm }); setIsNewCategory(false); setUploadMessage(''); setMessage('');
  };

  const startEdit = (product: ProductPayload) => {
    setEditingProduct(product);
    setForm({ name: product.name, description: product.description, price: product.price, imageUrl: product.imageUrl, stock: product.stock, category: product.category.name, isFeatured: product.isFeatured });
    setIsNewCategory(false); setUploadMessage(''); setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => { setEditingProduct(null); resetForm(); };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setSaving(true);
    setMessage(editingProduct ? 'Updating product…' : 'Creating product…');
    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
    const method = editingProduct ? 'PATCH' : 'POST';
    const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (response.ok) {
      setMessage(editingProduct ? 'Product updated.' : 'Product created.');
      setEditingProduct(null); resetForm(); fetchProducts(); fetchCategories();
    } else {
      setMessage(editingProduct ? 'Could not update product.' : 'Could not create product.');
    }
    setSaving(false);
  };

  const deleteProduct = async () => {
    if (!confirmDeleteId) return; setDeleting(true);
    try {
      const res = await fetch(`/api/products/${confirmDeleteId}`, { method: 'DELETE' });
      if (res.ok) { setConfirmDeleteId(null); fetchProducts(); }
    } finally { setDeleting(false); }
  };

  const deleteCategory = async () => {
    if (!confirmDeleteCategoryId) return;
    setCategoryDeleteError(''); setDeletingCategory(true);
    try {
      const res = await fetch(`/api/categories/${confirmDeleteCategoryId}`, { method: 'DELETE' });
      if (res.ok) { setConfirmDeleteCategoryId(null); fetchCategories(); }
      else { const d = await res.json(); setCategoryDeleteError(d.error ?? 'Could not delete category.'); }
    } finally { setDeletingCategory(false); }
  };

  const deleteOrder = async () => {
    if (!confirmDeleteOrderId) return; setDeletingOrder(true);
    try {
      const res = await fetch(`/api/orders/${confirmDeleteOrderId}`, { method: 'DELETE' });
      if (res.ok) {
        setConfirmDeleteOrderId(null);
        const { q, from, to } = orderFiltersRef.current;
        loadOrdersFresh(q, from, to); fetchProducts();
      }
    } finally { setDeletingOrder(false); }
  };

  const advanceOrderStatus = async (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const nextStatus = STATUS_CYCLE[order.status] ?? 'PROCESSING';
    await fetch(`/api/orders/${orderId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: nextStatus }) });
    const { q, from, to } = orderFiltersRef.current;
    loadOrdersFresh(q, from, to);
  };

  const handleLogout = () => { localStorage.removeItem('wigsbyebahi.adminAuth'); router.replace('/admin/login'); };

  if (!authenticated) return null;

  const dateInputClass = 'rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-300/30';

  const ConfirmModal = ({ title, body, onConfirm, onCancel, loading }: { title: string; body: string; onConfirm: () => void; onCancel: () => void; loading: boolean; }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl">
        <div className="mb-1 flex items-start justify-between gap-3">
          <h3 className="text-xl font-semibold text-gray-950">{title}</h3>
          <button onClick={onCancel} disabled={loading} className="rounded-full p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"><X size={18} /></button>
        </div>
        <p className="mt-2 text-sm text-gray-600">{body}</p>
        <div className="mt-6 flex gap-3">
          <Button onClick={onConfirm} disabled={loading} className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-70">
            {loading ? <span className="flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />Deleting…</span> : 'Yes, delete'}
          </Button>
          <Button variant="ghost" onClick={onCancel} disabled={loading} className="flex-1">Cancel</Button>
        </div>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-gray-50 pb-12 text-gray-900">
      {confirmDeleteOrderId && (
        <ConfirmModal
          title="Delete order?"
          body="This will permanently remove the order and restore stock if it was delivered."
          onConfirm={deleteOrder}
          onCancel={() => setConfirmDeleteOrderId(null)}
          loading={deletingOrder}
        />
      )}
      {confirmDeleteCategoryId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl">
            <div className="mb-1 flex items-start justify-between gap-3">
              <h3 className="text-xl font-semibold">Delete category?</h3>
              <button onClick={() => { setConfirmDeleteCategoryId(null); setCategoryDeleteError(''); }} className="rounded-full p-1 text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>
            <p className="mt-2 text-sm text-gray-600">This will permanently remove the category. Products must be reassigned first.</p>
            {categoryDeleteError && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{categoryDeleteError}</p>}
            <div className="mt-6 flex gap-3">
              <Button onClick={deleteCategory} disabled={deletingCategory} className="flex-1 bg-red-500 hover:bg-red-600">
                {deletingCategory ? 'Deleting…' : 'Yes, delete'}
              </Button>
              <Button variant="ghost" onClick={() => { setConfirmDeleteCategoryId(null); setCategoryDeleteError(''); }} className="flex-1">Cancel</Button>
            </div>
          </div>
        </div>
      )}
      {confirmDeleteId && (
        <ConfirmModal
          title="Delete product?"
          body="This will permanently remove the product. This action cannot be undone."
          onConfirm={deleteProduct}
          onCancel={() => setConfirmDeleteId(null)}
          loading={deleting}
        />
      )}

      <div className="container py-6 sm:py-10">
        <div className="flex flex-col gap-5 rounded-3xl border border-gray-200 bg-white p-4 shadow-soft sm:p-6 lg:p-8">

          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Logo />
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-full border border-gray-200 bg-gray-100 px-4 py-2 text-sm text-gray-600">
                {featuredCount} featured
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout}>Log out</Button>
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
            {/* Product form */}
            <section className="space-y-5 rounded-3xl border border-gray-200 bg-gray-50 p-4 sm:p-6">
              <div>
                <h2 className="font-heading text-xl font-semibold text-gray-950 sm:text-2xl">
                  {editingProduct ? 'Edit product' : 'Add product'}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {editingProduct ? `Editing "${editingProduct.name}".` : 'Add new wig to the catalogue.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Product name" required />

                {isNewCategory ? (
                  <div className="flex gap-2">
                    <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="New category name" required className="flex-1" />
                    <button type="button" onClick={() => { setIsNewCategory(false); setForm({ ...form, category: '' }); }} className="shrink-0 rounded-2xl border border-gray-200 bg-white px-3 text-sm text-gray-600 hover:bg-gray-100">✕</button>
                  </div>
                ) : (
                  <select value={form.category} onChange={(e) => { if (e.target.value === '__new__') { setIsNewCategory(true); setForm({ ...form, category: '' }); } else setForm({ ...form, category: e.target.value }); }} required className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-300/30">
                    <option value="">Select category</option>
                    {categories.map((cat) => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                    <option value="__new__">+ Add new category</option>
                  </select>
                )}

                <Input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Price (₦)" required type="number" step="0.01" />
                <Input value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} placeholder="Stock quantity" required type="number" min={0} />

                <div className="col-span-full space-y-2">
                  <label className="text-sm text-gray-600">{editingProduct ? 'Replace image (optional)' : 'Upload product image'}</label>
                  <input type="file" accept="image/*" disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f); }} className="w-full cursor-pointer rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700" />
                  {uploadMessage && <p className="text-sm text-gray-500">{uploadMessage}</p>}
                  {form.imageUrl && <img src={form.imageUrl} alt="Preview" className="mt-2 h-28 w-full rounded-2xl object-cover" />}
                </div>

                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="col-span-full min-h-[100px] rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-300/30" placeholder="Description" required />

                <label className="col-span-full inline-flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700">
                  <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="h-4 w-4 rounded border-gray-300 text-brand-500 accent-brand-600" />
                  Mark as featured (shows "Hot" badge)
                </label>

                <div className="col-span-full flex gap-3">
                  <Button type="submit" className="flex-1" disabled={saving || uploading}>
                    {saving ? 'Saving…' : editingProduct ? 'Update product' : 'Create product'}
                  </Button>
                  {editingProduct && <Button type="button" variant="ghost" onClick={cancelEdit}>Cancel</Button>}
                </div>
              </form>
              {message && <p className="text-sm text-gray-500">{message}</p>}
            </section>

            {/* Orders */}
            <section className="space-y-4 rounded-3xl border border-gray-200 bg-white p-4 sm:p-6">
              <h2 className="font-heading text-xl font-semibold text-gray-950 sm:text-2xl">Orders</h2>
              <div className="flex flex-col gap-2">
                <Input value={orderQ} onChange={(e) => setOrderQ(e.target.value)} placeholder="Search by phone…" />
                <div className="flex gap-2">
                  <input type="date" value={orderFrom} onChange={(e) => setOrderFrom(e.target.value)} className={`flex-1 ${dateInputClass}`} title="From date" />
                  <input type="date" value={orderTo} onChange={(e) => setOrderTo(e.target.value)} className={`flex-1 ${dateInputClass}`} title="To date" />
                  {(orderFrom || orderTo || orderQ) && (
                    <button type="button" onClick={() => { setOrderQ(''); setOrderFrom(''); setOrderTo(''); }} className="shrink-0 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-500 hover:bg-gray-50"><X size={15} /></button>
                  )}
                </div>
              </div>

              <div ref={orderScrollRef} className="max-h-[640px] space-y-3 overflow-y-auto rounded-2xl border border-gray-200 bg-gray-50 p-3">
                {orders.length === 0 && !ordersLoading ? (
                  <p className="p-2 text-sm text-gray-500">No orders found.</p>
                ) : (
                  <>
                    {orders.map((order) => (
                      <div key={order.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <span className={`text-xs font-bold uppercase tracking-wider ${STATUS_COLORS[order.status] ?? 'text-gray-500'}`}>
                              {order.paymentStatus} · {order.status}
                            </span>
                            <p className="mt-0.5 text-sm font-semibold text-gray-900">{order.customerName}</p>
                            <p className="text-xs text-gray-500">{order.customerEmail} · {order.customerPhone}</p>
                            <p className="mt-0.5 text-xs text-gray-400">
                              {new Date(order.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                            <p className="mt-0.5 text-xs font-semibold text-gray-900">
                              Total: ₦{Number(order.total).toLocaleString('en-NG')}
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-col gap-1.5">
                            <Button variant="secondary" size="sm" onClick={() => advanceOrderStatus(order.id)} className="text-xs">
                              → {STATUS_CYCLE[order.status] ?? 'Reset'}
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setConfirmDeleteOrderId(order.id)} className="text-xs text-red-600 hover:bg-red-50">
                              Delete
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2 text-sm text-gray-700">
                          {order.orderItems.map((item) => (
                            <div key={item.id} className="flex items-center gap-3 rounded-xl bg-gray-50 p-2.5">
                              <img src={item.imageUrl} alt={item.productName} className="h-10 w-10 shrink-0 rounded-xl object-cover" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-medium text-gray-900 text-sm">{item.productName}</p>
                                <p className="text-xs text-gray-500">{item.quantity} × ₦{Number(item.unitPrice).toLocaleString('en-NG')}</p>
                              </div>
                              <p className="shrink-0 font-semibold text-gray-900 text-sm">
                                ₦{(Number(item.unitPrice) * item.quantity).toLocaleString('en-NG')}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                    {ordersLoading && (
                      <div className="space-y-3">
                        {[1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-gray-200" />)}
                      </div>
                    )}
                    <div ref={orderSentinelRef} className="h-1" />
                    {!ordersHasMore && orders.length > 0 && !ordersLoading && (
                      <p className="py-2 text-center text-xs uppercase tracking-widest text-gray-400">All orders shown</p>
                    )}
                  </>
                )}
              </div>
            </section>
          </div>

          {/* Categories */}
          <section className="rounded-3xl border border-gray-200 bg-white p-4 sm:p-6">
            <h2 className="mb-4 font-heading text-xl font-semibold text-gray-950 sm:text-2xl">Categories</h2>
            {categories.length === 0 ? (
              <p className="text-sm text-gray-500">No categories yet. They are created automatically when you add a product.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const count = products.filter((p) => p.category.name === cat.name).length;
                  return (
                    <div key={cat.id} className="flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 py-2 pl-4 pr-2">
                      <span className="text-sm font-medium text-gray-700">{cat.name}</span>
                      <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-500">{count}</span>
                      <button
                        onClick={() => { setConfirmDeleteCategoryId(cat.id); setCategoryDeleteError(''); }}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-gray-400 transition hover:bg-red-100 hover:text-red-600"
                        title={count > 0 ? `${count} product(s)` : 'Delete'}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Product catalog */}
          <section className="rounded-3xl border border-gray-200 bg-gray-50 p-4 sm:p-6">
            <h2 className="mb-4 font-heading text-xl font-semibold text-gray-950 sm:text-2xl">Product Catalogue</h2>
            {products.length === 0 && !productsLoading ? (
              <p className="text-sm text-gray-500">No products yet. Add one above.</p>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
                <table className="w-full min-w-[680px] text-sm text-gray-700">
                  <thead>
                    <tr className="border-b border-gray-100 text-left text-[11px] uppercase tracking-widest text-gray-400">
                      <th className="px-4 py-3">Image</th>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3">Featured</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {productsLoading
                      ? Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i}>
                            {Array.from({ length: 7 }).map((__, j) => (
                              <td key={j} className="px-4 py-3">
                                <div className={`animate-pulse rounded-full bg-gray-200 ${j === 0 ? 'h-12 w-12 rounded-xl' : 'h-4 w-24'}`} />
                              </td>
                            ))}
                          </tr>
                        ))
                      : products.map((product) => (
                          <tr key={product.id} className="transition hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <img src={product.imageUrl} alt={product.name} className="h-12 w-12 rounded-xl object-cover" />
                            </td>
                            <td className="px-4 py-3 font-semibold text-gray-950">{product.name}</td>
                            <td className="px-4 py-3 text-gray-500">{product.category.name}</td>
                            <td className="px-4 py-3 font-medium">₦{Number(product.price).toLocaleString('en-NG')}</td>
                            <td className="px-4 py-3">
                              {product.stock === 0
                                ? <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-600">Out of stock</span>
                                : <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${product.stock <= 3 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>{product.stock}</span>
                              }
                            </td>
                            <td className="px-4 py-3">
                              {product.isFeatured
                                ? <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700">Yes</span>
                                : <span className="text-gray-300">—</span>
                              }
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2">
                                <Button variant="ghost" size="sm" onClick={() => startEdit(product)} className="text-xs py-1.5">Edit</Button>
                                <Button variant="ghost" size="sm" onClick={() => setConfirmDeleteId(product.id)} className="text-xs py-1.5 text-red-600 hover:bg-red-50">Delete</Button>
                              </div>
                            </td>
                          </tr>
                        ))
                    }
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
