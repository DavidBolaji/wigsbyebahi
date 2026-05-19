'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

interface CategoryGridProps {
  categories: { id: string; name: string }[];
}

const CATEGORY_IMAGES: Record<string, string> = {
  'Lace Front Wigs':  'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
  'Bob Wigs':         'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
  'Curly Wigs':       'https://images.unsplash.com/photo-1594938298603-c8148c4b4028?auto=format&fit=crop&w=600&q=80',
  'Straight Wigs':    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
  'Braided Wigs':     'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=600&q=80',
  'Closure Wigs':     'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=600&q=80',
  'Blonde Wigs':      'https://images.unsplash.com/photo-1464863979621-258859e62245?auto=format&fit=crop&w=600&q=80',
  'Colored Wigs':     'https://images.unsplash.com/photo-1541535650810-10d26f5c2ab3?auto=format&fit=crop&w=600&q=80',
};

const FALLBACK = 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80';

export function CategoryGrid({ categories }: CategoryGridProps) {
  if (categories.length === 0) return null;

  return (
    <section id="categories" className="border-t border-gray-100 bg-white py-14 sm:py-16">
      <div className="container">
        {/* Section heading — wigsbygaga style */}
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-lg font-bold uppercase tracking-widest text-gray-900 sm:text-xl">
            Shop by Style
          </h2>
          <Link
            href="/"
            className="text-xs font-semibold uppercase tracking-widest text-gray-400 transition hover:text-gray-900"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
            >
              <Link
                href={`/?category=${encodeURIComponent(cat.name)}`}
                className="group block"
              >
                <div className="relative aspect-square overflow-hidden bg-gray-100">
                  <img
                    src={CATEGORY_IMAGES[cat.name] ?? FALLBACK}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/30" />
                </div>
                <p className="mt-2 text-center text-[11px] font-semibold uppercase tracking-widest text-gray-700 transition group-hover:text-brand-700">
                  {cat.name}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
