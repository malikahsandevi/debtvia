import type { Metadata } from 'next';
import { AdSlot } from '@/components/AdBanner';
import { BRAND } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import StaticPage from '@/components/StaticPage';
import ContactButton from '@/components/ContactButton';

export const metadata: Metadata = pageMetadata({
  title: `Contact ${BRAND}`,
  meta: 'Contact Debtvia about calculator errors, suggestions, or anything else. We read every message.',
  path: '/contact/',
});

export default function ContactPage() {
  return (
    <StaticPage crumb="Contact">
      <h1>Contact us</h1>
      <p className="lead">
        Spotted a wrong number, want a new calculator, or have a question about how a formula
        works? We read every message.
      </p>
      <h2>Send a message</h2>
      <p>
        <ContactButton label="Send us a message" subject="Debtvia message" />
      </p>
      <p>
        For calculator errors, please include the calculator name, the numbers you entered, and
        the result you expected — that lets us reproduce and fix the issue quickly.
      </p>
      <div style={{ margin: '28px 0' }}><AdSlot kind="box" /></div>
      <h2>What we cannot do</h2>
      <p>
        We cannot provide personal financial advice, review your loan documents, or contact
        lenders on your behalf. For advice about your specific situation, a qualified financial
        professional or a non-profit credit counselor is the right call.
      </p>
    </StaticPage>
  );
}
