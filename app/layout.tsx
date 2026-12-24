import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import { BRAND, SITE_URL, TAGLINE } from '@/lib/site';
import AuthProvider from '@/components/AuthProvider';
import { I18nProvider } from '@/lib/i18n';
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
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${display.variable}`}>
      <head>
        {/* Google Tag Manager — container GTM-5QCSC69D (one tag only, every page) */}
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-5QCSC69D" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());`,
          }}
        />
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5QCSC69D"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('debtvia-theme')||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';document.documentElement.dataset.accent=localStorage.getItem('debtvia-accent')||'debtvia';var l=localStorage.getItem('debtvia-lang');if(l){document.documentElement.lang=l;if(['ar','ur','fa','he'].includes(l))document.documentElement.dir='rtl';}}catch(e){}})();` }} />
        <I18nProvider>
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
        </I18nProvider>
      </body>
    </html>
  );
}
