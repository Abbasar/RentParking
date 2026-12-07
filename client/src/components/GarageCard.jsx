import { Link } from 'react-router-dom';
import {
  MapPin,
  Star,
  ShieldCheck,
  Clock,
  Zap,
  Video,
  Home,
  Car,
} from 'lucide-react';
import { formatCurrency, formatTimeShort } from '../utils/format';

const AMENITY_ICON = {
  CCTV: Video,
  'Security Guard': ShieldCheck,
  'Covered/Indoor': Home,
  'EV Charging': Zap,
};

export default function GarageCard({ garage, searchParams }) {
  const qs = new URLSearchParams();
  if (searchParams?.date) qs.set('date', searchParams.date);
  if (searchParams?.start_time) qs.set('start_time', searchParams.start_time);
  if (searchParams?.end_time) qs.set('end_time', searchParams.end_time);
  const detailUrl = `/garages/${garage.id}${qs.toString() ? `?${qs.toString()}` : ''}`;

  return (
    <Link
      to={detailUrl}
      className="group card-surface flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card-hover"
    >
      {/* Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200">
        <img
          src={garage.image_url || '/images/garage-covered.jpg'}
          alt={garage.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900/85 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <Car className="h-3.5 w-3.5 text-emerald-400" />
            {garage.vehicle_type}
          </span>

          {garage.is_verified && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/95 px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <MapPin className="h-3.5 w-3.5" />
              {garage.area}
            </p>
            <h3 className="mt-1 line-clamp-1 text-base font-bold text-slate-900 group-hover:text-emerald-700">
              {garage.title}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-800">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {garage.avg_rating ? garage.avg_rating : 'New'}
            {garage.review_count > 0 && (
              <span className="font-normal text-slate-400">({garage.review_count})</span>
            )}
          </div>
        </div>

        <p className="mt-1 line-clamp-1 text-xs text-slate-500">{garage.address}</p>

        {/* Amenities */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(garage.amenities || []).slice(0, 3).map((amenity) => {
            const Icon = AMENITY_ICON[amenity] || ShieldCheck;
            return (
              <span
                key={amenity}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
              >
                <Icon className="h-3 w-3 text-slate-500" />
                {amenity}
              </span>
            );
          })}
          {(garage.amenities || []).length > 3 && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
              +{garage.amenities.length - 3}
            </span>
          )}
        </div>

        {/* Footer: Schedule + Rate */}
        <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-3.5">
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>
              {formatTimeShort(garage.available_from)} – {formatTimeShort(garage.available_to)}
            </span>
          </div>

          <div className="text-right">
            <div className="text-lg font-extrabold text-slate-900">
              {formatCurrency(garage.hourly_rate)}
              <span className="text-xs font-medium text-slate-500">/hr</span>
            </div>
            <div className="text-[11px] font-medium text-slate-400">
              {formatCurrency(garage.daily_rate)}/day max
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
