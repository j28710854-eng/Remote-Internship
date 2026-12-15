export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Terms of Participation</h1>
      <p className="mt-2 text-sm text-slate-500">Last updated: December 2026</p>
      <div className="mt-8 space-y-8 text-slate-700 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold text-slate-900">1. The program</h2>
          <p className="mt-2 text-sm">
            InternPath is a free, unpaid, 8-week remote internship program for Indian college
            students. Acceptance is at the program's discretion. The internship is
            learning-focused and does not guarantee employment, payment, or academic credit.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-900">2. Your commitments</h2>
          <p className="mt-2 text-sm">
            Participate honestly: your submitted work must be substantially your own. Weeks
            2–4 intentionally discourage AI assistance. Automated commit analysis flags
            suspicious patterns (single bulk commits, placeholder messages, work outside the
            program period). Attempting to game reviews may result in removal without a
            certificate.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-900">3. Deadlines and certificates</h2>
          <p className="mt-2 text-sm">
            Weekly milestones are suggestions only and never lock content. There is one final
            deadline with a 5-day grace period. Certificates are issued solely at the
            program's discretion after a human review, in three tiers (Completion, Merit,
            Excellence) based on your final review score. The program may revoke a certificate
            if it was earned through dishonest means.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-900">4. Your content</h2>
          <p className="mt-2 text-sm">
            You keep full ownership of everything you build. By submitting a public repository
            for review, you allow us to view it, analyze its commit history, and send key
            files to an AI service for automated feedback.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-900">5. Conduct</h2>
          <p className="mt-2 text-sm">
            Be respectful in the community spaces (Discord and elsewhere). Harassment or abuse
            leads to removal.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-900">6. Changes</h2>
          <p className="mt-2 text-sm">
            We may update these terms; material changes will be announced to enrolled
            students. Continuing after a change means you accept it.
          </p>
        </section>
      </div>
    </div>
  );
}
