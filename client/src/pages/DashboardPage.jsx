import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Plus,
  QrCode,
  Star,
  Check,
  X,
  Edit3,
  Trash2,
  Power,
  DollarSign,
  CarFront,
  Clock,
  CheckCircle2,
  CreditCard,
  MapPin,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import ParkingPassModal from '../components/ParkingPassModal';
import ReviewModal from '../components/ReviewModal';
import ListingFormModal from '../components/ListingFormModal';
import {
  formatCurrency,
  formatDateTimeReadable,
  formatTimeShort,
  STATUS_STYLES,
} from '../utils/format';

export default function DashboardPage() {
  const { user, activeMode, switchMode } = useAuth();
  const location = useLocation();
  const [flash, setFlash] = useState(location.state?.flash || '');

  // Renter state
  const [myBookings, setMyBookings] = useState([]);
  const [renterFilter, setRenterFilter] = useState('upcoming');
  const [passBooking, setPassBooking] = useState(null);
  const [reviewBooking, setReviewBooking] = useState(null);

  // Host state
  const [myListings, setMyListings] = useState([]);
  const [hostBookings, setHostBookings] = useState([]);
  const [hostStats, setHostStats] = useState({
    total_earnings: 0,
    paid_earnings: 0,
    pending_count: 0,
    approved_count: 0,
    completed_count: 0,
  });
  const [listingModalOpen, setListingModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState(null);

  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setActionError('');
    try {
      if (activeMode === 'renter') {
        const { data } = await api.get('/bookings/my-bookings');
        setMyBookings(data.bookings || []);
      } else {
        const [listingsRes, bookingsRes] = await Promise.all([
          api.get('/garages/my-listings'),
          api.get('/bookings/host-bookings'),
        ]);
        setMyListings(listingsRes.data.garages || []);
        setHostBookings(bookingsRes.data.bookings || []);
        setHostStats(bookingsRes.data.stats || {});
      }
    } catch (err) {
      setActionError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [activeMode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleBookingStatus = async (bookingId, status) => {
    setActionError('');
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status });
      setFlash(`Booking #${bookingId} marked as ${status}.`);
      loadData();
    } catch (err) {
      setActionError(err.friendlyMessage);
    }
  };

  const handlePayBooking = async (bookingId) => {
    setActionError('');
    try {
      await api.patch(`/bookings/${bookingId}/pay`);
      setFlash(`Payment confirmed for Booking #${bookingId}.`);
      loadData();
    } catch (err) {
      setActionError(err.friendlyMessage);
    }
  };

  const handleToggleListingActive = async (listing) => {
    setActionError('');
    try {
      await api.patch(`/garages/${listing.id}/availability`, {
        is_active: !listing.is_active,
      });
      loadData();
    } catch (err) {
      setActionError(err.friendlyMessage);
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (!window.confirm('Delete this parking listing permanently?')) return;
    setActionError('');
    try {
      await api.delete(`/garages/${listingId}`);
      setFlash('Listing deleted.');
      loadData();
    } catch (err) {
      setActionError(err.friendlyMessage);
    }
  };

  const filteredRenterBookings = myBookings.filter((b) => {
    if (renterFilter === 'upcoming') return ['pending', 'approved'].includes(b.status);
    if (renterFilter === 'completed') return b.status === 'completed';
    return ['rejected', 'cancelled'].includes(b.status);
  });

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Seamless Mode Switcher */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {activeMode === 'host' ? 'Host Dashboard' : 'Renter Dashboard'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Welcome back, {user?.name}. Seamlessly switch between booking spaces and hosting your
              own.
            </p>
          </div>

          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              id="mode-tab-renter"
              onClick={() => switchMode('renter')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                activeMode === 'renter'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Renter Mode
            </button>
            <button
              type="button"
              id="mode-tab-host"
              onClick={() => switchMode('host')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                activeMode === 'host'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Host Mode
            </button>
          </div>
        </div>

        {/* Notifications */}
        {flash && (
          <div className="mt-5 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <span>{flash}</span>
            <button type="button" onClick={() => setFlash('')} className="text-emerald-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {actionError && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {actionError}
          </div>
        )}

        {/* ==================== RENTER DASHBOARD ==================== */}
        {activeMode === 'renter' && (
          <div className="mt-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {[
                  { id: 'upcoming', label: 'Upcoming & Active' },
                  { id: 'completed', label: 'Completed' },
                  { id: 'cancelled', label: 'Cancelled / Rejected' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRenterFilter(tab.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      renterFilter === tab.id
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <Link to="/" className="btn-primary">
                Book Another Spot
              </Link>
            </div>

            {loading ? (
              <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
            ) : filteredRenterBookings.length === 0 ? (
              <div className="card-surface p-12 text-center">
                <p className="text-base font-bold text-slate-800">No bookings in this category</p>
                <p className="mt-1 text-sm text-slate-500">
                  Browse verified residential garages and reserve your next spot in seconds.
                </p>
                <Link to="/" className="btn-navy mt-4">
                  Explore Parking Spaces
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRenterBookings.map((b) => (
                  <div
                    key={b.id}
                    className="card-surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex gap-4">
                      <img
                        src={b.garage_image || '/images/garage-covered.jpg'}
                        alt={b.garage_title}
                        className="h-20 w-28 shrink-0 rounded-xl object-cover"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                              STATUS_STYLES[b.status]
                            }`}
                          >
                            {b.status}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                              b.payment_status === 'paid'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {b.payment_status}
                          </span>
                          <span className="font-mono text-xs text-slate-400">
                            #PS-{String(b.id).padStart(5, '0')}
                          </span>
                        </div>

                        <Link
                          to={`/garages/${b.garage_id}`}
                          className="mt-1 block text-base font-bold text-slate-900 hover:text-emerald-700"
                        >
                          {b.garage_title}
                        </Link>
                        <p className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {b.garage_address}, {b.garage_area}
                        </p>
                        <p className="mt-1 text-xs font-medium text-slate-600">
                          {formatDateTimeReadable(b.start_time)} →{' '}
                          {formatDateTimeReadable(b.end_time)} ({b.total_hours} hrs) • Plate:{' '}
                          <span className="font-mono font-bold">{b.vehicle_number}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                      <div className="text-lg font-extrabold text-slate-900">
                        {formatCurrency(b.total_price)}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {['pending', 'approved', 'completed'].includes(b.status) && (
                          <button
                            type="button"
                            onClick={() => setPassBooking(b)}
                            className="btn-navy px-3 py-1.5 text-xs"
                          >
                            <QrCode className="h-3.5 w-3.5" />
                            Parking Pass
                          </button>
                        )}

                        {['pending', 'approved'].includes(b.status) &&
                          b.payment_status === 'unpaid' && (
                            <button
                              type="button"
                              onClick={() => handlePayBooking(b.id)}
                              className="btn-primary px-3 py-1.5 text-xs"
                            >
                              <CreditCard className="h-3.5 w-3.5" />
                              Pay Now
                            </button>
                          )}

                        {['pending', 'approved'].includes(b.status) && (
                          <button
                            type="button"
                            onClick={() => handleBookingStatus(b.id, 'cancelled')}
                            className="btn-secondary px-3 py-1.5 text-xs text-rose-600 hover:text-rose-700"
                          >
                            Cancel
                          </button>
                        )}

                        {b.status === 'completed' && !b.review_id && (
                          <button
                            type="button"
                            onClick={() => setReviewBooking(b)}
                            className="btn-primary px-3 py-1.5 text-xs"
                          >
                            <Star className="h-3.5 w-3.5" />
                            Leave Review
                          </button>
                        )}

                        {b.review_id && (
                          <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            Rated {b.review_rating}/5
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== HOST DASHBOARD ==================== */}
        {activeMode === 'host' && (
          <div className="mt-7 space-y-8">
            {/* Host KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="card-surface p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Total Earnings
                  <DollarSign className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {formatCurrency(hostStats.total_earnings)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatCurrency(hostStats.paid_earnings)} paid out
                </p>
              </div>

              <div className="card-surface p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Active Listings
                  <CarFront className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {myListings.filter((l) => l.is_active && !l.is_suspended).length}
                  <span className="text-sm font-medium text-slate-400"> / {myListings.length}</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">Visible in marketplace search</p>
              </div>

              <div className="card-surface p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Pending Requests
                  <Clock className="h-4 w-4 text-amber-500" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {hostStats.pending_count || 0}
                </p>
                <p className="mt-1 text-xs text-slate-500">Awaiting your approval</p>
              </div>

              <div className="card-surface p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Completed Stays
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {hostStats.completed_count || 0}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {hostStats.approved_count || 0} currently approved
                </p>
              </div>
            </div>

            {/* Incoming Booking Requests */}
            <section className="space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">Incoming Booking Requests</h2>

              {loading ? (
                <div className="h-36 animate-pulse rounded-2xl bg-slate-200" />
              ) : hostBookings.length === 0 ? (
                <div className="card-surface p-8 text-center text-sm text-slate-500">
                  No booking requests yet. Publish a listing below to start earning!
                </div>
              ) : (
                <div className="space-y-3">
                  {hostBookings.map((b) => (
                    <div
                      key={b.id}
                      className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                              STATUS_STYLES[b.status]
                            }`}
                          >
                            {b.status}
                          </span>
                          <span className="text-sm font-bold text-slate-900">{b.garage_title}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">
                          Renter: <span className="font-semibold">{b.renter_name}</span> (
                          {b.renter_phone || b.renter_email}) • Plate:{' '}
                          <span className="font-mono font-bold">{b.vehicle_number}</span>
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {formatDateTimeReadable(b.start_time)} →{' '}
                          {formatDateTimeReadable(b.end_time)} ({b.total_hours} hrs)
                        </p>
                        {b.notes && (
                          <p className="mt-1 text-xs italic text-slate-500">Note: &ldquo;{b.notes}&rdquo;</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="mr-2 text-base font-extrabold text-slate-900">
                          {formatCurrency(b.total_price)}
                        </span>

                        {b.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleBookingStatus(b.id, 'approved')}
                              className="btn-primary px-3 py-1.5 text-xs"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleBookingStatus(b.id, 'rejected')}
                              className="btn-secondary px-3 py-1.5 text-xs text-rose-600"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </>
                        )}

                        {b.status === 'approved' && (
                          <button
                            type="button"
                            onClick={() => handleBookingStatus(b.id, 'completed')}
                            className="btn-navy px-3 py-1.5 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* My Garage Listings */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">My Parking Listings</h2>
                <button
                  type="button"
                  id="add-listing-btn"
                  onClick={() => {
                    setEditingListing(null);
                    setListingModalOpen(true);
                  }}
                  className="btn-primary"
                >
                  <Plus className="h-4 w-4" />
                  Add Parking Spot
                </button>
              </div>

              {myListings.length === 0 ? (
                <div className="card-surface p-10 text-center">
                  <p className="text-base font-bold text-slate-800">
                    You haven&apos;t listed any parking spots yet
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Turn your unused garage or residential driveway into steady passive income.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingListing(null);
                      setListingModalOpen(true);
                    }}
                    className="btn-primary mt-4"
                  >
                    <Plus className="h-4 w-4" />
                    List Your First Spot
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {myListings.map((listing) => (
                    <div key={listing.id} className="card-surface flex flex-col overflow-hidden">
                      <div className="flex gap-4 p-4">
                        <img
                          src={listing.image_url || '/images/garage-covered.jpg'}
                          alt={listing.title}
                          className="h-24 w-32 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                listing.is_suspended
                                  ? 'bg-rose-100 text-rose-700'
                                  : listing.is_active
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {listing.is_suspended
                                ? 'Suspended by Admin'
                                : listing.is_active
                                  ? 'Active'
                                  : 'Inactive'}
                            </span>
                            <span className="text-xs font-medium text-slate-500">
                              {listing.vehicle_type}
                            </span>
                          </div>
                          <h3 className="mt-1 truncate text-base font-bold text-slate-900">
                            {listing.title}
                          </h3>
                          <p className="truncate text-xs text-slate-500">
                            {listing.address}, {listing.area}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-slate-700">
                            {formatCurrency(listing.hourly_rate)}/hr •{' '}
                            {formatCurrency(listing.daily_rate)}/day •{' '}
                            {formatTimeShort(listing.available_from)}–
                            {formatTimeShort(listing.available_to)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => handleToggleListingActive(listing)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-emerald-700"
                        >
                          <Power className="h-3.5 w-3.5" />
                          {listing.is_active ? 'Pause Listing' : 'Activate Listing'}
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingListing(listing);
                              setListingModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200/70"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteListing(listing.id)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Modals */}
      <ParkingPassModal booking={passBooking} onClose={() => setPassBooking(null)} />
      <ReviewModal
        booking={reviewBooking}
        onClose={() => setReviewBooking(null)}
        onSubmitted={() => {
          setFlash('Review published! Thank you for helping the community.');
          loadData();
        }}
      />
      {listingModalOpen && (
        <ListingFormModal
          listing={editingListing}
          onClose={() => {
            setListingModalOpen(false);
            setEditingListing(null);
          }}
          onSaved={() => {
            setFlash(editingListing ? 'Listing updated!' : 'New parking listing published!');
            loadData();
          }}
        />
      )}
    </div>
  );
}
