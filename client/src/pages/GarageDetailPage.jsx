import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Star,
  ShieldCheck,
  Clock,
  Car,
  Phone,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Navigation,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  formatCurrency,
  formatTimeShort,
  formatDateTimeReadable,
  getTomorrowDateStr,
  getTodayDateStr,
} from '../utils/format';

export default function GarageDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, switchMode } = useAuth();

  const [garage, setGarage] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking form state
  const [date, setDate] = useState(searchParams.get('date') || getTomorrowDateStr());
  const [startTime, setStartTime] = useState(searchParams.get('start_time') || '09:00');
  const [endTime, setEndTime] = useState(searchParams.get('end_time') || '13:00');
  const [vehicleNumber, setVehicleNumber] = useState(user?.vehicle_number || '');
  const [notes, setNotes] = useState('');

  // Live availability & pricing state
  const [quote, setQuote] = useState(null);
  const [checkingSlot, setCheckingSlot] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    if (user?.vehicle_number && !vehicleNumber) {
      setVehicleNumber(user.vehicle_number);
    }
  }, [user, vehicleNumber]);

  const loadGarage = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/garages/${id}`);
      setGarage(data.garage);
      setReviews(data.reviews || []);
      setBookedSlots(data.booked_slots || []);
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadGarage();
  }, [loadGarage]);

  // Live conflict check & price calculation whenever date/time changes
  useEffect(() => {
    if (!garage || !date || !startTime || !endTime) return;

    const timer = setTimeout(async () => {
      setCheckingSlot(true);
      setBookingError('');
      try {
        const { data } = await api.get('/bookings/check-availability', {
          params: {
            garage_id: garage.id,
            start_time: `${date} ${startTime}`,
            end_time: `${date} ${endTime}`,
          },
        });
        setQuote(data);
      } catch (err) {
        setQuote({ available: false, reason: err.friendlyMessage });
      } finally {
        setCheckingSlot(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [garage, date, startTime, endTime]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/garages/${id}` } } });
      return;
    }

    setSubmitting(true);
    setBookingError('');
    try {
      await api.post('/bookings', {
        garage_id: garage.id,
        start_time: `${date} ${startTime}`,
        end_time: `${date} ${endTime}`,
        vehicle_number: vehicleNumber,
        notes,
      });
      switchMode('renter');
      navigate('/dashboard', {
        state: { flash: 'Booking request submitted! Track status and your parking pass below.' },
      });
    } catch (err) {
      setBookingError(err.friendlyMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  if (error || !garage) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Listing unavailable</h1>
        <p className="mt-2 text-sm text-slate-500">{error || 'This parking space was not found.'}</p>
        <Link to="/" className="btn-navy mt-6">
          Back to Explore
        </Link>
      </div>
    );
  }

  const isOwnListing = user && user.id === garage.host_id;

  return (
    <div className="min-h-screen bg-slate-50 pb-16 pt-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all parking spaces
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Photo, Details, Reviews */}
          <div className="space-y-6 lg:col-span-7 xl:col-span-8">
            {/* Hero Image */}
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
              <div className="relative aspect-[16/9] w-full bg-slate-200">
                <img
                  src={garage.image_url || '/images/garage-covered.jpg'}
                  alt={garage.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900/85 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                    <Car className="h-4 w-4 text-emerald-400" />
                    Fits {garage.vehicle_type}
                  </span>
                  {garage.is_verified && (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm">
                      <ShieldCheck className="h-4 w-4" />
                      Admin Verified
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                      <MapPin className="h-4 w-4" />
                      {garage.area}
                    </p>
                    <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                      {garage.title}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">{garage.address}</p>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span>{garage.avg_rating || 'New'}</span>
                    <span className="text-xs font-medium text-slate-500">
                      ({garage.review_count} {garage.review_count === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                </div>

                {/* Key Info Row */}
                <div className="mt-5 grid grid-cols-2 gap-3 border-y border-slate-100 py-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Operating Hours
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-slate-800">
                      <Clock className="h-4 w-4 text-emerald-600" />
                      {formatTimeShort(garage.available_from)} – {formatTimeShort(garage.available_to)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      Vehicle Capacity
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-slate-800">
                      <Car className="h-4 w-4 text-emerald-600" />
                      {garage.vehicle_type}
                    </p>
                  </div>

                  {garage.latitude && garage.longitude && (
                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-[11px] font-semibold uppercase text-slate-400">
                        GPS Coordinates
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-700">
                        <Navigation className="h-3.5 w-3.5 text-emerald-600" />
                        {Number(garage.latitude).toFixed(4)}, {Number(garage.longitude).toFixed(4)}
                      </p>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="mt-5">
                  <h2 className="text-base font-bold text-slate-900">About this space</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {garage.description}
                  </p>
                </div>

                {/* Amenities */}
                <div className="mt-6">
                  <h2 className="text-base font-bold text-slate-900">Security &amp; Amenities</h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(garage.amenities || []).length === 0 ? (
                      <span className="text-sm text-slate-500">Standard private parking space</span>
                    ) : (
                      garage.amenities.map((a) => (
                        <span
                          key={a}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          {a}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Host Card */}
                <div className="mt-6 flex items-center justify-between rounded-2xl bg-slate-50 p-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Hosted by
                    </p>
                    <p className="mt-0.5 text-base font-bold text-slate-900">{garage.host_name}</p>
                    {garage.host_phone && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        <Phone className="h-3.5 w-3.5" />
                        {garage.host_phone}
                      </p>
                    )}
                  </div>
                  <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm">
                    Direct P2P Host
                  </span>
                </div>
              </div>
            </div>

            {/* Upcoming Reserved Windows Notice */}
            {bookedSlots.length > 0 && (
              <div className="card-surface p-5">
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Calendar className="h-4 w-4 text-emerald-600" />
                  Upcoming Reserved Time Slots
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  These windows are already reserved or pending host confirmation.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {bookedSlots.map((slot) => (
                    <span
                      key={slot.id}
                      className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900"
                    >
                      {formatDateTimeReadable(slot.start_time)} →{' '}
                      {formatDateTimeReadable(slot.end_time)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews Section */}
            <div className="card-surface p-6">
              <h2 className="text-lg font-extrabold text-slate-900">
                Renter Reviews ({reviews.length})
              </h2>
              {reviews.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  No reviews yet. Be the first to park here and share your feedback!
                </p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-slate-900">{rev.renter_name}</p>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${
                                s <= rev.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Sticky Booking Widget */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="card-surface sticky top-24 p-6">
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-3xl font-extrabold text-slate-900">
                    {formatCurrency(garage.hourly_rate)}
                  </span>
                  <span className="text-sm font-medium text-slate-500"> / hour</span>
                </div>
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                  {formatCurrency(garage.daily_rate)} / day max
                </span>
              </div>

              <form onSubmit={handleBook} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="book-date"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Parking Date
                  </label>
                  <input
                    id="book-date"
                    type="date"
                    min={getTodayDateStr()}
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="book-start"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                      Start Time
                    </label>
                    <input
                      id="book-start"
                      type="time"
                      required
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="book-end"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                      End Time
                    </label>
                    <input
                      id="book-end"
                      type="time"
                      required
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="book-plate"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Vehicle License Plate *
                  </label>
                  <input
                    id="book-plate"
                    type="text"
                    required
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                    placeholder="e.g. CA-9BZX318"
                    className="input-field font-mono uppercase"
                  />
                </div>

                <div>
                  <label
                    htmlFor="book-notes"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Arrival Note (optional)
                  </label>
                  <input
                    id="book-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Need EV charger access"
                    className="input-field"
                  />
                </div>

                {/* Live Availability & Cost Breakdown */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  {checkingSlot ? (
                    <p className="text-xs font-medium text-slate-500">
                      Checking real-time availability...
                    </p>
                  ) : quote ? (
                    <>
                      <div className="flex items-center gap-2 text-xs font-bold">
                        {quote.available ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            <span className="text-emerald-700">Slot available for instant request</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="h-4 w-4 text-rose-600" />
                            <span className="text-rose-700">{quote.reason}</span>
                          </>
                        )}
                      </div>

                      {quote.pricing && (
                        <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-3 text-sm">
                          <div className="flex justify-between text-slate-600">
                            <span>Duration</span>
                            <span className="font-semibold text-slate-900">
                              {quote.pricing.totalHours} hrs
                            </span>
                          </div>
                          <div className="flex justify-between text-slate-600">
                            <span>Rate Applied</span>
                            <span className="font-medium text-slate-800">
                              {quote.pricing.rateType === 'daily_cap'
                                ? 'Daily Cap Applied'
                                : quote.pricing.rateType === 'daily'
                                  ? 'Daily Rate'
                                  : `${formatCurrency(quote.pricing.hourlyRate)}/hr`}
                            </span>
                          </div>
                          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                            <span>Total Cost</span>
                            <span>{formatCurrency(quote.pricing.totalPrice)}</span>
                          </div>
                        </div>
                      )}
                    </>
                  ) : null}
                </div>

                {bookingError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    {bookingError}
                  </div>
                )}

                {isOwnListing ? (
                  <div className="rounded-xl bg-slate-100 p-3 text-center text-xs font-semibold text-slate-600">
                    This is your own listing. Manage it from your Host Dashboard.
                  </div>
                ) : (
                  <button
                    type="submit"
                    id="submit-booking-btn"
                    disabled={submitting || checkingSlot || (quote && !quote.available)}
                    className="btn-primary w-full py-3 text-base"
                  >
                    {submitting
                      ? 'Submitting Request...'
                      : user
                        ? 'Request Booking'
                        : 'Sign in to Book'}
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
