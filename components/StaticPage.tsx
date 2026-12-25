import Link from 'next/link';
import type { ReactNode } from 'react';
import AdBanner, { AdSlot } from './AdBanner';

export default function StaticPage({
  crumb,
  children,
}: {
  crumb: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="page-hero" style={{ paddingTop: 26, paddingBottom: 26 }}>
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> <span>/</span> <span>{crumb}</span>
          </nav>
        </div>
      </div>
      <section style={{ paddingTop: 28 }}>
        <div className="wrap">
          <div style={{ marginBottom: 20 }}>
            <AdSlot kind="leaderboard" />
          </div>
          <div className="content content-card">{children}</div>
          <div style={{ marginTop: 28 }}>
            <AdBanner />
          </div>
        </div>
      </section>
    </>
  );
}
