'use client';

import { Mail } from 'lucide-react';

/**
 * Contact button that never exposes the address as plain text.
 * The address is assembled in the browser only when clicked, so it
 * does not appear in the page HTML (keeps scrapers/spam bots away).
 */
export default function ContactButton({
  label = 'Send us a message',
  subject = 'Debtvia message',
  className = 'btn',
}: {
  label?: string;
  subject?: string;
  className?: string;
}) {
  const openMail = () => {
    // Encoded in pieces and decoded only on click, so the plain
    // address never appears in the HTML or JS bundle.
    const encoded = ['bWFsaW', 'thaHNh', 'bmRldm', 'lAZ21h', 'aWwuY2', '9t'].join('');
    const address = window.atob(encoded);
    window.location.href = `mailto:${address}?subject=${encodeURIComponent(subject)}`;
  };

  return (
    <button type="button" className={className} onClick={openMail}>
      <Mail size={17} strokeWidth={2} aria-hidden="true" /> {label}
    </button>
  );
}
