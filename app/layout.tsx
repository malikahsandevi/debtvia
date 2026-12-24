import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { BRAND, SITE_URL, TAGLINE } from '@/lib/site';
import AuthProvider from '@/components/AuthProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { AdRails } from '@/components/AdBanner';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const display = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
  weight: ['500', '600', '700'],
});

export const viewport: Viewport = { themeColor: '#0a1c34' };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${BRAND} — Loan & Debt Payoff Calculators`,
  description:
    'Free loan and debt payoff calculators: credit card payoff, debt snowball & avalanche, mortgage extra payment, refinance break-even, amortization and more. Instant, private, no sign-up.',
  icons: { icon: [{ url: '/assets/favicon.svg', type: 'image/svg+xml' }] },
  openGraph: {
    type: 'website',
    siteName: BRAND,
    title: `${BRAND} — Loan & Debt Payoff Calculators`,
    description: TAGLINE,
    url: `${SITE_URL}/`,
    locale: 'en_US',
    images: [{ url: `${SITE_URL}/assets/og.png`, width: 1200, height: 630, alt: `${BRAND} — ${TAGLINE}` }],
  },
  twitter: { card: 'summary_large_image', title: `${BRAND} — Loan & Debt Payoff Calculators`, images: [`${SITE_URL}/assets/og.png`] },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <body>
        <AuthProvider>
          <Header />
          {/* Rails live inside this content shell (between header and
              footer) so they can never run over either one. */}
          <div className="content-shell">
            <AdRails />
            <main>{children}</main>
          </div>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
