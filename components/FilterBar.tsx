'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';

interface FilterBarProps {
  categories: { id: string; name: string }[];
  currentFilters: { category: string; q: string; minPrice: string; maxPrice: string };
  globalMin: string;
  globalMax: string;
}

export function FilterBar({ categories, currentFilters, globalMin, globalMax }: FilterBarProps) {
  const router = useRouter();
  const [q, setQ] = useState(currentFilters.q);
  const [category, setCategory] = useState(currentFilters.category);
  const [minPrice, setMinPrice] = useState(currentFilters.minPrice);
  const [maxPrice, setMaxPrice] = useState(currentFilters.maxPrice);

  const latest = useRef({ q, category, minPrice, maxPrice });
  latest.current = { q, category, minPrice, maxPrice };

  const isFirst = useRef(true);
  useEffect(() => { isFirst.current = false; }, []);

  useEffect(() => {
    setQ(currentFilters.q);
    setCategory(currentFilters.category);
    setMinPrice(currentFilters.minPrice);
    setMaxPrice(currentFilters.maxPrice);
  }, [currentFilters.q, currentFilters.category, currentFilters.minPrice, currentFilters.maxPrice]);

  const navigate = (overrides: Partial<typeof latest.current> = {}) => {
    const all = { ...latest.current, ...overrides };
    const params = new URLSearchParams();
    if (all.q) params.set('q', all.q);
    if (all.category) params.set('category', all.category);
    if (all.minPrice) params.set('minPrice', all.minPrice);
    if (all.maxPrice) params.set('maxPrice', all.maxPrice);
    router.push(params.size ? `/?${params}` : '/', { scroll: false });
  };

  useEffect(() => {
    if (isFirst.current) return;
    const t = setTimeout(() => navigate({ q }), 500);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isFirst.current) return;
    const t = setTimeout(() => navigate({ minPrice, maxPrice }), 800);
    return () => clearTimeout(t);
  }, [minPrice, maxPrice]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCategory = (value: string) => {
    setCategory(value);
    navigate({ category: value });
  };

  const handleClearAll = () => {
    setQ(''); setCategory(''); setMinPrice(''); setMaxPrice('');
    router.push('/', { scroll: false });
  };

  const hasActiveFilters = !!(q || category || minPrice || maxPrice);

  const baseInput = 'bg-transparent border-0 border-b border-gray-300 px-1 py-2 text-[13px] text-gray-700 focus:border-brand-500 focus:outline-none transition appearance-none';

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-4">
      {/* Category */}
      <select
        value={category}
        onChange={(e) => handleCategory(e.target.value)}
        className={`${baseInput} min-w-[160px] cursor-pointer`}
      >
        <option value="">All Styles</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.name}>{cat.name}</option>
        ))}
      </select>

      {/* Search */}
      <div className="relative flex-1 min-w-[130px]">
        <Search size={13} className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search wigs…"
          className={`${baseInput} w-full pl-5 pr-7`}
        />
        {q && (
          <button
            onClick={() => { setQ(''); navigate({ q: '' }); }}
            className="absolute right-1 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Price range */}
      <div className="flex items-center gap-2 shrink-0">
        <input
          type="number"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          placeholder="Min ₦"
          className={`${baseInput} w-20 sm:w-24`}
        />
        <span className="text-gray-300 text-xs">–</span>
        <input
          type="number"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max ₦"
          className={`${baseInput} w-20 sm:w-24`}
        />
      </div>

      {/* Clear */}
      {hasActiveFilters && (
        <button
          onClick={handleClearAll}
          className="flex items-center gap-1 border-b border-gray-300 pb-px text-[13px] text-gray-400 transition hover:border-brand-500 hover:text-brand-600 shrink-0"
        >
          <X size={13} />
          <span className="hidden sm:inline">Clear</span>
        </button>
      )}
    </div>
  );
}
