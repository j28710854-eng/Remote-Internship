import { useState, type FormEvent } from 'react';
import { Mail, MessageCircle, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Contact us</h1>
      <p className="mt-2 text-slate-600">
        Questions about the program, your data, or a certificate? We read everything.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="card p-7">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Mail size={20} />
          </span>
          <h2 className="mt-4 font-semibold text-slate-900">Email</h2>
          <p className="mt-1 text-sm text-slate-600">
            hello@internpath.example — we usually reply within 2 working days.
          </p>
        </div>
        <div className="card p-7">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <MessageCircle size={20} />
          </span>
          <h2 className="mt-4 font-semibold text-slate-900">Discord community</h2>
          <p className="mt-1 text-sm text-slate-600">
            Enrolled students get an invite link on their dashboard. Fastest way to get help.
          </p>
        </div>
      </div>

      <div className="mt-8 card p-7">
        {sent ? (
          <div className="text-center py-6">
            <CheckCircle2 className="mx-auto text-emerald-500" size={44} />
            <h2 className="mt-4 text-xl font-bold text-slate-900">Message received</h2>
            <p className="mt-2 text-sm text-slate-500">
              Thanks for reaching out — we'll get back to you soon.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="font-semibold text-slate-900">Send a message</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="c-name">Your name</label>
                <input id="c-name" className="input" required />
              </div>
              <div>
                <label className="label" htmlFor="c-email">Email</label>
                <input id="c-email" type="email" className="input" required />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="c-topic">Topic</label>
              <select id="c-topic" className="input" required>
                <option value="">Choose a topic…</option>
                <option>Application question</option>
                <option>Program / curriculum</option>
                <option>Certificate verification</option>
                <option>Data & privacy</option>
                <option>Something else</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="c-msg">Message</label>
              <textarea id="c-msg" className="input min-h-32" required />
            </div>
            <button type="submit" className="btn-primary">Send message</button>
          </form>
        )}
      </div>
    </div>
  );
}
