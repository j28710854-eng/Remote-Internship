import { Link, NavLink, Outlet } from 'react-router-dom';
import { GraduationCap, LayoutDashboard, ShieldCheck, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
  }`;

export function PublicLayout() {
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);

  const links = (
    <>
      <NavLink to="/" className={navLinkClass} onClick={() => setOpen(false)} end>
        Home
      </NavLink>
      <NavLink to="/privacy" className={navLinkClass} onClick={() => setOpen(false)}>
        Privacy
      </NavLink>
      <NavLink to="/terms" className={navLinkClass} onClick={() => setOpen(false)}>
        Terms
      </NavLink>
      <NavLink to="/contact" className={navLinkClass} onClick={() => setOpen(false)}>
        Contact
      </NavLink>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={18} />
            </span>
            InternPath
          </Link>
          <nav className="hidden md:flex items-center gap-1">{links}</nav>
          <div className="hidden md:flex items-center gap-3">
            {isAdmin && (
              <Link to="/admin" className="btn-secondary !py-2">
                <ShieldCheck size={16} /> Admin
              </Link>
            )}
            {user ? (
              <Link to="/dashboard" className="btn-primary !py-2">
                <LayoutDashboard size={16} /> Dashboard
              </Link>
            ) : (
              <Link to="/login" className="btn-primary !py-2">
                Sign in
              </Link>
            )}
          </div>
          <button
            className="md:hidden p-2 text-slate-600"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 flex flex-col gap-1">
            {links}
            {user ? (
              <Link to="/dashboard" className="btn-primary mt-2" onClick={() => setOpen(false)}>
                Dashboard
              </Link>
            ) : (
              <Link to="/login" className="btn-primary mt-2" onClick={() => setOpen(false)}>
                Sign in
              </Link>
            )}
          </div>
        )}
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-slate-100 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <span>© {new Date().getFullYear()} InternPath. Free remote internships for Indian college students.</span>
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:text-slate-800">Privacy</Link>
            <Link to="/terms" className="hover:text-slate-800">Terms</Link>
            <Link to="/contact" className="hover:text-slate-800">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function AppLayout() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const studentLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/program', label: 'Program' },
    { to: '/settings', label: 'Settings' },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Overview' },
    { to: '/admin/students', label: 'Students' },
    { to: '/admin/reviews', label: 'Review queue' },
    { to: '/admin/content', label: 'Content' },
    { to: '/admin/certificates', label: 'Certificates' },
  ];
  const links = isAdmin ? adminLinks : studentLinks;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={18} />
            </span>
            InternPath
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={navLinkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden md:flex items-center gap-3">
            <span className="text-sm text-slate-500">{profile?.full_name || user?.email}</span>
            <button onClick={signOut} className="btn-secondary !py-2">
              <LogOut size={16} /> Sign out
            </button>
          </div>
          <button
            className="md:hidden p-2 text-slate-600"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 flex flex-col gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={navLinkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            ))}
            <button
              onClick={signOut}
              className="mt-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 text-left"
            >
              Sign out
            </button>
          </div>
        )}
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
