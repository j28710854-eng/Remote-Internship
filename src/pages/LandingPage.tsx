import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Code2,
  FileCheck,
  Award,
  Search,
  ShieldCheck,
  QrCode,
  ChevronDown,
  GitBranch,
  Users,
  Clock,
  Briefcase,
} from 'lucide-react';
import { useState } from 'react';
import { TRACKS } from '@/lib/types';

const STEPS = [
  {
    icon: ClipboardList,
    title: 'Apply & enroll',
    text: 'Fill one short form with your details and pick your track. Your offer letter is generated instantly.',
  },
  {
    icon: Code2,
    title: 'Week 1: foundations',
    text: 'Everyone learns Git, GitHub and remote work basics together, then clears one common quiz.',
  },
  {
    icon: GitBranch,
    title: 'Weeks 2–4: your own project',
    text: 'Build a small project of your choice from scratch. AI use is discouraged — the learning is the point.',
  },
  {
    icon: Users,
    title: 'Weeks 5–8: team-style project',
    text: 'Pick a project from our curated idea list and build it with weekly reviews and feedback.',
  },
  {
    icon: Award,
    title: 'Get reviewed & certified',
    text: 'Submit your repo, get an AI score and commit-health report, and earn a verifiable certificate.',
  },
];

const ROADMAP = [
  { week: 'Week 1', title: 'Foundations for everyone', detail: 'Git, GitHub, remote work habits. One common quiz.' },
  { week: 'Weeks 2–4', title: 'Your own project', detail: 'Choose, plan, build and submit a small project yourself.' },
  { week: 'Weeks 5–8', title: 'Curated idea project', detail: 'Pick from our list (or get auto-assigned) and build it out.' },
  { week: 'Final week', title: 'Review & certificate', detail: 'Final deadline with a 5-day grace period, then certification.' },
];

const TIERS = [
  {
    name: 'Completion',
    range: 'Score 60–74',
    color: 'bg-slate-100 text-slate-700 ring-slate-200',
    perks: ['Verifiable certificate', 'QR verification page', 'LinkedIn-ready'],
  },
  {
    name: 'Merit',
    range: 'Score 75–89',
    color: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    perks: ['Everything in Completion', 'Merit badge on certificate', 'Priority review'],
  },
  {
    name: 'Excellence',
    range: 'Score 90+',
    color: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    perks: ['Everything in Merit', 'Excellence badge', 'Spotlight in community'],
  },
];

const FAQS = [
  {
    q: 'Is the internship really free?',
    a: 'Yes. InternPath is completely free for all Indian college students. There are no fees at any stage — application, program, or certificate.',
  },
  {
    q: 'How much time do I need each week?',
    a: 'Plan for roughly 8–10 hours per week. Milestones are soft and suggested — you will never be locked out of content for falling behind, as long as you finish by the final deadline (with a 5-day grace period).',
  },
  {
    q: 'Can I use AI tools like ChatGPT?',
    a: 'For weeks 2–4 (your own project), AI use is actively discouraged — struggling through it is how you learn. For weeks 5–8, your code is reviewed for commit health, and paste-everything commits are flagged.',
  },
  {
    q: 'How is my work reviewed?',
    a: 'Two ways: a rule-based commit analysis (consistency, commit messages, spread across days) and an AI code review of your key files. You get a score out of 100 with written feedback. Nobody fails — below the bar just means resubmit with improvements.',
  },
  {
    q: 'Is the certificate verifiable?',
    a: 'Yes. Every certificate has a unique ID and QR code linking to a public verification page showing your name, track, tier and issue date.',
  },
  {
    q: 'What if I am under 18?',
    a: 'You can still join. We just ask for a guardian name and email during signup, and we keep your data handling extra careful.',
  },
];

