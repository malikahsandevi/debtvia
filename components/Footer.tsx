'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { CALCULATORS } from '@/lib/content';
import { BRAND, UPDATED } from '@/lib/site';
import { LogoMark } from './icons';

export default function Footer() {
  const { t, calcName } = useI18n();
  const popular = CALCULATORS.filter((c) => c.popular).slice(0, 5);
  const more = CALCULATORS.filter((c) => !popular.includes(c));
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="logo" href="/" style={{ marginBottom: 14 }}>
              <LogoMark />
              <span>{BRAND}</span>
            </Link>
            <p>
              {t('heroLead')}
            </p>
            <span className="footer-note">{t('freeInstant')}</span>
          </div>
          <div>
            <h3>{t('popular')}</h3>
            {popular.map((c) => (
              <Link key={c.slug} href={`/calculators/${c.slug}/`}>{calcName(c.slug, c.name)}</Link>
            ))}
          </div>
          <div>
            <h3>{t('moreCalculators')}</h3>
            {more.map((c) => (
              <Link key={c.slug} href={`/calculators/${c.slug}/`}>{calcName(c.slug, c.name)}</Link>
            ))}
          </div>
          <div>
            <h3>{t('company')}</h3>
            <Link href="/about/">{t('about')}</Link>
            <Link href="/profile/">{t('profile')}</Link>
            <Link href="/saved/">{t('saved')}</Link>
            <Link href="/contact/">{t('contact')}</Link>
            <Link href="/methodology/">{t('methodology')}</Link>
            <Link href="/privacy-policy/">{t('privacy')}</Link>
            <Link href="/terms/">{t('terms')}</Link>
            <Link href="/disclaimer/">{t('disclaimer')}</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 {BRAND}. Calculators are educational estimates, not financial advice.</span>
          <span>Last updated {UPDATED}</span>
        </div>
      </div>
    </footer>
  );
}
