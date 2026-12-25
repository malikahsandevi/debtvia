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

/** Set an inline style with !important, only when it actually
 *  changes (so re-running normalization never loops the
 *  MutationObserver that watches the container). */
function setImp(el: HTMLElement, prop: string, value: string) {
  if (el.style.getPropertyValue(prop) !== value
    || el.style.getPropertyPriority(prop) !== 'important') {
    el.style.setProperty(prop, value, 'important');
  }
}

/**
 * Force the native widget into a sane grid, whatever markup the
 * network injects. CSS alone proved not enough (owner screenshots
 * 2026-12-25): on mobile the cards stacked huge at the right, and
 * on desktop all four cards squeezed into one narrow column with
 * clipped text — the network wraps the cards in a div that, beside
 * a script/style sibling, is not an :only-child, so it landed in a
 * single grid column of the container. Here we find the real card
 * elements (descending through single-child wrappers), make their
 * actual parent the grid (4 equal columns full container width on
 * desktop, 2 on tablet/mobile), and pin every card/descendant with
 * inline !important styles the network's own stylesheet and inline
 * sizes cannot override. DOM nodes are never moved or removed, so
 * click tracking and branding stay exactly as served.
 */
function normalizeNative(container: HTMLElement) {
  // Pin the whole host chain full width first, whatever the network
  // wrote on it: container, slot box and the aside itself. A
  // shrink-wrapped host is what squeezed the desktop cards into a
  // ~270px cluster (owner, 2026-12-25) — the network measures the
  // container at injection and fixes its card sizes to that width,
  // so the host must be full width before AND after injection.
  for (let el: HTMLElement | null = container, i = 0; el && i < 3;
    el = el.parentElement, i++) {
    // Container display is left to the grid/ancestor logic below —
    // setting it here too would fight that logic on every
    // MutationObserver pass and loop forever.
    if (el !== container) setImp(el, 'display', 'block');
    setImp(el, 'width', '100%');
    setImp(el, 'max-width', 'none');
    setImp(el, 'min-width', '0');
    setImp(el, 'align-self', 'stretch');
    setImp(el, 'flex', '1 1 100%');
    setImp(el, 'margin-left', '0');
    setImp(el, 'margin-right', '0');
    setImp(el, 'float', 'none');
    setImp(el, 'transform', 'none');
  }
  let parent: HTMLElement = container;
  let items: HTMLElement[] = [];
  for (let depth = 0; depth < 6; depth++) {
    const children = Array.from(parent.children).filter(
      (c): c is HTMLElement => c instanceof HTMLElement
        && !['SCRIPT', 'STYLE', 'LINK'].includes(c.tagName),
    );
    if (children.length >= 2) {
      // A wrapper holding all the cards beside a branding/script
      // sibling is NOT the card list itself: descend into it, or it
      // lands in one grid column and every card stacks squeezed
      // inside it (the live desktop failure, owner 2026-12-25).
      const wrapper = children.find(
        (c) => c.tagName !== 'A'
          && c.querySelectorAll('a[href]').length >= 2,
      );
      if (wrapper) { parent = wrapper; continue; }
      const cards = children.filter(
        (c) => c.tagName === 'A' || c.querySelector('img, a[href]'),
      );
      items = cards.length >= 2 ? cards : children;
      break;
    }
    if (children.length === 1) { parent = children[0]; continue; }
    break;
  }
  if (items.length < 2) return;
  const vw = window.innerWidth;
  const cols = vw > 1020 ? 4 : 2;
  const fontSize = vw < 768 ? '14px' : '15px';
  // Card photo height cap per screen (mirrors globals.css img caps).
  const imgMaxH = vw < 768 ? '84px' : vw <= 1020 ? '140px' : '170px';
  // The network serves many card photos as a CSS background-image on
  // an otherwise empty div/a (owner screenshots 2026-12-25: four
  // native cards, text only, no photos). Detect those so they can
  // be given a real height below instead of collapsing to 0 — and
  // never wipe backgrounds with `background:transparent`, which is
  // exactly what erased those photos.
  const hasBgImage = (el: HTMLElement): boolean => {
    const inline = `${el.style.backgroundImage} ${el.style.background}`;
    if (/url\(/i.test(inline)) return true;
    try {
      const bg = window.getComputedStyle(el).backgroundImage;
      return !!bg && bg !== 'none' && /url\(/i.test(bg);
    } catch { return false; }
  };
  const pinBgImage = (el: HTMLElement) => {
    setImp(el, 'display', 'block');
    setImp(el, 'width', '100%');
    setImp(el, 'max-width', '100%');
    setImp(el, 'aspect-ratio', '16 / 10');
    setImp(el, 'height', 'auto');
    setImp(el, 'min-height', imgMaxH);
    setImp(el, 'max-height', imgMaxH);
    setImp(el, 'background-size', 'cover');
    setImp(el, 'background-position', 'center');
    setImp(el, 'background-repeat', 'no-repeat');
    setImp(el, 'visibility', 'visible');
    setImp(el, 'opacity', '1');
    setImp(el, 'overflow', 'hidden');
  };
  // Ancestors between container and the grid parent: plain full
  // width blocks, no positioning/float/fixed size of their own.
  const ancestors: HTMLElement[] = [];
  for (let el = parent.parentElement; el && el !== container.parentElement;
    el = el.parentElement) {
    ancestors.push(el);
    if (el === container) break;
  }
  for (const el of ancestors) {
    setImp(el, 'display', 'block');
    setImp(el, 'width', '100%');
    setImp(el, 'max-width', 'none');
    setImp(el, 'height', 'auto');
    setImp(el, 'max-height', 'none');
    setImp(el, 'margin', '0');
    setImp(el, 'padding', '0');
    setImp(el, 'position', 'static');
    setImp(el, 'float', 'none');
    setImp(el, 'transform', 'none');
    setImp(el, 'overflow', 'visible');
  }
  // The cards' real parent is the grid: equal columns spanning the
  // full container width at every screen size.
  setImp(parent, 'display', 'grid');
  setImp(parent, 'grid-template-columns', `repeat(${cols}, minmax(0, 1fr))`);
  setImp(parent, 'gap', vw < 768 ? '10px' : '16px');
  setImp(parent, 'align-items', 'start');
  setImp(parent, 'width', '100%');
  setImp(parent, 'max-width', 'none');
  setImp(parent, 'height', 'auto');
  setImp(parent, 'max-height', 'none');
  setImp(parent, 'margin', '0');
  setImp(parent, 'padding', '0');
  setImp(parent, 'position', 'relative');
  setImp(parent, 'float', 'none');
  setImp(parent, 'transform', 'none');
  setImp(parent, 'overflow', 'visible');
  setImp(parent, 'box-sizing', 'border-box');
  // Any non-card sibling (branding line etc.) spans the full row
  // below the cards instead of stealing a grid column.
  Array.from(parent.children).forEach((child) => {
    if (!(child instanceof HTMLElement) || items.includes(child)
      || ['SCRIPT', 'STYLE', 'LINK'].includes(child.tagName)) return;
    setImp(child, 'grid-column', '1 / -1');
    setImp(child, 'order', '99');
    setImp(child, 'width', 'auto');
    setImp(child, 'max-width', '100%');
    setImp(child, 'margin', '0');
    setImp(child, 'position', 'static');
    setImp(child, 'float', 'none');
    setImp(child, 'transform', 'none');
  });
  for (const item of items) {
    setImp(item, 'position', 'relative');
    setImp(item, 'width', 'auto');
    setImp(item, 'min-width', '0');
    setImp(item, 'max-width', '100%');
    setImp(item, 'height', 'auto');
    setImp(item, 'max-height', 'none');
    setImp(item, 'margin', '0');
    setImp(item, 'padding', '0');
    setImp(item, 'float', 'none');
    setImp(item, 'transform', 'none');
    setImp(item, 'overflow', 'hidden');
    setImp(item, 'box-sizing', 'border-box');
    // Never `background:transparent` here or on descendants: card
    // photos served as background-image were erased by it (owner
    // screenshots 2026-12-25, text-only native cards).
    if (hasBgImage(item)) {
      setImp(item, 'background-size', 'cover');
      setImp(item, 'background-position', 'center');
      setImp(item, 'background-repeat', 'no-repeat');
      setImp(item, 'min-height', imgMaxH);
      setImp(item, 'visibility', 'visible');
      setImp(item, 'opacity', '1');
    }
    setImp(item, 'border', '0');
    setImp(item, 'box-shadow', 'none');
    setImp(item, 'text-align', 'left');
    setImp(item, 'font-size', fontSize);
    setImp(item, 'line-height', '1.4');
    setImp(item, 'white-space', 'normal');
    setImp(item, 'overflow-wrap', 'break-word');
    item.querySelectorAll<HTMLElement>('*').forEach((el) => {
      if (el.tagName === 'IMG') {
        // Leave tiny badge/close icons alone; card photos fill the
        // column width (height/aspect capped in globals.css).
        const w = Number(el.getAttribute('width') ?? 0);
        const h = Number(el.getAttribute('height') ?? 0);
        if ((w > 0 && w <= 32) || (h > 0 && h <= 32)) return;
        // Lazy-loaded creatives may carry the real photo only in
        // data-src while src is empty/a placeholder, and their own
        // loader may never fire inside our normalized grid.
        const img = el as HTMLImageElement;
        const lazy = img.getAttribute('data-src')
          || img.getAttribute('data-original')
          || img.getAttribute('data-lazy-src');
        // Promote once only: reassigning src on every normalize pass
        // would retrigger the MutationObserver forever (the promoted
        // photo may itself be a data: URI matching the placeholder
        // pattern).
        if (lazy && !img.dataset.nativePromoted && (!img.getAttribute('src')
          || /^(data:image\/(gif|svg)|about:blank)/i.test(img.getAttribute('src') ?? ''))) {
          img.dataset.nativePromoted = '1';
          img.src = lazy;
        }
        if (img.loading !== 'eager') img.loading = 'eager';
        setImp(el, 'width', '100%');
        setImp(el, 'max-width', '100%');
        setImp(el, 'height', 'auto');
        setImp(el, 'aspect-ratio', '16 / 10');
        setImp(el, 'min-height', imgMaxH);
        setImp(el, 'max-height', imgMaxH);
        setImp(el, 'object-fit', 'cover');
        setImp(el, 'object-position', 'center');
        setImp(el, 'display', 'block');
        setImp(el, 'visibility', 'visible');
        setImp(el, 'opacity', '1');
        setImp(el, 'margin', '0');
        setImp(el, 'border', '0');
        setImp(el, 'float', 'none');
        setImp(el, 'transform', 'none');
        setImp(el, 'position', 'static');
        return;
      }
      if (!['DIV', 'A', 'SPAN', 'P'].includes(el.tagName)) return;
      // Photo-only background container: generic values below must
      // already match pinBgImage, or the two would flip width/
      // overflow/max-height back and forth every pass and loop the
      // MutationObserver forever.
      const bgPhoto = hasBgImage(el)
        && (el.textContent ?? '').trim().length === 0
        && !el.querySelector('img');
      setImp(el, 'position', 'static');
      setImp(el, 'left', 'auto');
      setImp(el, 'right', 'auto');
      setImp(el, 'top', 'auto');
      setImp(el, 'bottom', 'auto');
      setImp(el, 'float', 'none');
      setImp(el, 'transform', 'none');
      setImp(el, 'width', bgPhoto || (el.tagName === 'A' && el.querySelector('img')) ? '100%' : 'auto');
      setImp(el, 'min-width', '0');
      setImp(el, 'max-width', '100%');
      setImp(el, 'height', 'auto');
      setImp(el, 'max-height', bgPhoto ? imgMaxH : 'none');
      setImp(el, 'margin', '0');
      setImp(el, 'padding', '0');
      setImp(el, 'box-sizing', 'border-box');
      // No background wipe (see item note): a descendant div/a is
      // often the card photo itself via background-image.
      setImp(el, 'visibility', 'visible');
      setImp(el, 'opacity', '1');
      setImp(el, 'border', '0');
      setImp(el, 'box-shadow', 'none');
      setImp(el, 'text-align', 'left');
      setImp(el, 'font-size', fontSize);
      setImp(el, 'line-height', '1.4');
      setImp(el, 'white-space', 'normal');
      setImp(el, 'overflow-wrap', 'break-word');
      setImp(el, 'word-break', 'normal');
      setImp(el, 'text-overflow', 'clip');
      setImp(el, 'overflow', bgPhoto ? 'hidden' : 'visible');
      if (hasBgImage(el)) {
        if (bgPhoto) {
          // Photo-only container: height:auto above would collapse
          // it to 0 and hide the background photo entirely.
          pinBgImage(el);
        } else {
          setImp(el, 'background-size', 'cover');
          setImp(el, 'background-position', 'center');
          setImp(el, 'background-repeat', 'no-repeat');
          setImp(el, 'min-height', imgMaxH);
        }
      }
    });
  }
}
/** Late fills are still honoured for this long after load starts. */
const WATCH_WINDOW_MS = 120000;

function NativeSlot() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [containerId, setContainerId] = useState<string | null>(null);
  const [phase, setPhase] = useState<SlotPhase>('idle');
  const [filledHeight, setFilledHeight] = useState(0);
  const filledRef = useRef(false);
  // The container exists in the DOM at full width from mount, long
  // before the script is injected: Adsterra measures the container
  // at injection and fixes its card sizes to that width, so it must
  // already be the final full content width (the ~270px desktop
  // squeeze, owner 2026-12-25, was the network measuring a
  // shrink-wrapped host).
  useEffect(() => {
    setContainerId(`container-${currentSet().native.key}`);
  }, []);
  // Inject ONLY when the slot nears the viewport AND its width is
  // final: full width, stable across two frames, and wide enough to
  // be the real layout (>300px on desktop; a narrower reading means
  // layout has not settled or the host is shrink-wrapped, and
  // injecting then would bake that width into the cards).
  useEffect(() => {
    if (!containerId) return;
    const box = boxRef.current;
    const container = document.getElementById(containerId);
    if (!box || !container) return;
    let done = false;
    let near = !('IntersectionObserver' in window);
    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    const inject = () => {
      if (done) return;
      done = true;
      io?.disconnect();
      ro?.disconnect();
      const { key } = currentSet().native;
      // Expand BEFORE the script runs: the network visibility-gates
      // its fill, so the container must already be a real, visible
      // size. Two frames let the expanded layout commit, then the
      // width is re-checked one last time before injection.
      setPhase('loading');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const script = document.createElement('script');
        script.async = true;
        script.setAttribute('fetchpriority', 'high');
        script.setAttribute('data-cfasync', 'false');
        script.src = `https://bauval.org/21/${key}`;
        // Keep Adsterra's issued order: script before its container.
        box.insertBefore(script, container);
      }));
    };
    const tryInject = () => {
      if (done || !near) return;
      const minWidth = window.innerWidth > 1020 ? 300 : 200;
      const w1 = container.getBoundingClientRect().width;
      if (w1 <= minWidth) return;
      // Width must be stable across a frame — still growing means
      // layout (fonts, grid, sidebar) has not reached final width.
      requestAnimationFrame(() => {
        if (done || !near) return;
        const w2 = container.getBoundingClientRect().width;
        if (w2 > minWidth && Math.abs(w2 - w1) < 1) inject();
      });
    };
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) { near = true; tryInject(); }
        },
        { rootMargin: '400px 0px' },
      );
      io.observe(box);
    }
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(tryInject);
      ro.observe(box);
    }
    tryInject();
    return () => { io?.disconnect(); ro?.disconnect(); };
  }, [containerId]);
  // Watch the container: fill -> grow to its real height (capped),
  // never shrink. No fill -> the fixed min-height simply stays.
  useEffect(() => {
    // Watch from injection (loading), not from mount: the container
    // now exists from mount, and the watch window must cover the
    // fill whenever the slot is actually reached.
    if (!containerId || phase === 'idle') return;
    const container = document.getElementById(containerId);
    if (!container) return;
    const check = () => {
      // Pin the widget into the capped grid first, then measure the
      // normalized layout (see normalizeNative).
      normalizeNative(container);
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
        // Height caps only guard against a runaway widget; they must
        // never clip a legitimate grid — desktop is one row, tablet
        // and mobile are 2 columns (two rows for four cards).
        const cap = window.innerWidth < 768 ? 460
          : window.innerWidth <= 1020 ? 700 : 480;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerId, phase === 'idle']);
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
        {containerId && (
          <div
            id={containerId}
            style={{ width: '100%', minWidth: 0, alignSelf: 'stretch', flex: '1 1 100%' }}
          />
        )}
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
