import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CarFront,
  LayoutDashboard,
  ShieldCheck,
  UserCircle,
  LogOut,
  Menu,
  X,
  ArrowLeftRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, activeMode, switchMode, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const handleToggleMode = () => {
    const next = activeMode === 'host' ? 'renter' : 'host';
    switchMode(next);
    navigate('/dashboard');
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-slate-800 text-white'
        : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-900/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 shadow-sm">
            <CarFront className="h-5 w-5" strokeWidth={2.4} />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight">ParkShare</span>
            <span className="hidden text-[11px] font-medium text-emerald-400 sm:block">
              P2P Garage Marketplace
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          <NavLink to="/" end className={navLinkClass}>
            Explore Spots
          </NavLink>

          {user && (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                <UserCircle className="h-4 w-4" />
                Profile
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={navLinkClass}>
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Admin
                </NavLink>
              )}
            </>
          )}
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <button
                type="button"
                id="nav-mode-switch"
                onClick={handleToggleMode}
                title="Switch between Renter and Host mode"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-500/60 hover:text-white"
              >
                <ArrowLeftRight className="h-3.5 w-3.5 text-emerald-400" />
                {activeMode === 'host' ? 'Host Mode' : 'Renter Mode'}
              </button>

              <div className="flex items-center gap-2 border-l border-slate-700 pl-3">
                <span className="max-w-[130px] truncate text-sm font-medium text-slate-200">
                  {user.name}
                </span>
                <button
                  type="button"
                  id="nav-logout-btn"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-emerald-400"
              >
                List or Book
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-800 bg-slate-900 px-4 pb-4 pt-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Explore Spots
            </NavLink>
            {user ? (
              <>
                <NavLink
                  to="/dashboard"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard ({activeMode === 'host' ? 'Host' : 'Renter'})
                </NavLink>
                <NavLink
                  to="/profile"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <UserCircle className="h-4 w-4" />
                  Profile
                </NavLink>
                {user.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    className={navLinkClass}
                    onClick={() => setMobileOpen(false)}
                  >
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Admin Panel
                  </NavLink>
                )}
                <button
                  type="button"
                  onClick={handleToggleMode}
                  className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-semibold text-emerald-400"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                  Switch to {activeMode === 'host' ? 'Renter' : 'Host'} Mode
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-3 py-2 text-sm font-semibold text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-slate-700 py-2 text-center text-sm font-semibold text-white"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-emerald-500 py-2 text-center text-sm font-semibold text-slate-950"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
