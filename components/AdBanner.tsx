'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Adsterra ads — every unit, both websites (adult ads OFF everywhere).
 *
 * Hostname decides which website's units load: debtvia.web.app (and its
 * firebaseapp.com twin) uses the web.app set; every other host
 * (debtvia.vercel.app, localhost, previews) uses the vercel set.
 * Full IDs/keys/codes are saved in README "Adsterra advertising".
 *
 * Native Banner: Adsterra's issued script + container div, lazy-loaded
 * once when the slot nears the viewport. One native slot per page.
 * Banners: each unit runs inside its own srcdoc iframe so the global
 * `atOptions` of one unit can never clash with another on the page.
 */
type BannerUnit = { id: number; key: string; width: number; height: number };
type AdSet = {
  native: { id: number; key: string };
  railLeft: BannerUnit; // 160x600
  railRight: BannerUnit; // 160x300
  leaderboard: BannerUnit; // 728x90
  box: BannerUnit; // 300x250
};

const VERCEL_SET: AdSet = {
  native: { id: 33073077, key: '0e5b645a5ca13339f0744afec7a76993' },
  railLeft: { id: 33074072, key: '9fa743ddfb100f7b6bd5acfebba13828', width: 160, height: 600 },
  railRight: { id: 33074073, key: '65484fb476319e1af213e3e38873c851', width: 160, height: 300 },
  leaderboard: { id: 33074074, key: '942f406d395d13fdaa56d0b04881d69a', width: 728, height: 90 },
  box: { id: 33074075, key: '2bd5bc0c6f18a5d898a81a3592539d44', width: 300, height: 250 },
};

const WEBAPP_SET: AdSet = {
  native: { id: 33074033, key: '94c3bfd61839d445ae3843c436735530' },
  railLeft: { id: 33074208, key: 'a57a4f9a4b82cbc8914615f0bc0f03f7', width: 160, height: 600 },
  railRight: { id: 33074209, key: '9dbefc71811a84842cc2146921999026', width: 160, height: 300 },
  leaderboard: { id: 33074210, key: 'ddbeb2095febf26ffc30f9554dc83e23', width: 728, height: 90 },
  box: { id: 33074211, key: '1145b964c228c04b4010bfb964b8ad28', width: 300, height: 250 },
};

function currentSet(): AdSet {
  const host = window.location.hostname;
  return host === 'debtvia.web.app' || host === 'debtvia.firebaseapp.com'
    ? WEBAPP_SET
    : VERCEL_SET;
}

export type AdKind = 'native' | 'leaderboard' | 'box';

/** Run `load` once, when the element nears the viewport (and, when a
 *  media query is given, only while that query matches). */
function useLazyLoad(
  ref: React.RefObject<HTMLElement | null>,
  load: () => void,
  media?: string,
) {
  const loaded = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || loaded.current) return;
    let io: IntersectionObserver | null = null;
    let mq: MediaQueryList | null = null;
    const tryLoad = () => {
      if (loaded.current) return;
      if (media && !window.matchMedia(media).matches) return;
      loaded.current = true;
      io?.disconnect();
      load();
    };
    if (media) {
      mq = window.matchMedia(media);
      mq.addEventListener('change', tryLoad);
    }
    if (!('IntersectionObserver' in window)) {
      tryLoad();
    } else {
      io = new IntersectionObserver(
        (entries) => { if (entries.some((e) => e.isIntersecting)) tryLoad(); },
        { rootMargin: '400px 0px' },
      );
      io.observe(el);
    }
    return () => { io?.disconnect(); mq?.removeEventListener('change', tryLoad); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function NativeSlot() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [containerId, setContainerId] = useState<string | null>(null);
  useLazyLoad(boxRef, () => {
    const box = boxRef.current;
    if (!box) return;
    const { key } = currentSet().native;
    setContainerId(`container-${key}`);
    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = `https://bauval.org/21/${key}`;
    // Keep Adsterra's issued order: script immediately before its container.
    requestAnimationFrame(() => box.insertBefore(script, box.firstChild));
  });
  return (
    <aside className="ad-slot" aria-label="Advertisement">
      <div className="ad-slot-box" ref={boxRef}>
        {containerId && <div id={containerId} />}
      </div>
    </aside>
  );
}

