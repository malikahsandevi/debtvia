import type { Metadata } from 'next';
import { AdSlot } from '@/components/AdBanner';
import Link from 'next/link';
import { BRAND, UPDATED } from '@/lib/site';
import { pageMetadata } from '@/lib/seo';
import StaticPage from '@/components/StaticPage';

export const metadata: Metadata = pageMetadata({
  title: `Privacy Policy | ${BRAND}`,
  meta: 'Debtvia privacy policy: calculators run in your browser, what data is collected, cookies, analytics, advertising and your rights.',
  path: '/privacy-policy/',
});

export default function PrivacyPage() {
  return (
    <StaticPage crumb="Privacy Policy">
      <h1>Privacy Policy</h1>
      <p className="updated">Last updated {UPDATED}</p>

      <h2>The short version</h2>
      <p>
        Debtvia is local-first: calculators run entirely in your browser and your inputs are
        stored on your own device so you can pick up where you left off. The balances, rates
        and payments you enter are never sent to our servers or shared — unless you create an
        account and explicitly save a calculation. We do not sell personal information, and
        calculators work fully without an account.
      </p>

      <h2>Information we collect</h2>
      <h3>Calculator inputs (stored on your device)</h3>
      <p>
        Figures you type into a calculator are processed locally and auto-saved in your
        browser&apos;s local storage on your device, per calculator, so revisiting a calculator
        restores your numbers. Recently used calculators and recent searches are also kept on
        your device. None of this is transmitted to us, advertisers or analytics services. The
        only exception is a calculation you choose to save while signed in (see below). You can
        remove all on-device calculator data any time with &ldquo;Clear local data&rdquo; on
        your Profile page, or by clearing site data in your browser settings.
      </p>
      <h3>Account information (optional)</h3>
      <p>
        If you create an account, sign-in is provided by Google Firebase Authentication
        (Google sign-in or email and password). We store your name, email address and sign-in
        method. Passwords are handled by Firebase Authentication and are never visible to us.
      </p>
      <h3>Saved calculations (optional)</h3>
      <p>
        Calculations you explicitly save are stored in Google Cloud Firestore under your
        account ID: the calculator type, the inputs you saved, the result headline and a
        timestamp — nothing else. Security rules restrict access to your own account only.
        A copy of your saved list is also cached in your browser&apos;s local storage so the
        Saved page opens instantly and works offline; it is refreshed from Firestore at most
        once per browser session and removed when you sign out or clear local data.
      </p>
      <h3>Preferences stored on your device</h3>
      <p>
        Your language and theme choices, your saved-list view (list or grid) and a small
        sign-in hint (your name, email and avatar, so the header can show your account
        instantly) are saved in your browser&apos;s local storage. This data never leaves
        your device and you can clear it at any time in your browser settings.
      </p>
      <h3>Technical data</h3>
      <p>
        Like most websites, our hosting provider may collect standard technical data such as
        IP address, browser type, pages visited and referring pages, used in aggregate to
        understand traffic and keep the site working and secure.
      </p>

      <div style={{ margin: '28px 0' }}><AdSlot kind="box" /></div>
      <h2>Cookies, analytics and advertising</h2>
      <p>
        We use <strong>Google Tag Manager</strong> (container GTM-5QCSC69D) to load measurement
        tags, such as Google Analytics, that help us understand in aggregate how visitors use
        the site — pages visited, approximate location, device and browser type. These tags
        may set cookies or similar identifiers. We do not run Firebase Analytics, and we never
        send the financial figures you enter into calculators to Google or any analytics
        service.
      </p>
      <p>
        Debtvia is supported by advertising. We display ads served by the third-party ad
        network <strong>Adsterra</strong>. Adsterra and its advertising partners may set
        cookies or similar identifiers, and collect technical data such as your IP address,
        browser type and pages visited, to serve and measure ads — including ads based on your
        visits to this and other websites. We do not share the financial figures you enter
        into calculators with advertisers.
      </p>
      <p>
        You can control or block cookies in your browser settings, use Google&apos;s Analytics
        opt-out browser add-on, and opt out of personalized advertising through your browser or
        device ad settings. Blocking cookies does not affect the calculators, which work fully
        without them.
      </p>

      <h2>How we use information</h2>
      <ul>
        <li>To provide the calculators and, if you sign in, your saved calculations.</li>
        <li>To remember your language and theme preferences on your device.</li>
        <li>To understand aggregate site usage and improve the calculators.</li>
        <li>To display and measure advertising that keeps Debtvia free.</li>
        <li>To keep the site secure and prevent abuse.</li>
      </ul>

      <h2>What we do not do</h2>
      <ul>
        <li>We do not sell or rent personal information.</li>
        <li>We do not store calculator figures on our servers unless you log in and explicitly save them — on-device storage stays on your device.</li>
        <li>We do not send marketing email.</li>
        <li>Calculator results are never influenced by advertisers.</li>
      </ul>

      <div style={{ margin: '28px 0' }}><AdSlot kind="leaderboard" /></div>
      <h2>Third-party services</h2>
      <p>
        Debtvia relies on Google Firebase (authentication, saved-calculation storage and
        hosting), Google Tag Manager / Google Analytics (usage measurement) and Adsterra
        (advertising). Each processes data under its own privacy policy. Pages may also link
        to external sites with their own privacy policies; we are not responsible for their
        practices.
      </p>

      <h2>Data retention</h2>
      <p>
        Account and saved-calculation data is kept until you delete it. Deleting your account
        from your Profile page removes your account and your saved calculations. Analytics and
        advertising data is retained by those providers under their own policies.
      </p>

      <h2>Your rights and choices</h2>
      <ul>
        <li>
          <strong>Access:</strong> view your account details on your{' '}
          <Link href="/profile/">Profile page</Link> and your saved calculations on the{' '}
          <Link href="/saved/">Saved page</Link>.
        </li>
        <li>
          <strong>Correction:</strong> update your display name any time on your Profile page.
        </li>
        <li>
          <strong>Deletion:</strong> delete any saved calculation from the Saved page, or delete
          your whole account — including saved calculations — from the danger zone on your
          Profile page.
        </li>
        <li>
          <strong>On-device data:</strong> clear calculator inputs, recents, searches and the
          cached saved list any time with &ldquo;Clear local data&rdquo; on your Profile page.
        </li>
        <li>
          <strong>Cookies:</strong> block or clear cookies and local storage in your browser
          settings at any time.
        </li>
        <li>
          <strong>Requests:</strong> for anything else, contact us through our Contact page and we
          will help.
        </li>
      </ul>

      <div style={{ margin: '28px 0' }}><AdSlot kind="box" /></div>
      <h2>Children</h2>
      <p>
        Debtvia is a general-audience finance tool and is not directed at children under 13
        (or the minimum age in your country). We do not knowingly collect personal information
        from children. If you believe a child has created an account, contact us and we will
        delete it.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this Privacy Policy as the site changes — for example when a new service
        or ad partner is added. The &ldquo;Last updated&rdquo; date at the top always shows
        the current version. Continuing to use Debtvia after a change means you accept the
        updated policy.
      </p>

      <h2>Contact</h2>
      <p>
        Privacy questions or requests — <Link href="/contact/">contact us</Link> and we will
        help.
      </p>
      <p>
        See also our <Link href="/terms/">Terms of Use</Link> and{' '}
        <Link href="/disclaimer/">Disclaimer</Link>.
      </p>
    </StaticPage>
  );
}
