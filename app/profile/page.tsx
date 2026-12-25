import AdBanner, { AdSlot } from '@/components/AdBanner';
import { CALCULATORS } from '@/lib/content';
import CalcCard from '@/components/CalcCard';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import ProfileClient from '@/components/ProfileClient';

// Private account page — never index it.
export const metadata: Metadata = {
  ...pageMetadata({
    title: `Your Profile | ${BRAND}`,
    meta: 'Your Debtvia account profile, saved calculations and account settings.',
    path: '/profile/',
  }),
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return (
    <>
      <div className="page-hero" style={{ paddingBottom: 56 }}>
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> <span>/</span> <span>Profile</span>
          </nav>
          <h1>Your profile</h1>
          <p className="lead">
            Your account, saved calculations and settings — private, and only visible to you.
          </p>
        </div>
      </div>
      <section style={{ paddingTop: 44 }}>
        <div className="wrap">
          <div style={{ marginBottom: 28 }}>
            <AdSlot kind="leaderboard" />
          </div>
          <ProfileClient />
          <div style={{ marginTop: 28 }}>
            <AdSlot kind="box" />
          </div>
          <section style={{ padding: '44px 0 0' }}>
            <div className="section-head"><span className="kicker">Keep going</span><h2>Popular calculators</h2></div>
            <div className="related-grid">
              {CALCULATORS.slice(0, 3).map((c) => (
                <CalcCard key={c.slug} calc={c} />
              ))}
            </div>
          </section>
          <div style={{ marginTop: 36 }}>
            <AdBanner />
          </div>
        </div>
      </section>
    </>
  );
}
