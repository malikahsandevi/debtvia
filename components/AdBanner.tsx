'use client';

import { useEffect, useRef } from 'react';

/**
 * Adsterra Native Banner (unit NativeBanner_1, ID 33073077).
 * Exact code issued by Adsterra:
 *   <script async fetchpriority="high" data-cfasync="false"
 *     src="https://bauval.org/21/0e5b645a5ca13339f0744afec7a76993"></script>
 *   <div id="container-0e5b645a5ca13339f0744afec7a76993"></div>
 * The script is lazy-loaded once, only when the slot nears the viewport,
 * so it never blocks the calculator. One placement per page.
 */
const AD_SRC = 'https://bauval.org/21/0e5b645a5ca13339f0744afec7a76993';
const CONTAINER_ID = 'container-0e5b645a5ca13339f0744afec7a76993';

declare global {
  interface Window {
    __debtviaAdLoaded?: boolean;
  }
}

export default function AdBanner() {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || window.__debtviaAdLoaded) return;

    const load = () => {
      if (window.__debtviaAdLoaded) return;
      window.__debtviaAdLoaded = true;
      const script = document.createElement('script');
      script.async = true;
      script.setAttribute('fetchpriority', 'high');
      script.setAttribute('data-cfasync', 'false');
      script.src = AD_SRC;
      // Keep Adsterra's issued order: script immediately before its container.
      box.insertBefore(script, box.firstChild);
    };

    if (!('IntersectionObserver' in window)) {
      load();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          load();
        }
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(box);
    return () => io.disconnect();
  }, []);

  return (
    <aside className="ad-slot" aria-label="Advertisement">
      <span className="ad-slot-label">Advertisement</span>
      <div className="ad-slot-box" ref={boxRef}>
        <div id={CONTAINER_ID} />
      </div>
    </aside>
  );
}
