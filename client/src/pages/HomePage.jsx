import { useState, useEffect, useCallback } from 'react';
import { SlidersHorizontal, ShieldCheck, Clock, Sparkles } from 'lucide-react';
import api from '../api/client';
import SearchBar from '../components/SearchBar';
import GarageCard from '../components/GarageCard';
import { AMENITY_OPTIONS } from '../utils/format';

const INITIAL_FILTERS = {
  area: '',
  vehicle_type: '',
  date: '',
  start_time: '',
  end_time: '',
  amenities: [],
  sort: 'recommended',
};

export default function HomePage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [garages, setGarages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchGarages = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (activeFilters.area.trim()) params.area = activeFilters.area.trim();
      if (activeFilters.vehicle_type) params.vehicle_type = activeFilters.vehicle_type;
      if (activeFilters.date && activeFilters.start_time && activeFilters.end_time) {
        params.date = activeFilters.date;
        params.start_time = activeFilters.start_time;
        params.end_time = activeFilters.end_time;
      }
      if (activeFilters.amenities.length > 0) {
        params.amenities = activeFilters.amenities.join(',');
      }
      if (activeFilters.sort) params.sort = activeFilters.sort;

      const { data } = await api.get('/garages', { params });
      setGarages(data.garages || []);
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGarages(INITIAL_FILTERS);
  }, [fetchGarages]);

  const handleToggleAmenity = (amenity) => {
    const nextAmenities = filters.amenities.includes(amenity)
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];
    const nextFilters = { ...filters, amenities: nextAmenities };
    setFilters(nextFilters);
    fetchGarages(nextFilters);
  };

  const handleSortChange = (sort) => {
    const nextFilters = { ...filters, sort };
    setFilters(nextFilters);
    fetchGarages(nextFilters);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    fetchGarages(INITIAL_FILTERS);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero & Search Section */}
      <section className="bg-slate-900 pb-20 pt-12 text-white sm:pb-24 sm:pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
              Reserve private residential garages by the hour or day.
            </h1>
            <p className="mt-4 text-base text-slate-300 sm:text-lg">
              Skip circling the block and overpriced commercial lots. Book verified neighborhood
              driveways, EV-ready garages, and secure covered bays directly from local hosts.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-300 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Verified hosts &amp; digital parking passes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-emerald-400" />
              Real-time conflict-free slot engine
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              Automatic daily-cap pricing
            </span>
          </div>
        </div>
      </section>

      {/* Overlapping Search Bar */}
      <section className="mx-auto -mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        <SearchBar
          filters={filters}
          onChange={setFilters}
          onSearch={() => fetchGarages(filters)}
          onReset={handleReset}
          loading={loading}
        />
      </section>

      {/* Filter Bar & Listings Grid */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {loading ? 'Searching spaces...' : `${garages.length} Available Parking Spaces`}
            </h2>
            <p className="text-sm text-slate-500">
              Instant cost breakdown and guaranteed space reservation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Amenities:
            </span>
            {AMENITY_OPTIONS.map((amenity) => {
              const active = filters.amenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => handleToggleAmenity(amenity)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {amenity}
                </button>
              );
            })}

            <select
              aria-label="Sort listings"
              value={filters.sort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="ml-auto rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Highest Rated</option>
              <option value="newest">Newest Listed</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : garages.length === 0 ? (
          <div className="card-surface flex flex-col items-center justify-center px-6 py-16 text-center">
            <h3 className="text-lg font-bold text-slate-900">No parking spaces match your filters</h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-500">
              Try broadening your neighborhood search, removing an amenity filter, or picking a
              different time window.
            </p>
            <button type="button" onClick={handleReset} className="btn-navy mt-5">
              Show All Available Spaces
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {garages.map((garage) => (
              <GarageCard key={garage.id} garage={garage} searchParams={filters} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
