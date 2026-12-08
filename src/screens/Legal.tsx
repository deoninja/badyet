import { ScreenHead } from '../components/ui'

const SUPPORT_EMAIL = 'badyetsupport@gmail.com'
const EFFECTIVE_DATE = 'December 8, 2026'

export function Legal({ onBack }: { onBack: () => void }) {
  return (
    <div className="screen stagger">
      <ScreenHead eyebrow="Legal" title="Terms & privacy" />

      <p className="muted small legal-intro">
        Badyet is a local-first budget and expense tracker. These terms and this privacy policy
        explain what the app does, what it stores, and the limits of its responsibility. Effective{' '}
        {EFFECTIVE_DATE}.
      </p>

      <nav className="legal-jump" aria-label="Legal sections">
        <a className="btn btn-ghost btn-sm" href="#terms">
          Terms &amp; Conditions
        </a>
        <a className="btn btn-ghost btn-sm" href="#privacy">
          Privacy Policy
        </a>
      </nav>

      <section className="card card-pad legal-doc" id="terms" aria-labelledby="terms-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Terms &amp; Conditions</span>
            <h2 id="terms-title">The agreement for using Badyet</h2>
          </div>
        </div>

        <h3>1. Acceptance</h3>
        <p>
          By installing or using Badyet, you agree to these Terms &amp; Conditions. If you do not
          agree, please stop using the app and remove it from your device.
        </p>

        <h3>2. What Badyet is</h3>
        <p>
          Badyet is a personal budgeting and expense-tracking tool. It runs entirely in your browser
          and stores your records on your device. It is not a bank, a payment service, an
          accounting system, or a financial adviser.
        </p>

        <h3>3. Not financial advice</h3>
        <p>
          Budget methods, allocations, and progress figures shown in the app are estimates based on
          the numbers you enter. They are for information and organisation only and do not
          constitute financial, tax, or legal advice. You are responsible for your own financial
          decisions.
        </p>

        <h3>4. Your responsibilities</h3>
        <ul>
          <li>Enter accurate information — the app's calculations depend entirely on your input.</li>
          <li>
            Keep backups if the data matters to you. Clearing site data, using private browsing, or
            resetting the app erases records permanently.
          </li>
          <li>Use the app only for lawful, personal purposes.</li>
          <li>
            If you enable Google Drive backup, the backup file is stored in your Google account and
            Google's terms and privacy policy apply to it as well.
          </li>
        </ul>

        <h3>5. Availability and changes</h3>
        <p>
          Badyet is provided free of charge and may be updated, changed, or discontinued at any
          time. Features may be added, modified, or removed without notice.
        </p>

        <h3>6. Disclaimer of warranties</h3>
        <p>
          The app is provided "as is" and "as available", without warranties of any kind, express or
          implied, including merchantability, fitness for a particular purpose, and
          non-infringement. No warranty is made that the app will be error-free or uninterrupted.
        </p>

        <h3>7. Limitation of liability</h3>
        <p>
          To the fullest extent permitted by law, the developer is not liable for any indirect,
          incidental, special, or consequential damages, or for any loss of data, profits, or
          savings arising from your use of, or inability to use, Badyet.
        </p>

        <h3>8. Intellectual property</h3>
        <p>
          The app's name, design, and code are the property of the developer. These terms do not
          grant you any right to redistribute or resell the app.
        </p>

        <h3>9. Contact</h3>
        <p>
          Questions about these terms can be sent to{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </section>

      <section className="card card-pad legal-doc" id="privacy" aria-labelledby="privacy-title">
        <div className="section-head">
          <div>
            <span className="eyebrow">Privacy Policy</span>
            <h2 id="privacy-title">What happens to your information</h2>
          </div>
        </div>

        <h3>1. Summary</h3>
        <p>
          Badyet does not have accounts, sign-in, or a server that stores your records. Your
          expenses, goals, categories, and settings stay in this browser on this device. The only
          exception is the optional Google Drive backup, which you turn on yourself.
        </p>

        <h3>2. Information you enter</h3>
        <p>
          Pay amounts, pay schedule, currency, budget method, categories, expenses, notes, and
          savings goals are stored locally using the browser's IndexedDB, with localStorage as a
          fallback. This information is never uploaded by the app.
        </p>

        <h3>3. Local storage keys</h3>
        <p>
          The app also keeps a few small preference and feedback entries in your browser's local
          storage (for example, whether the intro tour has been seen and the draft of your feedback
          note). These stay on your device.
        </p>

        <h3>4. Optional Google Drive backup</h3>
        <p>
          If you choose to connect Google Drive, Badyet asks Google for permission to use the app data
          folder only (<code>drive.appdata</code>), which is a private folder your other apps cannot
          see. A single file, <code>badyet-backup.json</code>, is written there and contains
          everything listed above. The browser talks to Google directly; no Badyet server is
          involved, and the access token is kept in memory and discarded when you reload or
          disconnect. Google's own terms and privacy policy apply to that file.
        </p>

        <h3>5. Website analytics</h3>
        <p>
          The hosted version of Badyet uses Vercel Analytics to collect aggregated, privacy-friendly
          usage data such as page views, referrers, country, and device type. It does not use
          advertising cookies and does not receive the financial information you enter. Standard
          technical data (IP address, browser details) may be processed by the hosting provider to
          serve the app.
        </p>

        <h3>6. Feedback email</h3>
        <p>
          Sending feedback opens your own email app with a message addressed to{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Nothing is sent until you choose
          to send it, and the message then contains whatever you wrote plus your email address.
        </p>

        <h3>7. Sharing and selling</h3>
        <p>
          Your budget records are not shared, sold, or rented. The only third parties involved are
          the static hosting provider, the analytics service described above, and Google Drive when
          you turn on the optional backup.
        </p>

        <h3>8. Retention and deletion</h3>
        <p>
          Your data is kept on your device until you delete it. You can remove individual expenses
          and goals in the app, or use <strong>Reset all data</strong> in Setup to erase everything
          and restore the defaults. Clearing your browser's site data for Badyet has the same
          effect. Deletion is immediate and cannot be undone.
        </p>

        <h3>9. Children</h3>
        <p>
          Badyet is intended for general audiences and is not directed at children under 13. The app
          does not knowingly collect personal information from children.
        </p>

        <h3>10. Your choices</h3>
        <p>
          Because the app stores data locally, you control it directly: edit it in the app, reset it
          in Setup, or clear site data in your browser. Installing the app is optional and can be
          undone at any time.
        </p>

        <h3>11. Changes to this policy</h3>
        <p>
          This policy may be updated as the app changes. The effective date above reflects the
          current version, and continued use after an update means you accept the revised policy.
        </p>

        <h3>12. Contact</h3>
        <p>
          Privacy questions or data concerns can be sent to{' '}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </section>

      <div className="legal-foot">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>
          Back
        </button>
        <span className="xsmall muted">
          © {new Date().getFullYear()} Badyet. All rights reserved. · Badyet v1.1.0 · Effective{' '}
          {EFFECTIVE_DATE}
        </span>
      </div>
    </div>
  )
}
