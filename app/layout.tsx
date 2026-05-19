import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import Script from 'next/script';
import { CurrencyFloat } from '@/components/CurrencyFloat';
import './globals.css';

const heading = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-heading',
  display: 'swap',
});

const sans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Wigs by Ebahi — Premium Quality Wigs',
  description:
    'Discover our curated collection of premium lace front wigs, bob wigs, curly wigs, and more. Shop now and pay securely with Flutterwave.',
  metadataBase: new URL('https://wigsbyebahi.com'),
  keywords: ['wigs', 'lace front wigs', 'human hair wigs', 'bob wigs', 'wigs by ebahi', 'nigeria wigs'],
  openGraph: {
    title: 'Wigs by Ebahi — Premium Quality Wigs',
    description: 'Shop premium wigs with secure online payment.',
    type: 'website',
    locale: 'en_NG',
    siteName: 'Wigs by Ebahi',
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${heading.variable} ${sans.variable}`}>
      <body>
        {children}
        <CurrencyFloat />
        <Toaster position="bottom-right" richColors closeButton />
        <Script src="https://checkout.flutterwave.com/v3.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
