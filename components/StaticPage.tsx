import Link from 'next/link';
import type { ReactNode } from 'react';

export default function StaticPage({
  crumb,
  children,
}: {
  crumb: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="page-hero" style={{ paddingBottom: 56 }}>
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> <span>/</span> <span>{crumb}</span>
          </nav>
        </div>
      </div>
      <section style={{ paddingTop: 44 }}>
        <div className="wrap">
          <div className="content content-card">{children}</div>
        </div>
      </section>
    </>
  );
}
