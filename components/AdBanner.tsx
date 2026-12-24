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
 *
 * Owner rule (2026-12-25): ad blocks stay simple and invisible — no
 * background, border, label or placeholder, and NO reserved space
 * before a slot nears the viewport. The moment load starts, the
 * slot expands to the ad's fixed size and NEVER collapses or
 * shrinks for the rest of the page's life — real Adsterra creatives
 * refresh and remove themselves, and every collapse timer tried
 * (fill-latch included) eventually hid a live ad: rails vanished
 * ~30s in (owner, 2026-12-25). Expanding before the script runs is
 * also required, because ad networks visibility-gate their fill: a
 * height-0 clipped slot looks invisible to them (deadlock, proven
 * 2026-12-25). Fill is detected by watching the
 * native container's height and by inspecting the banner iframe's
 * document for a real ad element (sized iframe/img/link).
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

type SlotPhase = 'idle' | 'loading' | 'filled';
/** Late fills are still honoured for this long after load starts. */
const WATCH_WINDOW_MS = 120000;

function NativeSlot() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [containerId, setContainerId] = useState<string | null>(null);
  const [phase, setPhase] = useState<SlotPhase>('idle');
  const [filledHeight, setFilledHeight] = useState(0);
  const filledRef = useRef(false);
  useLazyLoad(boxRef, () => {
    const box = boxRef.current;
    if (!box) return;
    const { key } = currentSet().native;
    // Expand BEFORE the script runs: the network visibility-gates its
    // fill, so the container must already be a real, visible size.
    setPhase('loading');
    setContainerId(`container-${key}`);
    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('fetchpriority', 'high');
    script.setAttribute('data-cfasync', 'false');
    script.src = `https://bauval.org/21/${key}`;
    // Keep Adsterra's issued order: script immediately before its container.
    requestAnimationFrame(() => box.insertBefore(script, box.firstChild));
  });
  // Watch the container: fill -> grow to its real height (capped),
  // never shrink. No fill -> the fixed min-height simply stays.
  useEffect(() => {
    if (!containerId) return;
    const container = document.getElementById(containerId);
    if (!container) return;
    const check = () => {
      // Live diagnosis (2026-12-25): the native widget filled with
      // links while the container's own offsetHeight stayed 0 (its
      // content is absolutely positioned), so measure the content
      // extent, not just the container box.
      let h = Math.max(container.offsetHeight, container.scrollHeight);
      const top = container.getBoundingClientRect().top;
      container.querySelectorAll('a, img, iframe, div').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height > 0) h = Math.max(h, Math.round(r.bottom - top));
      });
      const hasLinks = !!container.querySelector('a[href], img[src], iframe[src]');
      if (h > 10 || hasLinks) {
        // Latch: once filled, never collapse and never shrink —
        // later measurements may only grow the slot.
        filledRef.current = true;
        const cap = window.innerWidth < 768 ? 320 : 340;
        setFilledHeight((prev) => Math.min(cap, Math.max(prev, h > 10 ? h : 180)));
        setPhase('filled');
      }
    };
    check();
    const mo = new MutationObserver(check);
    mo.observe(container, { childList: true, subtree: true, attributes: true });
    let ro: ResizeObserver | null = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(check);
      ro.observe(container);
    }
    const poll = window.setInterval(check, 500);
    const stop = window.setTimeout(() => {
      mo.disconnect();
      ro?.disconnect();
      window.clearInterval(poll);
    }, WATCH_WINDOW_MS);
    return () => {
      mo.disconnect();
      ro?.disconnect();
      window.clearInterval(poll);
      window.clearTimeout(stop);
    };
  }, [containerId]);
  return (
    <aside
      className={`ad-slot ad-native${phase === 'filled' ? ' ad-filled' : ''}${phase === 'loading' ? ' ad-loading' : ''}`}
      aria-label="Advertisement"
      style={
        phase === 'filled'
          ? { height: filledHeight }
          : phase === 'loading'
            ? { height: 'auto', minHeight: 180 }
            : { height: 0 }
      }
    >
      <div className="ad-slot-box" ref={boxRef}>
        {containerId && <div id={containerId} style={{ width: '100%' }} />}
      </div>
    </aside>
  );
}

