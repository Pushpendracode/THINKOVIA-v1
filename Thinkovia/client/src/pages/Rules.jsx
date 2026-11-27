import PublicHeader from '../components/PublicHeader.jsx'
import PublicFooter from '../components/PublicFooter.jsx'

// IMPORTANT: replace this with your real contact email before sharing the site
const CONTACT_EMAIL = 'your-email@example.com'

export default function Rules() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <PublicHeader />

      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Community rules and privacy
        </h1>
        <p className="mt-2 text-slate-600">
          THINKOVIA is a small beta community for learners. These rules keep it helpful and
          safe. The app is in beta, so things may change or break.
        </p>

        <section className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">Community rules</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            <li>
              <strong>Adults only.</strong> You must be 18 or older. You confirm this when you
              sign up.
            </li>
            <li>
              <strong>Be respectful.</strong> No harassment, hate, threats or personal attacks.
            </li>
            <li>
              <strong>Keep it useful.</strong> No spam, ads, scams, or content you do not have
              the right to share.
            </li>
            <li>
              <strong>No harmful or adult content.</strong>
            </li>
            <li>
              <strong>Protect privacy.</strong> Do not share other people's private
              information.
            </li>
            <li>
              <strong>Report and block.</strong> Use <em>Report</em> on any post that breaks
              these rules, and <em>Block</em> to stop seeing someone. Reports are reviewed by
              hand, so it can take some time. Posts that break the rules may be removed, and
              accounts may be suspended.
            </li>
          </ol>
        </section>

        <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">Privacy</h2>

          <h3 className="mt-3 font-semibold text-slate-900">What we store</h3>
          <p className="mt-1">
            Your name, your email, and your password (kept in a scrambled form that we cannot
            read). Your doubts, answers, daily progress posts, streak counts, the reports you
            send, and the list of people you block.
          </p>

          <h3 className="mt-3 font-semibold text-slate-900">Why we store it</h3>
          <p className="mt-1">
            To run the app: logging you in, showing posts, counting streaks, and keeping the
            community safe.
          </p>

          <h3 className="mt-3 font-semibold text-slate-900">Who can see what</h3>
          <p className="mt-1">
            Your name appears on your posts, answers and progress updates to other logged-in
            users. Your email is not shown to other users. We do not ask for phone numbers,
            ID numbers or payment details.
          </p>

          <h3 className="mt-3 font-semibold text-slate-900">Services we use</h3>
          <p className="mt-1">
            We use third-party providers to host the app and the database. We do not sell your
            personal data.
          </p>

          <h3 className="mt-3 font-semibold text-slate-900">Deleting your data</h3>
          <p className="mt-1">
            Account deletion is not built into the app yet. To delete your account and your
            data, email us at{' '}
            <a className="font-medium text-indigo-600 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            .
          </p>

          <h3 className="mt-3 font-semibold text-slate-900">Contact</h3>
          <p className="mt-1">
            Questions, reports or feedback:{' '}
            <a className="font-medium text-indigo-600 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </p>

          <p className="mt-4 text-sm text-slate-500">Last updated: November 2026</p>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}