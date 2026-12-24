import Link from 'next/link';
import { CALCULATORS } from '@/lib/content';
import { BRAND, UPDATED } from '@/lib/site';
import { LogoMark } from './icons';

export default function Footer() {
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
              Free, accurate loan and debt payoff calculators. No sign-up, no sales pitch —
              just the math, shown openly.
            </p>
            <span className="footer-note">Runs in your browser — nothing is uploaded</span>
          </div>
          <div>
            <h3>Popular</h3>
            {popular.map((c) => (
              <Link key={c.slug} href={`/calculators/${c.slug}/`}>{c.name}</Link>
            ))}
          </div>
          <div>
            <h3>More calculators</h3>
            {more.map((c) => (
              <Link key={c.slug} href={`/calculators/${c.slug}/`}>{c.name}</Link>
            ))}
          </div>
          <div>
            <h3>Company</h3>
            <Link href="/about/">About</Link>
            <Link href="/profile/">Profile</Link>
            <Link href="/saved/">Saved calculations</Link>
            <Link href="/contact/">Contact</Link>
            <Link href="/methodology/">Methodology</Link>
            <Link href="/privacy-policy/">Privacy Policy</Link>
            <Link href="/terms/">Terms of Use</Link>
            <Link href="/disclaimer/">Disclaimer</Link>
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
