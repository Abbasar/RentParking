import { Search, MapPin, Car, Calendar, Clock, RotateCcw } from 'lucide-react';
import { VEHICLE_TYPES, getTodayDateStr } from '../utils/format';

export default function SearchBar({ filters, onChange, onSearch, onReset, loading }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  const hasFilters =
    filters.area ||
    filters.vehicle_type ||
    filters.date ||
    filters.start_time ||
    filters.end_time;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-lg shadow-slate-950/10 sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
        {/* Area / Location */}
        <div className="lg:col-span-3">
          <label
            htmlFor="search-area"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            Area or Address
          </label>
          <input
            id="search-area"
            type="text"
            value={filters.area}
            onChange={(e) => onChange({ ...filters, area: e.target.value })}
            placeholder="e.g. SoMa, Mission, Sunset..."
            className="input-field"
          />
        </div>

        {/* Vehicle Type */}
        <div className="lg:col-span-2">
          <label
            htmlFor="search-vehicle"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            <Car className="h-3.5 w-3.5 text-emerald-600" />
            Vehicle
          </label>
          <select
            id="search-vehicle"
            value={filters.vehicle_type}
            onChange={(e) => onChange({ ...filters, vehicle_type: e.target.value })}
            className="input-field"
          >
            <option value="">All Vehicles</option>
            {VEHICLE_TYPES.map((vt) => (
              <option key={vt} value={vt}>
                {vt}
              </option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div className="lg:col-span-2">
          <label
            htmlFor="search-date"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            <Calendar className="h-3.5 w-3.5 text-emerald-600" />
            Date
          </label>
          <input
            id="search-date"
            type="date"
            min={getTodayDateStr()}
            value={filters.date}
            onChange={(e) => onChange({ ...filters, date: e.target.value })}
            className="input-field"
          />
        </div>

        {/* Start Time */}
        <div className="lg:col-span-2">
          <label
            htmlFor="search-start"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            <Clock className="h-3.5 w-3.5 text-emerald-600" />
            Start Time
          </label>
          <input
            id="search-start"
            type="time"
            value={filters.start_time}
            onChange={(e) => onChange({ ...filters, start_time: e.target.value })}
            className="input-field"
          />
        </div>

        {/* End Time */}
        <div className="lg:col-span-2">
          <label
            htmlFor="search-end"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            <Clock className="h-3.5 w-3.5 text-emerald-600" />
            End Time
          </label>
          <input
            id="search-end"
            type="time"
            value={filters.end_time}
            onChange={(e) => onChange({ ...filters, end_time: e.target.value })}
            className="input-field"
          />
        </div>

        {/* Submit */}
        <div className="flex items-end gap-2 lg:col-span-1">
          <button
            type="submit"
            id="search-submit-btn"
            disabled={loading}
            className="btn-primary h-[42px] w-full px-3"
            title="Search available spots"
          >
            <Search className="h-4 w-4" />
            <span className="lg:hidden">Find Parking</span>
          </button>
        </div>
      </div>

      {hasFilters && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
          <span>
            {filters.date && filters.start_time && filters.end_time
              ? `Showing conflict-free spots available on ${filters.date} (${filters.start_time} – ${filters.end_time})`
              : 'Tip: Select Date, Start Time, and End Time to automatically filter out booked slots.'}
          </span>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset filters
          </button>
        </div>
      )}
    </form>
  );
}
