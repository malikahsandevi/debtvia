import type { Metadata } from 'next';
import { BRAND, UPDATED } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import StaticPage from '@/components/StaticPage';

export const metadata: Metadata = pageMetadata({
  title: `Privacy Policy | ${BRAND}`,
  meta: 'Debtvia privacy policy: calculators run in your browser, what data is collected, cookies, advertising and your choices.',
  path: '/privacy-policy/',
});

export default function PrivacyPage() {
  return (
    <StaticPage crumb="Privacy Policy">
      <h1>Privacy Policy</h1>
      <p className="updated">Last updated {UPDATED}</p>
      <h2>The short version</h2>
      <p>
        Debtvia calculators run entirely in your browser. The balances, rates and payments you
        enter are never sent to our servers, stored, or shared. We do not require accounts.
      </p>
      <h2>Information collected automatically</h2>
      <p>
        Like most websites, our hosting provider may collect standard technical
        data such as IP address, browser type, pages visited and referring pages. This is used in
        aggregate to understand traffic and keep the site working. We do not run Firebase
        Analytics or any other analytics tracking of our own on this site.
      </p>
      <h2>Accounts and saved calculations (optional)</h2>
      <p>
        Calculators work fully without an account. If you choose to create one, sign-in is
        provided by Google Firebase Authentication (Google sign-in or email and password).
        Calculations you explicitly save are stored in Google Cloud Firestore under your account
        ID and are only accessible to you, enforced by security rules. We store the calculator
        type, the inputs you saved, the result headline and a timestamp — nothing else. You can
        delete any saved calculation at any time from the Saved page, and you can delete your
        whole account — including your saved calculations — at any time from your Profile page.
        Your account holds your name, email address and sign-in method, provided by you or by
        Google sign-in. We do not sell this data or use it for advertising.
      </p>
      <h2>Cookies and advertising</h2>
      <p>
        Debtvia is supported by advertising. We display ads served by the third-party ad
        network <strong>Adsterra</strong>, whose script runs on our home and calculator pages.
        Adsterra and its advertising partners may set cookies or similar identifiers, and
        collect technical data such as your IP address, browser type and pages visited, to
        serve and measure ads — including ads based on your visits to this and other websites.
        We do not share the financial figures you enter into calculators with advertisers.
      </p>
      <p>
        You can control or block cookies in your browser settings, and opt out of personalized
        advertising through your browser or device ad settings. Blocking cookies does not
        affect the calculators, which work fully without them.
      </p>
      <h2>What we do not do</h2>
      <ul>
        <li>We do not sell personal information.</li>
        <li>We do not store the financial figures you enter into calculators unless you log in and explicitly save a calculation.</li>
        <li>We do not send marketing email — there is no sign-up.</li>
      </ul>
      <h2>Third-party links</h2>
      <p>
        Pages may link to external sites with their own privacy policies. We are not responsible
        for their practices.
      </p>
      <h2>Contact</h2>
      <p>Privacy questions: <a href="mailto:hello@debtvia.com">hello@debtvia.com</a>.</p>
    </StaticPage>
  );
}
