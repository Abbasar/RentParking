import { X, QrCode, MapPin, Car, Clock, Phone, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { formatCurrency, formatDateTimeReadable, STATUS_STYLES } from '../utils/format';

export default function ParkingPassModal({ booking, onClose }) {
  if (!booking) return null;

  const passCode = `PS-${String(booking.id).padStart(5, '0')}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parking-pass-title"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Top Navy Header */}
        <div className="bg-slate-900 px-6 pb-6 pt-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-widest">
                Digital Parking Pass
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
              aria-label="Close parking pass"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <h2 id="parking-pass-title" className="mt-3 text-xl font-extrabold tracking-tight">
            {booking.garage_title}
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-300">
            <MapPin className="h-4 w-4 shrink-0 text-emerald-400" />
            {booking.garage_address}, {booking.garage_area}
          </p>
        </div>

        {/* Ticket Perforation Divider */}
        <div className="relative flex items-center justify-between bg-slate-50 px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Booking ID
            </p>
            <p className="font-mono text-lg font-extrabold text-slate-900">{passCode}</p>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${
                STATUS_STYLES[booking.status] || STATUS_STYLES.pending
              }`}
            >
              {booking.status}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {booking.payment_status === 'paid' ? 'Paid' : 'Payment Due'} •{' '}
              {formatCurrency(booking.total_price)}
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-4 px-6 py-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-400">
                <Car className="h-3.5 w-3.5 text-emerald-600" />
                Vehicle Plate
              </p>
              <p className="mt-1 font-mono text-base font-bold text-slate-900">
                {booking.vehicle_number || 'Not specified'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <p className="flex items-center gap-1 text-[11px] font-semibold uppercase text-slate-400">
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                Host Contact
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">{booking.host_name}</p>
              <p className="text-xs text-slate-500">{booking.host_phone || 'Via ParkShare'}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Clock className="h-3.5 w-3.5 text-emerald-600" />
              Reserved Time Window ({booking.total_hours} hrs)
            </p>
            <div className="mt-2 space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Check-in:</span>
                <span className="font-semibold text-slate-900">
                  {formatDateTimeReadable(booking.start_time)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Check-out:</span>
                <span className="font-semibold text-slate-900">
                  {formatDateTimeReadable(booking.end_time)}
                </span>
              </div>
            </div>
          </div>

          {/* Visual Verification Stamp */}
          <div className="flex items-center justify-between rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3">
            <div>
              <p className="text-xs font-bold text-slate-800">Present at Gate / Host</p>
              <p className="text-[11px] text-slate-500">
                Show this pass or reference code {passCode} upon arrival.
              </p>
            </div>
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
              <QrCode className="h-9 w-9" />
            </div>
          </div>

          <button type="button" onClick={onClose} className="btn-navy w-full">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
