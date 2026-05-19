'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronUp } from 'lucide-react';
import { CURRENCIES, useCurrencyStore } from '@/hooks/use-currency';

export function CurrencyFloat() {
  const selectedCode = useCurrencyStore((s) => s.selectedCode);
  const setCurrency = useCurrencyStore((s) => s.setCurrency);
  const getCurrency = useCurrencyStore((s) => s.getCurrency);

  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Avoid SSR mismatch — don't render until mounted
  if (!mounted) return null;

  const current = getCurrency();

  return (
    <div
      ref={containerRef}
      className="fixed bottom-6 right-4 z-50 sm:bottom-8 sm:right-6 flex flex-col items-end gap-2"
    >
      {/* Options panel — slides up above the pill */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="w-52 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
          >
            <div className="border-b border-gray-100 px-4 py-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gray-400">
                Select Currency
              </p>
            </div>

            <div className="py-1">
              {CURRENCIES.map((currency) => {
                const isSelected = selectedCode === currency.code;
                return (
                  <button
                    key={currency.code}
                    onClick={() => {
                      setCurrency(currency.code);
                      setIsOpen(false);
                      // Reload so every price on the page reflects the new currency immediately
                      window.location.reload();
                    }}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-gray-50 ${
                      isSelected ? 'bg-brand-50' : ''
                    }`}
                  >
                    <span className="w-7 shrink-0 font-mono text-sm font-medium text-gray-700">
                      {currency.symbol}
                    </span>
                    <span
                      className={`font-semibold ${isSelected ? 'text-brand-700' : 'text-gray-800'}`}
                    >
                      {currency.code}
                    </span>
                    <span className="ml-auto text-xs text-gray-400">
                      {currency.name.split(' ')[0]}
                    </span>
                    {isSelected && (
                      <Check size={13} className="shrink-0 text-brand-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pill trigger */}
      <button
        onClick={() => setIsOpen((p) => !p)}
        className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 shadow-lg transition-all hover:border-brand-300 hover:shadow-xl active:scale-95"
        aria-label="Change currency"
        aria-expanded={isOpen}
      >
        <span className="font-mono text-sm font-semibold text-gray-800">{current.symbol}</span>
        <span className="text-sm font-semibold text-gray-800">{current.code}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex items-center"
        >
          <ChevronUp size={14} className="text-gray-500" />
        </motion.span>
      </button>
    </div>
  );
}
