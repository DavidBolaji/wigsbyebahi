'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ProductCard } from './ProductCard';
import { ProductSkeleton } from './ProductSkeleton';

interface ProductItem {
  id: string;
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  stock: number;
  isFeatured: boolean;
  category: { name: string };
}

interface InfiniteProductListProps {
  initialProducts: ProductItem[];
  initialHasMore: boolean;
}

const LIMIT = 8;

export function InfiniteProductList({ initialProducts, initialHasMore }: InfiniteProductListProps) {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [filtering, setFiltering] = useState(false);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const pageRef = useRef(1);
  const hasMoreRef = useRef(initialHasMore);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    let cancelled = false;
    setFiltering(true);
    pageRef.current = 1;
    hasMoreRef.current = false;

    const params = new URLSearchParams(searchParams.toString());
    params.set('page', '1');
    params.set('limit', String(LIMIT));

    fetch(`/api/products?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const items: ProductItem[] = data.items.map((p: any) => ({ ...p, price: String(p.price) }));
        setProducts(items);
        const more = 1 < data.totalPages;
        hasMoreRef.current = more;
        setHasMore(more);
      })
      .catch(() => { if (!cancelled) setProducts([]); })
      .finally(() => { if (!cancelled) setFiltering(false); });

    return () => { cancelled = true; };
  }, [searchParams]);

  const loadMore = async () => {
    if (loadingRef.current || !hasMoreRef.current) return;
    loadingRef.current = true;
    setLoading(true);

    const nextPage = pageRef.current + 1;
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(nextPage));
    params.set('limit', String(LIMIT));

    try {
      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        const newItems: ProductItem[] = data.items.map((p: any) => ({ ...p, price: String(p.price) }));
        setProducts((prev) => [...prev, ...newItems]);
        pageRef.current = nextPage;
        const more = nextPage < data.totalPages;
        hasMoreRef.current = more;
        setHasMore(more);
      }
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  };

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) loadMore(); },
      { rootMargin: '300px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (filtering) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: LIMIT }).map((_, i) => <ProductSkeleton key={i} />)}
      </div>
    );
  }

  if (products.length === 0 && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-lg font-semibold text-gray-700">No products found</p>
        <p className="mt-2 text-sm text-gray-400">Try adjusting or clearing your filters.</p>
      </div>
    );
  }

  return (
    <div>
      <motion.div
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.06 } } }}
      >
        {products.map((product) => (
          <ProductCard
            key={product.id}
            id={product.id}
            name={product.name}
            categoryName={product.category.name}
            description={product.description}
            price={product.price}
            imageUrl={product.imageUrl}
            isFeatured={product.isFeatured}
            stock={product.stock}
          />
        ))}
        {loading && Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={`sk-${i}`} />)}
      </motion.div>

      <div ref={sentinelRef} className="h-1" />

      {!hasMore && products.length > 0 && !loading && (
        <p className="mt-10 text-center text-xs uppercase tracking-[0.3em] text-gray-300">
          — End of Collection —
        </p>
      )}
    </div>
  );
}