const trackIcons: Record<string, string> = {
  'Web Development': '🌐',
  'AI/ML': '🤖',
  'Data Analytics': '📊',
  'App Development': '📱',
  'UI/UX': '🎨',
};

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-white">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/60 via-white to-white" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="max-w-3xl">
            <span className="badge bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100">
              <ShieldCheck size={13} /> 100% free · remote · for Indian college students
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              A real internship,
              <span className="text-indigo-600"> from your hostel room.</span>
            </h1>
            <p className="mt-5 text-lg text-slate-600 leading-relaxed max-w-2xl">
              An 8-week remote tech internship where you build two real projects, get honest
              code reviews, and earn a verifiable certificate. No fees. No fluff. Just work
              that proves you can build.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link to="/login" className="btn-primary !px-7 !py-3 !text-base">
                Apply now <ArrowRight size={18} />
              </Link>
              <a href="#how-it-works" className="btn-secondary !px-7 !py-3 !text-base">
                How it works
              </a>
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-500">
              <span className="flex items-center gap-1.5"><Clock size={15} className="text-indigo-500" /> 8 weeks, ~8 hrs/week</span>
              <span className="flex items-center gap-1.5"><Briefcase size={15} className="text-indigo-500" /> 5 career tracks</span>
              <span className="flex items-center gap-1.5"><FileCheck size={15} className="text-indigo-500" /> Verifiable certificate</span>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">How it works</h2>
            <p className="mt-3 text-slate-600">Five steps from application to certificate.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step, i) => (
              <div key={step.title} className="card p-6 hover:shadow-card-hover transition-shadow duration-200">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <step.icon size={20} />
                  </span>
                  <span className="text-xs font-bold text-slate-300 text-2xl">{i + 1}</span>
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tracks */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">Choose your track</h2>
            <p className="mt-3 text-slate-600">Five paths, one goal: proof you can build.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TRACKS.map((track) => (
              <div
                key={track}
                className="card p-6 text-center hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200"
              >
                <span className="text-3xl">{trackIcons[track]}</span>
                <h3 className="mt-3 font-semibold text-slate-900 text-sm">{track}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">The 8-week roadmap</h2>
            <p className="mt-3 text-slate-600">Structured, but humane. Soft milestones, one real deadline.</p>
          </div>
          <div className="mt-12 max-w-3xl mx-auto">
            <div className="relative border-l-2 border-indigo-200 ml-3 space-y-10">
              {ROADMAP.map((item) => (
                <div key={item.week} className="relative pl-8">
                  <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-indigo-600 bg-white" />
                  <span className="badge bg-indigo-50 text-indigo-700">{item.week}</span>
                  <h3 className="mt-2 font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Certificate preview */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              A certificate that can be checked
            </h2>
            <p className="mt-4 text-slate-600 leading-relaxed">
              Every certificate carries a unique ID and a QR code that opens a public
              verification page — so any recruiter can confirm it in seconds.
            </p>
            <div className="mt-6 flex items-start gap-3 text-sm text-slate-600">
              <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
              Unique ID on every certificate, verifiable at /verify/&lt;id&gt;
            </div>
            <div className="mt-3 flex items-start gap-3 text-sm text-slate-600">
              <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
              Three tiers: Completion, Merit and Excellence
            </div>
            <div className="mt-3 flex items-start gap-3 text-sm text-slate-600">
              <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
              Issued only after a human approves your final submission
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-tr from-indigo-100 to-transparent rounded-3xl rotate-1" />
            <div className="relative card !rounded-3xl p-8">
              <div className="h-2 w-16 rounded-full bg-indigo-600" />
              <p className="mt-6 text-xs font-semibold tracking-widest text-slate-400 uppercase">
                Certificate of Internship
              </p>
              <p className="mt-4 text-3xl font-serif italic font-bold text-slate-800">Aarav Sharma</p>
              <div className="mt-2 h-px w-48 bg-indigo-300" />
              <p className="mt-4 text-sm text-slate-600">
                completed the 8-week internship in the{' '}
                <span className="font-semibold text-slate-800">Web Development</span> track,
                earning the{' '}
                <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">Excellence</span>{' '}
                tier.
              </p>
              <div className="mt-6 flex items-end justify-between">
                <div>
                  <p className="text-xs text-slate-400">Certificate ID</p>
                  <p className="font-mono text-sm font-semibold text-slate-700">IP-CERT-2026-A7K2M9</p>
                </div>
                <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                  <QrCode size={44} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tiers */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">Certificate tiers</h2>
            <p className="mt-3 text-slate-600">Your final review score decides your tier.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {TIERS.map((tier) => (
              <div key={tier.name} className="card p-7 hover:shadow-card-hover transition-shadow">
                <span className={`badge ring-1 ${tier.color}`}>{tier.name}</span>
                <p className="mt-3 text-sm font-semibold text-slate-500">{tier.range}</p>
                <ul className="mt-5 space-y-2.5">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle2 size={16} className="text-indigo-500 shrink-0 mt-0.5" />
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-center">
            Frequently asked questions
          </h2>
          <div className="mt-10 space-y-3">
            {FAQS.map((faq, i) => (
              <div key={faq.q} className="card overflow-hidden">
                <button
                  className="w-full flex items-center justify-between px-6 py-4 text-left font-semibold text-slate-800 hover:bg-slate-50 transition"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  {faq.q}
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-slate-400 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === i && (
                  <p className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-indigo-600">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center">
          <h2 className="text-3xl font-bold text-white">Ready to build something real?</h2>
          <p className="mt-3 text-indigo-100">Applications take less than five minutes.</p>
          <Link
            to="/login"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 text-base font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50 transition"
          >
            Apply now <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
