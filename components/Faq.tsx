'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function Faq({ faqs }: { faqs: [string, string][] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      {faqs.map(([q, a], i) => (
        <div className={`faq${open === i ? ' open' : ''}`} key={q}>
          <button
            type="button"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}
          >
            {q}
            <ChevronDown size={19} strokeWidth={2} aria-hidden="true" />
          </button>
          <div className="faq-a">
            <p>{a}</p>
          </div>
        </div>
      ))}
    </>
  );
}