function BannerSlot({ unit, className }: { unit: keyof Omit<AdSet, 'native'>; className: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [srcDoc, setSrcDoc] = useState<string | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [phase, setPhase] = useState<SlotPhase>('idle');
  const [availWidth, setAvailWidth] = useState(0);
  const filledRef = useRef(false);
  // Per-screen sizes (owner, 2026-12-25: har screen ka apna ad):
  // the leaderboard slot serves the 300x250 box unit on mobile
  // (<768px) instead of a clipped 728x90, and the real 728x90 on
  // tablet/desktop. Whatever unit loads, the frame is scaled down
  // to the slot's actual width (below) so no ad is ever clipped —
  // tablet containers are narrower than 728, and a 300 box does
  // not fit the narrowest phones or saved-grid cells either.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setAvailWidth(el.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useLazyLoad(boxRef, () => {
    const actual = unit === 'leaderboard' && window.innerWidth < 768 ? 'box' : unit;
    const u = currentSet()[actual];
    // Expand BEFORE the ad script runs: the network visibility-gates
    // its fill, so the frame must already be a real, visible size.
    setPhase('loading');
    setSize({ width: u.width, height: u.height });
    setSrcDoc(
      '<!doctype html><html><head><meta charset="utf-8"></head>' +
      '<body style="margin:0;padding:0;overflow:hidden">' +
      `<script>atOptions={'key':'${u.key}','format':'iframe','height':${u.height},'width':${u.width},'params':{}};</script>` +
      `<script src="https://bauval.org/22/${u.key}"></script>` +
      '</body></html>',
    );
  });
  // The slot is expanded while loading (see above). The srcdoc
  // document is same-origin, so its DOM can be inspected: a fill
  // means a real ad element inside — a sized iframe/img/link/div
  // with a real src or content (Adsterra writes its ad iframe
  // there; that inner frame is cross-origin, but the element itself
  // is in this document). Detection only flips the phase label;
  // the slot is expanded from load start and never collapses,
  // fill or no fill, creative refresh or removal.
  useEffect(() => {
    if (!srcDoc) return;
    const started = Date.now();
    const check = (): boolean => {
      try {
        const frame = frameRef.current;
        if (!frame) return false;
        const doc = frame.contentDocument;
        if (!doc) {
          // Frame navigated cross-origin — only a real ad does that.
          filledRef.current = true;
          setPhase('filled');
          return true;
        }
        const els = doc.body?.querySelectorAll('iframe, img, a, div, ins, canvas, video');
        if (els) {
          for (const el of Array.from(els)) {
            const h = (el as HTMLElement).offsetHeight;
            const w = (el as HTMLElement).offsetWidth;
            const src = el.getAttribute('src') || el.getAttribute('href') || '';
            const realSrc = src !== '' && src !== 'about:blank';
            const hasContent = !!el.querySelector('iframe, img, a')
              || (el.textContent ?? '').trim().length > 0;
            // Live diagnosis (2026-12-25): real fills sat in the DOM
            // (iframes/links) while every slot stayed collapsed —
            // the ad element's own offset size can be 0 (absolutely
            // positioned / %-sized), so a real src alone is a fill.
            // The 300x250 box stayed collapsed even after that fix:
            // its creative arrives as nested absolutely-positioned
            // divs with no src/href/text at all. The srcdoc body
            // starts with only the two ad scripts, so any inserted
            // element with real structure (nested elements, inline
            // size/background styling) is the network serving a
            // creative — count it as a fill too. A bare empty
            // placeholder div (no children, no styling) does not.
            const style = el.getAttribute('style') ?? '';
            const structured = el.children.length > 0
              || /width|height|background|position/.test(style);
            if (realSrc || ((h > 10 || w > 10) && hasContent) || structured) {
              filledRef.current = true;
              setPhase('filled');
              return true;
            }
          }
        }
      } catch {
        filledRef.current = true;
        setPhase('filled');
        return true;
      }
      return false;
    };
    // Poll for a fill for the whole watch window. Once filled,
    // polling stops; the slot stays expanded either way.
    if (check()) return;
    const poll = window.setInterval(() => {
      if (filledRef.current || check() || Date.now() - started > WATCH_WINDOW_MS) {
        window.clearInterval(poll);
      }
    }, 250);
    return () => {
      window.clearInterval(poll);
    };
  }, [srcDoc]);
  const expanded = (phase === 'loading' || phase === 'filled') && size;
  // Scale the fixed-size creative down to the slot's real width —
  // never clip it. The wrapper takes the scaled size (centered by
  // the flex box), the frame keeps its true pixel size inside and
  // is transform-scaled from its top-left corner.
  const scale = size && availWidth > 0 ? Math.min(1, availWidth / size.width) : 1;
  const scaledWidth = size ? Math.floor(size.width * scale) : 0;
  const scaledHeight = size ? Math.floor(size.height * scale) : 0;
  return (
    <aside
      className={`ad-slot ${className}${phase === 'filled' ? ' ad-filled' : ''}${phase === 'loading' ? ' ad-loading' : ''}`}
      aria-label="Advertisement"
      style={{ height: expanded ? scaledHeight : 0 }}
    >
      <div className="ad-slot-box ad-banner-box" ref={boxRef}>
        {srcDoc && size && (
          <div
            className="ad-banner-scale"
            style={{ width: scaledWidth, height: scaledHeight }}
          >
            <iframe
              ref={frameRef}
              title="Advertisement"
              srcDoc={srcDoc}
              width={size.width}
              height={size.height}
              scrolling="no"
              style={{
                border: 0,
                display: 'block',
                transform: scale < 1 ? `scale(${scale})` : undefined,
                transformOrigin: 'top left',
              }}
            />
          </div>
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
 *  only (>=1550px, so the 1200px container is never touched or
 *  overlapped), confined to the content shell between header and
 *  footer, on every route (rendered once in the root layout).
 *  They start below the page hero section entirely (home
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
      const hero = document.querySelector<HTMLElement>('main .hero, main .page-hero');
      if (shell) {
        // No hero on the page (404): start just below the header,
        // inside the content shell, so the rails still show.
        const top = hero
          ? Math.round(hero.getBoundingClientRect().bottom - shell.getBoundingClientRect().top + 24)
          : 24;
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
