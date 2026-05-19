import Link from 'next/link';
import { Instagram, Facebook, MessageCircle, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-gray-950 text-gray-400">
      <div className="container py-14 grid grid-cols-2 gap-8 sm:grid-cols-2 lg:grid-cols-4">

        {/* Brand */}
        <div className="col-span-2 sm:col-span-2 lg:col-span-1 space-y-5">
          <div>
            <span className="font-heading text-2xl font-semibold text-white">
              Wigs <span className="text-brand-400">by Ebahi</span>
            </span>
            <p className="mt-2 text-[11px] uppercase tracking-[0.3em] text-gray-600">Premium Quality Wigs</p>
          </div>
          <p className="text-sm leading-relaxed">
            Premium quality wigs for every occasion. Your crown, your story — crafted with love.
          </p>
          <div className="flex gap-4">
            <a href="#" aria-label="Instagram" className="transition hover:text-white"><Instagram size={18} /></a>
            <a href="#" aria-label="Facebook" className="transition hover:text-white"><Facebook size={18} /></a>
            <a href="#" aria-label="WhatsApp" className="transition hover:text-white"><MessageCircle size={18} /></a>
          </div>
        </div>

        {/* Company */}
        <div className="space-y-4">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-white">Company</h3>
          <ul className="space-y-2.5 text-sm">
            {['About Us', 'Contact Us'].map((item) => (
              <li key={item}><a href="#" className="transition hover:text-white">{item}</a></li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div className="space-y-4">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-white">Support</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/track-order" className="transition hover:text-white">My Orders</Link></li>
            <li><Link href="/track-order" className="transition hover:text-white">Order Tracking</Link></li>
            {['FAQs', 'Wig Care Guide', 'Shipping Info'].map((item) => (
              <li key={item}><a href="#" className="transition hover:text-white">{item}</a></li>
            ))}
          </ul>
        </div>

        {/* Policies + Secure checkout */}
        <div className="space-y-4">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] text-white">Policies</h3>
          <ul className="space-y-2.5 text-sm">
            {['Privacy Policy', 'Refund Policy', 'Terms & Conditions', 'Cookie Policy'].map((item) => (
              <li key={item}><a href="#" className="transition hover:text-white">{item}</a></li>
            ))}
          </ul>

          {/* Secure checkout badge */}
          <div className="mt-5 rounded-lg border border-gray-800 bg-gray-900 p-3.5">
            <div className="flex items-center gap-2 mb-1.5">
              <ShieldCheck size={16} className="text-brand-400 shrink-0" />
              <p className="text-xs font-semibold text-white">Secure Checkout</p>
            </div>
            <p className="text-xs leading-relaxed text-gray-500">
              256-bit SSL encryption via Flutterwave. Your payment is always protected.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-800">
        <div className="container py-5 flex flex-col items-center justify-between gap-2 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} Wigs by Ebahi. All rights reserved.</p>
          <p className="text-gray-600">
            Payments powered by{' '}
            <span className="font-semibold text-brand-400">Flutterwave</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
