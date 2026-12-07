import { useState } from 'react';
import { UserCircle, Phone, Car, Landmark, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    vehicle_number: user?.vehicle_number || '',
    payout_info: user?.payout_info || '',
    role: user?.role || 'renter',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      await updateProfile(form);
      setSaved(true);
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="card-surface overflow-hidden">
          <div className="bg-slate-900 px-6 py-6 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950">
                <UserCircle className="h-7 w-7" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">{user?.name}</h1>
                <p className="text-sm text-slate-300">
                  {user?.email} •{' '}
                  <span className="capitalize text-emerald-400">{user?.role} account</span>
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            {saved && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                Profile changes saved successfully.
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1-415-555-0199"
                className="input-field"
              />
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h2 className="text-sm font-bold text-slate-900">Renter Details</h2>
              <p className="text-xs text-slate-500">
                Auto-filled when you request a parking space and displayed on your Digital Parking
                Pass.
              </p>
              <div className="mt-3">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Car className="h-3.5 w-3.5 text-emerald-600" />
                  Vehicle License Plate Number
                </label>
                <input
                  type="text"
                  value={form.vehicle_number}
                  onChange={(e) =>
                    setForm({ ...form, vehicle_number: e.target.value.toUpperCase() })
                  }
                  placeholder="CA-9BZX318"
                  className="input-field font-mono uppercase"
                />
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h2 className="text-sm font-bold text-slate-900">Host Payout Details</h2>
              <p className="text-xs text-slate-500">
                Where your parking rental earnings should be settled.
              </p>
              <div className="mt-3">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <Landmark className="h-3.5 w-3.5 text-emerald-600" />
                  Bank / Payout Account Info
                </label>
                <input
                  type="text"
                  value={form.payout_info}
                  onChange={(e) => setForm({ ...form, payout_info: e.target.value })}
                  placeholder="e.g. Chase Bank •••• 4821 (ACH) or PayPal email"
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={saving} className="btn-primary px-6">
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
