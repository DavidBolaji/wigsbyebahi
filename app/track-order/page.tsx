import { Metadata } from 'next';
import { AnnouncementBar } from '@/components/AnnouncementBar';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { OrderTracker } from '@/components/OrderTracker';
import { prisma } from '@/lib/prismadb';

export const metadata: Metadata = {
  title: 'Track My Order — Wigs by Ebahi',
  description: 'Enter your email address to view all orders placed with Wigs by Ebahi.',
};

export default async function TrackOrderPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });

  return (
    <>
      <div className="sticky top-0 z-40">
        <AnnouncementBar />
        <Header categories={categories} />
      </div>

      <main className="min-h-screen bg-gray-50 py-12 sm:py-16">
        <div className="container max-w-2xl">
          <div className="mb-10 text-center">
            <p className="text-[11px] uppercase tracking-[0.4em] text-brand-500">Wigs by Ebahi</p>
            <h1 className="mt-2 text-2xl font-bold uppercase tracking-widest text-gray-900 sm:text-3xl">
              Track My Order
            </h1>
            <p className="mt-3 text-sm text-gray-500">
              Enter the email address you used at checkout to see all your orders.
            </p>
          </div>

          <OrderTracker />
        </div>
      </main>

      <Footer />
      <CartDrawer />
    </>
  );
}
