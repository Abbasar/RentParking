import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  CarFront,
  CalendarCheck,
  DollarSign,
  ShieldCheck,
  Ban,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/client';
import { formatCurrency } from '../utils/format';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('listings');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, listingsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/listings'),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data.stats);
      setListings(listingsRes.data.listings || []);
      setUsers(usersRes.data.users || []);
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const toggleVerify = async (listing) => {
    try {
      await api.patch(`/admin/listings/${listing.id}/verify`, {
        is_verified: !listing.is_verified,
      });
      loadAdminData();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const toggleSuspend = async (listing) => {
    try {
      await api.patch(`/admin/listings/${listing.id}/suspend`, {
        is_suspended: !listing.is_suspended,
      });
      loadAdminData();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            Platform Administration
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Admin Control Panel
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor marketplace health, verify host listings, and moderate suspended spots.
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {/* Overview KPIs */}
        {stats && (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Users
                <Users className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.total_users}</p>
              <p className="mt-1 text-xs text-slate-500">
                {stats.total_hosts} hosts • {stats.total_renters} renters
              </p>
            </div>

            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Listings
                <CarFront className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.total_listings}</p>
              <p className="mt-1 text-xs text-slate-500">
                {stats.verified_listings} verified • {stats.suspended_listings} suspended
              </p>
            </div>

            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Bookings
                <CalendarCheck className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.total_bookings}</p>
              <p className="mt-1 text-xs text-slate-500">
                {stats.pending_bookings} pending • {stats.completed_bookings} completed
              </p>
            </div>

            <div className="card-surface p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                Gross Volume
                <DollarSign className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {formatCurrency(stats.gross_booking_volume)}
              </p>
              <p className="mt-1 text-xs text-slate-500">Approved &amp; completed bookings</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mt-8 flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('listings')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'listings'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            Garage Listings ({listings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'users'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            Registered Users ({users.length})
          </button>
        </div>

        {/* Listings Moderation Table */}
        {loading ? (
          <div className="mt-5 h-64 animate-pulse rounded-2xl bg-slate-200" />
        ) : activeTab === 'listings' ? (
          <div className="card-surface mt-5 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Listing</th>
                    <th className="px-5 py-3.5">Host</th>
                    <th className="px-5 py-3.5">Rates</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {listings.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">{item.title}</p>
                        <p className="text-xs text-slate-500">
                          {item.area} • {item.vehicle_type} • {item.booking_count} bookings
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">{item.host_name}</p>
                        <p className="text-xs text-slate-400">{item.host_email}</p>
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {formatCurrency(item.hourly_rate)}/hr
                        <span className="block text-xs font-normal text-slate-400">
                          {formatCurrency(item.daily_rate)}/day
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {item.is_verified ? (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                              Verified
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                              Unverified
                            </span>
                          )}
                          {item.is_suspended && (
                            <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                              Suspended
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => toggleVerify(item)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              item.is_verified
                                ? 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                : 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {item.is_verified ? 'Unverify' : 'Verify'}
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleSuspend(item)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                              item.is_suspended
                                ? 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800'
                                : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                            }`}
                          >
                            <Ban className="h-3.5 w-3.5" />
                            {item.is_suspended ? 'Restore' : 'Suspend'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="card-surface mt-5 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Vehicle Plate</th>
                    <th className="px-5 py-3.5">Activity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">
                          {u.email} {u.phone ? `• ${u.phone}` : ''}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold capitalize text-slate-700">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                        {u.vehicle_number || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {u.listing_count} listings • {u.booking_count} bookings
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
