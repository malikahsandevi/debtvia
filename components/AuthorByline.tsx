import Link from 'next/link';
import { AUTHOR_NAME, AUTHOR_NOTE, REVIEWED } from '@/lib/site';

/** Honest author byline shown on every calculator and trust page (YMYL transparency). */
export default function AuthorByline({ verb = 'By' }: { verb?: string }) {
  return (
    <p className="byline">
      {verb}{' '}
      <Link href="/about/">
        <strong>{AUTHOR_NAME}</strong>
      </Link>{' '}
      · {AUTHOR_NOTE} · Last reviewed {REVIEWED} ·{' '}
      <Link href="/methodology/">How the formulas are verified</Link>
    </p>
  );
}
