export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-500">Last updated: December 2026</p>
      <div className="mt-8 space-y-8 text-slate-700 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-slate-900">What we collect</h2>
          <p className="mt-2 text-sm">
            When you sign up and enroll, we collect: your full name, email address, college
            name, GitHub username, and date of birth. If you are under 18, we also collect
            your guardian's name and email. We collect quiz attempts, project submissions and
            review results as part of running the program.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-900">Why we collect it</h2>
          <p className="mt-2 text-sm">
            To run the internship: to generate your offer letter, track your progress, review
            your project work, issue verifiable certificates, and contact you about the
            program. We do not sell your data or use it for advertising.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-900">AI review of your code</h2>
          <p className="mt-2 text-sm">
            When you submit a project, key files from your public repository (such as the
            README and main source files) may be sent to a third-party AI service (Google
            Gemini) to generate a review report. Your repository must be public for
            submission, so anything in it is already visible to the world.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-900">What is public</h2>
          <p className="mt-2 text-sm">
            If you earn a certificate, your name, track, certificate tier and issue date
            become available on a public verification page via your unique certificate ID or
            QR code. Nothing else about you is public.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-900">Your rights</h2>
          <p className="mt-2 text-sm">
            You can download all of your data, withdraw your consent, or delete your account
            entirely from your Settings page at any time. Deleting your account removes your
            profile, enrollment, submissions and reviews. Issued certificates that you
            already shared may persist in verification records until revoked.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-900">Contact</h2>
          <p className="mt-2 text-sm">
            Questions about your data? Reach us through the <a href="/contact" className="text-indigo-600 hover:underline">contact page</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
