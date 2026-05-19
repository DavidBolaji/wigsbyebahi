'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useCartStore } from '@/hooks/use-cart';
import { useCurrencyStore } from '@/hooks/use-currency';

const CUSTOMER_CACHE_KEY = 'wbe-customer';

declare global {
  interface Window {
    FlutterwaveCheckout: (config: Record<string, unknown>) => void;
  }
}

type CheckoutStep = 'cart' | 'details' | 'success';

export function CartDrawer() {
  const items = useCartStore((s) => s.items);
  const total = useCartStore((s) => s.total()); // always in NGN
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const clear = useCartStore((s) => s.clear);
  const isOpen = useCartStore((s) => s.isOpen);
  const setOpen = useCartStore((s) => s.setOpen);

  const format = useCurrencyStore((s) => s.format);
  const convert = useCurrencyStore((s) => s.convert);
  const getCurrency = useCurrencyStore((s) => s.getCurrency);

  const router = useRouter();
  const [step, setStep] = useState<CheckoutStep>('cart');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [status, setStatus] = useState('');
  const [processing, setProcessing] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [mounted, setMounted] = useState(false);

  // Hydration guard + restore cached customer details
  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(CUSTOMER_CACHE_KEY);
      if (saved) {
        const d = JSON.parse(saved);
        if (d.name)    setName(d.name);
        if (d.email)   setEmail(d.email);
        if (d.phone)   setPhone(d.phone);
        if (d.address) setAddress(d.address);
        if (d.city)    setCity(d.city);
        if (d.state)   setState(d.state);
      }
    } catch {}
  }, []);

  // Auto-redirect to home 3 s after successful payment
  useEffect(() => {
    if (step !== 'success') return;
    const t = setTimeout(() => {
      setOpen(false);
      router.push('/');
    }, 3000);
    return () => clearTimeout(t);
  }, [step, setOpen, router]);

  const resetDrawer = () => {
    setStep('cart'); setName(''); setEmail(''); setPhone('');
    setAddress(''); setCity(''); setState('');
    setStatus(''); setProcessing(false); setOrderId('');
  };

  const handleClose = () => {
    setOpen(false);
    setTimeout(resetDrawer, 400);
  };

  // Always show in NGN until mounted (SSR safe), then convert to selected currency
  const displayTotal = mounted ? format(total) : `₦${total.toLocaleString('en-NG')}`;

  const formatItemPrice = (ngnPrice: number) =>
    mounted ? format(ngnPrice) : `₦${ngnPrice.toLocaleString('en-NG')}`;

  const handlePayment = () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !address.trim() || !city.trim() || !state.trim()) {
      setStatus('Please fill in all fields including your shipping address.'); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('Please enter a valid email address.'); return;
    }
    if (!window.FlutterwaveCheckout) {
      setStatus('Payment gateway is loading. Please try again in a moment.'); return;
    }

    const currency = getCurrency();
    const convertedAmount = parseFloat(convert(total).toFixed(2));
    const txRef = `WBE-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    // Cache customer details for next visit
    try {
      localStorage.setItem(CUSTOMER_CACHE_KEY, JSON.stringify({ name, email, phone, address, city, state }));
    } catch {}

    setStatus('');

    window.FlutterwaveCheckout({
      public_key: process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY ?? '',
      tx_ref: txRef,
      amount: convertedAmount,
      currency: currency.code,
      payment_options: 'card,banktransfer,ussd',
      customer: { email, phone_number: phone, name },
      customizations: {
        title: 'Wigs by Ebahi',
        description: `${items.length} item${items.length !== 1 ? 's' : ''} — ${currency.code}`,
        logo: '',
      },
      callback: async (response: Record<string, unknown>) => {
        if (response.status === 'successful' || response.status === 'completed') {
          setProcessing(true);
          setStatus('Verifying payment…');
          try {
            const res = await fetch('/api/orders', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                transactionId: String(response.transaction_id),
                txRef: String(response.tx_ref ?? txRef),
                customer: { name, email, phone, address, city, state },
                items,
                total,          // NGN total for DB storage
                paidCurrency: currency.code,
                paidAmount: convertedAmount,
              }),
            });

            if (res.ok) {
              const data = await res.json();
              setOrderId(data.orderId);
              clear();
              setStep('success');
            } else {
              const err = await res.json().catch(() => ({}));
              setStatus(err.error ?? 'Order creation failed. Contact us with your payment reference.');
            }
          } catch {
            setStatus('Network error. Please contact us with your payment reference.');
          } finally {
            setProcessing(false);
          }
        } else {
          setStatus('Payment was not completed. Please try again.');
        }
      },
      onclose: () => { if (!processing) setStatus(''); },
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />

          <motion.div
            key="panel"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-gray-400">
                  {step === 'success' ? 'Order Confirmed' : step === 'details' ? 'Your Details' : 'Shopping Bag'}
                </p>
                <h2 className="font-heading text-lg font-semibold text-gray-900">
                  {step === 'success' ? 'Thank You!' : step === 'details' ? 'Secure Checkout' : `${items.length} Item${items.length !== 1 ? 's' : ''}`}
                </h2>
              </div>
              <button onClick={handleClose} className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition hover:bg-gray-100">
                <X size={16} />
              </button>
            </div>

            {/* ── SUCCESS ── */}
            {step === 'success' && (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
                <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-brand-50">
                  <svg className="h-10 w-10 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-heading text-2xl font-semibold text-gray-900">Payment Successful!</h3>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-gray-500">
                  Your order is confirmed. We&apos;ll process and ship it shortly.
                </p>
                {orderId && (
                  <div className="mt-4 w-full rounded-none border border-amber-200 bg-amber-50 px-4 py-3 text-left">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-700 mb-1">
                      Save your Order ID
                    </p>
                    <p className="font-mono text-lg font-bold tracking-widest text-gray-900">
                      {orderId.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="mt-1 text-[11px] text-amber-700">
                      You&apos;ll need this + your email to track your order.
                    </p>
                  </div>
                )}
                <p className="mt-4 text-xs text-gray-400">Redirecting you back to the store in 3 seconds…</p>
                <button
                  onClick={() => { setOpen(false); router.push('/'); }}
                  className="mt-5 w-full border border-gray-900 py-3.5 text-sm font-semibold uppercase tracking-widest text-gray-900 transition hover:bg-gray-900 hover:text-white"
                >
                  Back to Store
                </button>
                <button
                  onClick={() => { setOpen(false); router.push('/track-order'); }}
                  className="mt-2 w-full py-2 text-xs text-gray-400 underline underline-offset-2 transition hover:text-gray-700"
                >
                  Track my order
                </button>
              </div>
            )}

            {/* ── CART ── */}
            {step === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
                  {items.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                      <ShoppingBag size={40} className="mb-4 text-gray-300" />
                      <p className="font-semibold text-gray-700">Your bag is empty</p>
                      <p className="mt-1 text-sm text-gray-400">Explore our collection</p>
                      <button onClick={handleClose} className="mt-6 border border-gray-900 px-8 py-3 text-sm font-semibold uppercase tracking-widest text-gray-900 transition hover:bg-gray-900 hover:text-white">
                        Shop Now
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {items.map((item) => (
                        <div key={item.productId} className="flex gap-3 border-b border-gray-100 pb-3">
                          <img src={item.imageUrl} alt={item.name} className="h-20 w-20 shrink-0 object-cover" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-gray-900 line-clamp-2">{item.name}</p>
                            <p className="mt-0.5 text-xs text-gray-400">
                              {formatItemPrice(item.price)} each
                            </p>
                            <div className="mt-2 flex items-center gap-3">
                              <div className="flex items-center border border-gray-200">
                                <button
                                  onClick={() => { updateQuantity(item.productId, item.quantity - 1); if (item.quantity - 1 <= 0) toast.error('Item removed'); }}
                                  className="flex h-7 w-7 items-center justify-center text-gray-600 transition hover:bg-gray-100"
                                >
                                  −
                                </button>
                                <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                <button
                                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                  className="flex h-7 w-7 items-center justify-center text-gray-600 transition hover:bg-gray-100"
                                >
                                  +
                                </button>
                              </div>
                              <p className="text-sm font-semibold text-gray-900">
                                {formatItemPrice(item.price * item.quantity)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {items.length > 0 && (
                  <div className="border-t border-gray-100 px-5 py-5 sm:px-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Subtotal</span>
                      <span className="text-lg font-bold text-gray-900">{displayTotal}</span>
                    </div>
                    {mounted && getCurrency().code !== 'NGN' && (
                      <p className="text-xs text-gray-400 text-right">
                        ≈ ₦{total.toLocaleString('en-NG')} NGN
                      </p>
                    )}
                    <button
                      onClick={() => setStep('details')}
                      className="w-full bg-gray-900 py-4 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-gray-800"
                    >
                      Proceed to Checkout
                    </button>
                  </div>
                )}
              </>
            )}

            {/* ── CHECKOUT DETAILS ── */}
            {step === 'details' && (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
                  <p className="text-sm text-gray-500">
                    You&apos;re paying{' '}
                    <span className="font-semibold text-gray-900">{displayTotal}</span>
                    {mounted && getCurrency().code !== 'NGN' && (
                      <span className="text-gray-400"> ({getCurrency().code})</span>
                    )}
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">Full Name</label>
                      <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" disabled={processing} />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">Email</label>
                      <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" disabled={processing} />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">Phone Number</label>
                      <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 08012345678" disabled={processing} />
                    </div>
                    <div className="pt-1 border-t border-gray-100">
                      <p className="mb-2 text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Shipping Address</p>
                      <div className="space-y-2.5">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">Street Address</label>
                          <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House no. & street name" disabled={processing} />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">City</label>
                            <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Lagos" disabled={processing} />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">State</label>
                            <Input value={state} onChange={(e) => setState(e.target.value)} placeholder="Lagos State" disabled={processing} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order summary */}
                  <div className="border border-gray-100 p-4 space-y-2 bg-gray-50">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-3">Order Summary</p>
                    {items.map((item) => (
                      <div key={item.productId} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 truncate mr-2">{item.name} × {item.quantity}</span>
                        <span className="font-medium text-gray-900 shrink-0">{formatItemPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                    <div className="border-t border-gray-200 pt-2 flex items-center justify-between font-bold">
                      <span>Total</span>
                      <span>{displayTotal}</span>
                    </div>
                  </div>

                  {status && (
                    <p className={`text-sm text-center ${
                      ['fill', 'valid', 'fail', 'error', 'insuf'].some(w => status.toLowerCase().includes(w))
                        ? 'text-red-500' : 'text-gray-500'
                    }`}>
                      {status}
                    </p>
                  )}
                </div>

                <div className="border-t border-gray-100 px-5 py-4 sm:px-6 flex gap-3">
                  <button
                    onClick={() => { setStep('cart'); setStatus(''); }}
                    disabled={processing}
                    className="flex-1 border border-gray-200 py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={handlePayment}
                    disabled={processing}
                    className="flex-1 bg-gray-900 py-3.5 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-gray-800 disabled:opacity-60"
                  >
                    {processing ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 size={15} className="animate-spin" />
                        Processing…
                      </span>
                    ) : (
                      `Pay ${displayTotal}`
                    )}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
