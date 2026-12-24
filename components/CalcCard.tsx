import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Calculator } from '@/lib/content';
import { CalcIcon } from './icons';

export default function CalcCard({ calc }: { calc: Calculator }) {
  return (
    <Link className="calc-card" href={`/calculators/${calc.slug}/`}>
      <span className="card-top">
        <span className="icon">
          <CalcIcon name={calc.icon} size={24} />
        </span>
        <span className={`tag${calc.popular ? ' amber' : ''}`}>
          {calc.popular ? 'Popular' : calc.category}
        </span>
      </span>
      <h3>{calc.name}</h3>
      <p>{calc.tagline}</p>
      <span className="go">
        Calculate <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
      </span>
    </Link>
  );
}
