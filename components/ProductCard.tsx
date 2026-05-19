'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Eye, X, Star, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '@/hooks/use-cart';
import { useCurrencyStore } from '@/hooks/use-currency';

interface ProductCardProps {
  id: string;
  name: string;
  categoryName: string;
  description: string;
  price: string;
  imageUrl: string;
  isFeatured: boolean;
  stock: number;
}

export function ProductCard({
  id, name, categoryName, description, price, imageUrl, isFeatured, stock,
}: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const format = useCurrencyStore((s) => s.format);

  const outOfStock = stock === 0;
  const [zoomed, setZoomed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const displayPrice = mounted
    ? format(Number(price))
    : `₦${Number(price).toLocaleString('en-NG')}`;

  const handleAddToCart = () => {
    if (outOfStock) return;
    addItem({ productId: id, name, price: Number(price), imageUrl });
    toast.success(`Added to cart`);
  };

  return (
    <>
      <motion.article
        layout
        variants={{
          hidden: { opacity: 0, y: 16 },
          show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: 'easeOut' } },
        }}
        className="group relative bg-white"
      >
        {/* ── Image ── */}
        <div className="relative aspect-square overflow-hidden bg-gray-100">
          <img
            src={imageUrl}
            alt={name}
            className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
              outOfStock ? 'opacity-60' : ''
            }`}
          />

          {/* Hover overlay — quick view */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-all duration-300 group-hover:bg-black/15">
            <button
              onClick={() => setZoomed(true)}
              className="flex translate-y-2 items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-gray-900 opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-gray-50"
            >
              <Eye size={13} />
              Quick View
            </button>
          </div>

          {/* Badges */}
          {isFeatured && !outOfStock && (
            <span className="absolute left-2.5 top-2.5 rounded bg-red-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Hot
            </span>
          )}
          {outOfStock && (
            <span className="absolute left-2.5 top-2.5 rounded bg-gray-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Sold Out
            </span>
          )}

          {/* Wishlist icon — top-right on hover */}
          <button
            onClick={handleAddToCart}
            disabled={outOfStock}
            aria-label="Add to cart"
            className="absolute right-2.5 top-2.5 flex h-8 w-8 translate-y-1 items-center justify-center rounded-full bg-white opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-gray-50 disabled:opacity-0"
          >
            <ShoppingBag size={13} className="text-gray-700" />
          </button>
        </div>

        {/* ── Info ── */}
        <div className="pt-3 pb-1">
          {/* Category */}
          <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400">{categoryName}</p>

          {/* Name */}
          <h3 className="mt-1 text-sm font-medium leading-snug text-gray-900 line-clamp-2 sm:text-[15px]">
            {name}
          </h3>

          {/* Rating */}
          <div className="mt-1 flex items-center gap-1">
            <Star size={10} className="fill-amber-400 text-amber-400" />
            <span className="text-xs font-medium text-gray-700">4.9</span>
            <span className="text-xs text-gray-400">(24)</span>
          </div>

          {/* Price */}
          <p className="mt-2 text-sm font-bold text-gray-900 sm:text-base">{displayPrice}</p>

          {/* CTA button — always visible */}
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAddToCart}
            className={`mt-2.5 w-full border py-2.5 text-xs font-semibold uppercase tracking-widest transition-all duration-200 sm:py-2.5
              ${outOfStock
                ? 'cursor-not-allowed border-gray-200 text-gray-300'
                : 'border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white'
              }`}
          >
            {outOfStock ? 'Sold Out' : 'Add to Cart'}
          </button>
        </div>
      </motion.article>

      {/* Zoom / quick-view modal */}
      {zoomed && typeof window !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-4 sm:p-8"
            onClick={() => setZoomed(false)}
          >
            <button
              onClick={() => setZoomed(false)}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <X size={20} />
            </button>
            <div
              className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:flex-row"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={imageUrl}
                alt={name}
                className="aspect-square w-full object-cover sm:w-1/2"
              />
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-400">{categoryName}</p>
                  <h3 className="mt-2 font-heading text-2xl font-semibold text-gray-900">{name}</h3>
                  <div className="mt-2 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={13} className="fill-amber-400 text-amber-400" />
                    ))}
                    <span className="ml-1 text-xs text-gray-400">(24 reviews)</span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-gray-900">{displayPrice}</p>
                  <p className="mt-3 text-sm leading-relaxed text-gray-500 line-clamp-4">{description}</p>
                </div>
                <button
                  disabled={outOfStock}
                  onClick={() => { handleAddToCart(); setZoomed(false); }}
                  className={`mt-6 w-full border py-3.5 text-sm font-semibold uppercase tracking-widest transition-all
                    ${outOfStock
                      ? 'cursor-not-allowed border-gray-200 text-gray-300'
                      : 'border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white'
                    }`}
                >
                  {outOfStock ? 'Sold Out' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      }
    </>
  );
}
