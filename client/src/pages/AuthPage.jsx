import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CarFront, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Renter Demo', email: 'renter@parkshare.io', password: 'Password123!' },
  { label: 'Host Demo', email: 'host@parkshare.io', password: 'Password123!' },
  { label: 'Admin Demo', email: 'admin@parkshare.io', password: 'Password123!' },
];

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    vehicle_number: '',
    role: 'renter',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const user = isRegister
        ? await register(form)
        : await login(form.email, form.password);
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acct) => {
    setForm((prev) => ({ ...prev, email: acct.email, password: acct.password }));
    setError('');
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="card-surface overflow-hidden">
          <div className="bg-slate-900 px-6 py-6 text-white">
            <div className="flex items-center gap-2 text-emerald-400">
              <CarFront className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-widest">ParkShare Account</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
              {isRegister ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              {isRegister
                ? 'One account lets you both book parking spaces and host your own garage.'
                : 'Sign in to manage bookings, digital parking passes, or your listings.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            {isRegister && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Jordan Taylor"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Primary Mode (Switchable Anytime)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'renter', label: 'Find Parking (Renter)' },
                      { id: 'host', label: 'List a Garage (Host)' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setForm({ ...form, role: opt.id })}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                          form.role === opt.id
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Email Address *
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500"
              >
                Password *
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 6 characters"
                className="input-field"
              />
            </div>

            {isRegister && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+1-415-555-0199"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Vehicle Plate
                  </label>
                  <input
                    type="text"
                    value={form.vehicle_number}
                    onChange={(e) =>
                      setForm({ ...form, vehicle_number: e.target.value.toUpperCase() })
                    }
                    placeholder="CA-7XYZ123"
                    className="input-field font-mono uppercase"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              id="auth-submit-btn"
              disabled={submitting}
              className="btn-primary w-full py-3"
            >
              {submitting
                ? 'Please wait...'
                : isRegister
                  ? 'Create Account'
                  : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>

            {!isRegister && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Quick-fill Seeded Demo Accounts
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {DEMO_ACCOUNTS.map((acct) => (
                    <button
                      key={acct.email}
                      type="button"
                      onClick={() => fillDemo(acct)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-700"
                    >
                      {acct.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="pt-1 text-center text-sm text-slate-500">
              {isRegister ? (
                <>
                  Already have an account?{' '}
                  <Link to="/login" className="font-semibold text-emerald-700 hover:underline">
                    Sign in
                  </Link>
                </>
              ) : (
                <>
                  New to ParkShare?{' '}
                  <Link to="/register" className="font-semibold text-emerald-700 hover:underline">
                    Create an account
                  </Link>
                </>
              )}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
