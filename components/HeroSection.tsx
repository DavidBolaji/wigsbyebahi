'use client';

import { motion } from 'framer-motion';

export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden bg-gray-900"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1920&q=80')",
        backgroundSize: 'cover',
        backgroundPosition: 'center 20%',
      }}
    >
      {/* Gradient overlay — lighter so image shows through */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />

      <div className="container relative flex min-h-[55vh] flex-col justify-center py-20 sm:min-h-[60vh] lg:min-h-[65vh]">
        <div className="max-w-lg">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-4 text-[11px] uppercase tracking-[0.5em] text-white/70"
          >
            Premium Wigs Collection
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-heading text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl"
          >
            Your Crown,<br />Your Story.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-5 max-w-sm text-sm leading-7 text-white/75 sm:text-base"
          >
            Discover premium lace front wigs, bob cuts, curly and straight styles — crafted to perfection.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <a
              href="#products"
              className="border border-white bg-white px-7 py-3 text-sm font-semibold uppercase tracking-widest text-gray-900 transition hover:bg-gray-100"
            >
              Shop Now
            </a>
            <a
              href="#categories"
              className="border border-white/50 px-7 py-3 text-sm font-semibold uppercase tracking-widest text-white transition hover:border-white hover:bg-white/10"
            >
              Browse Styles
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
