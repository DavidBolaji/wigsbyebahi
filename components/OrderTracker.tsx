'use client';

import { useState } from 'react';
import { Search, Package, CheckCircle2, Truck, Clock, AlertCircle, MapPin } from 'lucide-react';

interface OrderItem {
  productName: string;
  imageUrl: string;
  quantity: number;
  unitPrice: string;
}

interface Order {
  id: string;
  status: string;
  paymentStatus: string;
  total: string;
  createdAt: string;
  txRef: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  items: OrderItem[];
}

const STATUS_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  PROCESSING: { label: 'Processing',  icon: Clock,         color: 'text-amber-600',  bg: 'bg-amber-50 border-amber-200' },
  SHIPPED:    { label: 'Shipped',     icon: Truck,         color: 'text-blue-600',   bg: 'bg-blue-50 border-blue-200'   },
  DELIVERED:  { label: 'Delivered',   icon: CheckCircle2,  color: 'text-green-600',  bg: 'bg-green-50 border-green-200' },
};

function formatNGN(amount: string) {
  return `₦${Number(amount).toLocaleString('en-NG')}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

export function OrderTracker() {
  const [email, setEmail]     = useState('');
  const [orderId, setOrderId] = useState('');
  const [orders, setOrders]   = useState<Order[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail   = email.trim();
    const trimmedOrderId = orderId.trim();

    if (!trimmedEmail || !trimmedOrderId) {
      setError('Please enter both your email and Order ID.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');
    setOrders(null);

    try {
      const res = await fetch(
        `/api/track-order?email=${encodeURIComponent(trimmedEmail)}&orderId=${encodeURIComponent(trimmedOrderId)}`
      );
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Something went wrong.'); return; }
      setOrders(data.orders);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search form */}
      <form onSubmit={handleSearch} className="bg-white border border-gray-100 p-6 shadow-sm space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="your@email.com"
            className="w-full border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-gray-400 transition"
            disabled={loading}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">
            Order ID
          </label>
          <input
            type="text"
            value={orderId}
            onChange={(e) => { setOrderId(e.target.value.toUpperCase()); setError(''); }}
            placeholder="e.g. A3F8C21B"
            maxLength={8}
            className="w-full border border-gray-200 px-4 py-3 font-mono text-sm uppercase tracking-widest text-gray-900 outline-none placeholder:text-gray-400 placeholder:normal-case placeholder:tracking-normal focus:border-gray-400 transition"
            disabled={loading}
          />
          <p className="mt-1.5 text-[11px] text-gray-400">
            Your 8-character Order ID was shown on the confirmation screen after payment.
          </p>
        </div>

        {error && (
          <p className="flex items-center gap-1.5 text-sm text-red-500">
            <AlertCircle size={14} className="shrink-0" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !email.trim() || !orderId.trim()}
          className="flex w-full items-center justify-center gap-2 bg-gray-900 py-3.5 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-gray-800 disabled:opacity-50"
        >
          <Search size={15} />
          {loading ? 'Searching…' : 'Track Order'}
        </button>
      </form>

      {/* Results */}
      {orders !== null && (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusCfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.PROCESSING;
            const Icon = statusCfg.icon;
            const hasAddress = order.shippingAddress || order.shippingCity;

            return (
              <div key={order.id} className="bg-white border border-gray-100 shadow-sm overflow-hidden">
                {/* Order header */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-gray-400">Order</p>
                    <p className="font-mono text-sm font-bold text-gray-900">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusCfg.bg} ${statusCfg.color}`}>
                      <Icon size={12} />
                      {statusCfg.label}
                    </span>
                    <p className="mt-2 text-sm font-bold text-gray-900">{formatNGN(order.total)}</p>
                  </div>
                </div>

                {/* Shipping address */}
                {hasAddress && (
                  <div className="flex items-start gap-2 border-b border-gray-50 bg-gray-50 px-5 py-3">
                    <MapPin size={13} className="mt-0.5 shrink-0 text-gray-400" />
                    <p className="text-xs text-gray-500">
                      {[order.shippingAddress, order.shippingCity, order.shippingState]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>
                )}

                {/* Order items */}
                <div className="divide-y divide-gray-50 px-5">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 py-3">
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="h-14 w-14 shrink-0 object-cover bg-gray-100"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">{item.productName}</p>
                        <p className="text-xs text-gray-400">
                          {formatNGN(item.unitPrice)} × {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 shrink-0">
                        {formatNGN(String(Number(item.unitPrice) * item.quantity))}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Order footer */}
                <div className="bg-gray-50 px-5 py-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100">
                  <p className="text-[10px] text-gray-400 font-mono truncate max-w-[60%]">
                    Ref: {order.txRef}
                  </p>
                  <p className={`text-[10px] font-semibold uppercase tracking-wider ${
                    order.paymentStatus === 'PAID' ? 'text-green-600' : 'text-red-500'
                  }`}>
                    {order.paymentStatus}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Help text */}
      <div className="border border-gray-100 bg-white p-4 text-center">
        <p className="text-xs text-gray-400">
          Can&apos;t find your order?{' '}
          <a href="#" className="font-medium text-gray-700 underline underline-offset-2 hover:text-gray-900 transition">
            Contact us
          </a>{' '}
          and we&apos;ll help you out.
        </p>
      </div>
    </div>
  );
}