function BannerSlot({ unit, className }: { unit: keyof Omit<AdSet, 'native'>; className: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [srcDoc, setSrcDoc] = useState<string | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  // Leaderboard (728 wide) never loads on small screens — the native and
  // box slots already cover mobile, and a second 300x250 would duplicate
  // the box unit on the same page.
  const media = unit === 'leaderboard' ? '(min-width: 760px)' : undefined;
  useLazyLoad(boxRef, () => {
    const u = currentSet()[unit];
    setSize({ width: u.width, height: u.height });
    setSrcDoc(
      '<!doctype html><html><head><meta charset="utf-8"></head>' +
      '<body style="margin:0;padding:0;overflow:hidden">' +
      `<script>atOptions={'key':'${u.key}','format':'iframe','height':${u.height},'width':${u.width},'params':{}};</script>` +
      `<script src="https://bauval.org/22/${u.key}"></script>` +
      '</body></html>',
    );
  }, media);
  return (
    <aside className={`ad-slot ${className}`} aria-label="Advertisement">
      <div className="ad-slot-box ad-banner-box" ref={boxRef}>
        {srcDoc && size && (
          <iframe
            title="Advertisement"
            srcDoc={srcDoc}
            width={size.width}
            height={size.height}
            scrolling="no"
            style={{ border: 0, display: 'block', maxWidth: '100%' }}
          />
        )}
      </div>
    </aside>
  );
}

export function AdSlot({ kind }: { kind: AdKind }) {
  if (kind === 'native') return <NativeSlot />;
  if (kind === 'leaderboard') return <BannerSlot unit="leaderboard" className="ad-leaderboard" />;
  return <BannerSlot unit="box" className="ad-box" />;
}

/** Desktop side rails: sticky in the side margins of very wide screens
 *  only (>=1580px, so the 1200px container is never touched or
 *  overlapped), confined to the content shell between header and
 *  footer. They start below the page hero section entirely (home
 *  .hero, other pages .page-hero) and stick 220px below the viewport
 *  top, so they never appear beside the header or hero. Below that
 *  width they render nothing and never load. */
export function AdRails() {
  const pathname = usePathname();
  // Position the rail columns just below the hero, and near the
  // footer clip the sticky rail so its visible part always starts at
  // least 220px below the viewport top and ends above the footer.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const shell = document.querySelector<HTMLElement>('.content-shell');
      const hero = document.querySelector<HTMLElement>('main .hero, main .page-hero')
        ?? (document.querySelector<HTMLElement>('main')?.firstElementChild as HTMLElement | null);
      if (shell && hero) {
        const top = Math.round(hero.getBoundingClientRect().bottom - shell.getBoundingClientRect().top + 24);
        document.querySelectorAll<HTMLElement>('.ad-rail').forEach((rail) => {
          rail.style.top = `${Math.max(0, top)}px`;
        });
      }
      const footerTop = document.querySelector<HTMLElement>('.site-footer')?.getBoundingClientRect().top;
      document.querySelectorAll<HTMLElement>('.ad-rail .ad-slot').forEach((slot) => {
        const rect = slot.getBoundingClientRect();
        const clipTop = Math.max(0, 220 - rect.top);
        const clipBottom = footerTop === undefined ? 0 : Math.max(0, rect.bottom - footerTop);
        slot.style.clipPath = clipTop > 0 || clipBottom > 0
          ? `inset(${clipTop}px 0 ${clipBottom}px 0)`
          : '';
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // Hero height can change after fonts load or on route change.
    let ro: ResizeObserver | null = null;
    const heroEl = document.querySelector<HTMLElement>('main .hero, main .page-hero');
    if (heroEl && 'ResizeObserver' in window) {
      ro = new ResizeObserver(onScroll);
      ro.observe(heroEl);
    }
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);
  return (
    <>
      <div className="ad-rail ad-rail-left">
        <BannerSlot unit="railLeft" className="ad-rail-slot" />
      </div>
      <div className="ad-rail ad-rail-right">
        <BannerSlot unit="railRight" className="ad-rail-slot" />
      </div>
    </>
  );
}

export default function AdBanner() {
  return <NativeSlot />;
}
