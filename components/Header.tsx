'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Search, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Logo } from './Logo';
import { useCartStore } from '@/hooks/use-cart';

interface HeaderProps {
  categories: { id: string; name: string }[];
  activeCategory?: string;
  isNew?: boolean;
}

export function Header({ categories, activeCategory, isNew }: HeaderProps) {
  const items = useCartStore((s) => s.items);
  const setOpen = useCartStore((s) => s.setOpen);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const router = useRouter();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '/', active: !activeCategory && !isNew },
    { label: 'New Arrivals', href: '/?new=1', active: !!isNew },
    ...categories.map((cat) => ({
      label: cat.name,
      href: `/?category=${encodeURIComponent(cat.name)}`,
      active: activeCategory === cat.name,
    })),
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQ.trim()) {
      router.push(`/?q=${encodeURIComponent(searchQ.trim())}`);
      setSearchOpen(false);
      setSearchQ('');
    }
  };

  return (
    <header className={`bg-white transition-shadow duration-200 ${scrolled ? 'shadow-sm' : 'border-b border-gray-100'}`}>

      {/* ── Search bar overlay ── */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute inset-x-0 top-0 z-50 bg-white px-4 py-3 shadow-lg border-b border-gray-200"
          >
            <form onSubmit={handleSearch} className="container flex items-center gap-3">
              <Search size={16} className="shrink-0 text-gray-400" />
              <input
                autoFocus
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search wigs…"
                className="flex-1 text-sm text-gray-900 outline-none placeholder:text-gray-400"
              />
              <button
                type="button"
                onClick={() => { setSearchOpen(false); setSearchQ(''); }}
                className="text-gray-400 hover:text-gray-700 transition"
              >
                <X size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main bar ── */}
      <div className="container flex items-center justify-between gap-4 py-3 sm:py-4">

        {/* Logo */}
        <Logo />

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative text-[13px] tracking-wide transition-colors pb-0.5
                after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-gray-900 after:transition-transform after:duration-200 hover:text-gray-900 hover:after:scale-x-100
                ${link.active ? 'font-semibold text-gray-900 after:scale-x-100' : 'font-normal text-gray-500'}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Search */}
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:text-gray-900"
          >
            <Search size={18} />
          </button>

          {/* Cart */}
          <button
            onClick={() => setOpen(true)}
            aria-label="Open cart"
            className="relative flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-gray-700 transition hover:text-gray-900"
          >
            <ShoppingBag size={18} />
            <span className="hidden sm:inline text-sm">Bag</span>
            {totalItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-[9px] font-bold text-white">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </button>

          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen((p) => !p)}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:text-gray-900 lg:hidden"
          >
            {menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {/* ── Mobile menu ── */}
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            key="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-gray-100 bg-white lg:hidden"
          >
            <div className="container py-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 py-3 text-sm transition-colors border-b border-gray-50 last:border-0
                    ${link.active ? 'font-semibold text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  {link.active && <span className="h-1 w-1 rounded-full bg-brand-600 shrink-0" />}
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
