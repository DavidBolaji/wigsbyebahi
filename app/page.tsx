import { Suspense } from 'react';
import { AnnouncementBar } from '@/components/AnnouncementBar';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { CategoryGrid } from '@/components/CategoryGrid';
import { FilterBar } from '@/components/FilterBar';
import { InfiniteProductList } from '@/components/InfiniteProductList';
import { ProductSkeleton } from '@/components/ProductSkeleton';
import { CartDrawer } from '@/components/CartDrawer';
import { Footer } from '@/components/Footer';
import { prisma } from '@/lib/prismadb';

export const metadata = {
  title: 'Wigs by Ebahi — Premium Quality Wigs',
  description:
    'Shop our curated collection of premium lace front wigs, bob wigs, curly wigs, and more. Secure online payment with Flutterwave.',
};

interface HomeSearchParams {
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  q?: string;
  new?: string;
}

const LIMIT = 8;

export default async function HomePage({ searchParams }: { searchParams: HomeSearchParams }) {
  const categoryFilter = searchParams.category?.trim() ?? '';
  const searchQuery = searchParams.q?.trim() ?? '';
  const isNew = searchParams.new === '1';
  const minPrice =
    searchParams.minPrice && searchParams.minPrice !== '' ? Number(searchParams.minPrice) : undefined;
  const maxPrice =
    searchParams.maxPrice && searchParams.maxPrice !== '' ? Number(searchParams.maxPrice) : undefined;

  const [categories, priceRange] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.product.aggregate({ _min: { price: true }, _max: { price: true } }),
  ]);

  const andFilters: any[] = [];
  if (categoryFilter) andFilters.push({ category: { name: categoryFilter } });
  if (minPrice !== undefined && !Number.isNaN(minPrice)) andFilters.push({ price: { gte: minPrice } });
  if (maxPrice !== undefined && !Number.isNaN(maxPrice)) andFilters.push({ price: { lte: maxPrice } });
  if (searchQuery) {
    andFilters.push({
      OR: [
        { name: { contains: searchQuery, mode: 'insensitive' } },
        { description: { contains: searchQuery, mode: 'insensitive' } },
      ],
    });
  }
  if (isNew) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 3);
    andFilters.push({ createdAt: { gte: cutoff } });
  }

  const where = andFilters.length ? { AND: andFilters } : {};

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      take: LIMIT,
      orderBy: { createdAt: 'desc' },
      include: { category: true },
    }),
    prisma.product.count({ where }),
  ]);

  const totalPages = Math.ceil(total / LIMIT);
  const normalizedProducts = products.map((p) => ({ ...p, price: p.price.toString() }));

  const currentFilters = {
    category: categoryFilter,
    q: searchQuery,
    minPrice: minPrice !== undefined && !Number.isNaN(minPrice) ? String(minPrice) : '',
    maxPrice: maxPrice !== undefined && !Number.isNaN(maxPrice) ? String(maxPrice) : '',
  };

  const sectionHeading = isNew
    ? 'NEW ARRIVALS'
    : searchQuery
    ? `Results for "${searchQuery}"`
    : categoryFilter
    ? categoryFilter.toUpperCase()
    : 'BEST SELLERS';

  const isFiltering = !!(categoryFilter || searchQuery || minPrice !== undefined || maxPrice !== undefined || isNew);

  return (
    <>
      {/* Sticky header block */}
      <div className="sticky top-0 z-40">
        <AnnouncementBar />
        <Header categories={categories} activeCategory={categoryFilter || undefined} isNew={isNew} />
        <div className="border-t border-gray-100 bg-white/95 backdrop-blur-sm shadow-sm">
          <div className="container py-3">
            <FilterBar
              categories={categories}
              currentFilters={currentFilters}
              globalMin={priceRange._min?.price?.toString() ?? ''}
              globalMax={priceRange._max?.price?.toString() ?? ''}
            />
          </div>
        </div>
      </div>

      <main className="min-h-screen bg-white pb-16">
        {/* Hero — only show when not actively filtering */}
        {!isFiltering && <HeroSection />}

        {/* Category tiles — only on home page without active filters */}
        {!isFiltering && categories.length > 0 && (
          <CategoryGrid categories={categories} />
        )}

        {/* Products section */}
        <div id="products" className="container py-10 sm:py-12">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-lg font-bold uppercase tracking-widest text-gray-900 sm:text-xl">
              {sectionHeading}
            </h2>
            {total > 0 && (
              <span className="text-xs font-semibold uppercase tracking-widest text-gray-400 hidden sm:block">
                {total} style{total !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          <Suspense
            fallback={
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: LIMIT }).map((_, i) => <ProductSkeleton key={i} />)}
              </div>
            }
          >
            <InfiniteProductList
              initialProducts={normalizedProducts}
              initialHasMore={totalPages > 1}
            />
          </Suspense>
        </div>
      </main>

      <Footer />
      <CartDrawer />
    </>
  );
}
