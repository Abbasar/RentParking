import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import api from '../api/client';
import { AMENITY_OPTIONS, VEHICLE_TYPES } from '../utils/format';

const PRESET_IMAGES = [
  { label: 'Indoor EV Garage', url: '/images/garage-covered.jpg' },
  { label: 'Paved Driveway', url: '/images/garage-driveway.jpg' },
  { label: 'Underground Bay', url: '/images/garage-underground.jpg' },
  { label: 'Gated Courtyard', url: '/images/garage-courtyard.jpg' },
  { label: 'Motorcycle Bay', url: '/images/garage-bike.jpg' },
  { label: 'Microbus Canopy', url: '/images/garage-microbus.jpg' },
];

export default function ListingFormModal({ listing, onClose, onSaved }) {
  const isEditing = Boolean(listing);

  const [form, setForm] = useState({
    title: '',
    description: '',
    address: '',
    area: '',
    latitude: '',
    longitude: '',
    vehicle_type: 'Sedan',
    hourly_rate: '6.00',
    daily_rate: '35.00',
    amenities: ['CCTV', 'Covered/Indoor'],
    image_url: '/images/garage-covered.jpg',
    available_from: '08:00',
    available_to: '20:00',
    is_active: true,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (listing) {
      setForm({
        title: listing.title || '',
        description: listing.description || '',
        address: listing.address || '',
        area: listing.area || '',
        latitude: listing.latitude ?? '',
        longitude: listing.longitude ?? '',
        vehicle_type: listing.vehicle_type || 'Sedan',
        hourly_rate: String(listing.hourly_rate ?? ''),
        daily_rate: String(listing.daily_rate ?? ''),
        amenities: Array.isArray(listing.amenities) ? listing.amenities : [],
        image_url: listing.image_url || '/images/garage-covered.jpg',
        available_from: String(listing.available_from || '08:00:00').slice(0, 5),
        available_to: String(listing.available_to || '20:00:00').slice(0, 5),
        is_active: Boolean(listing.is_active),
      });
    }
  }, [listing]);

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      hourly_rate: Number(form.hourly_rate),
      daily_rate: Number(form.daily_rate),
      latitude: form.latitude === '' ? null : Number(form.latitude),
      longitude: form.longitude === '' ? null : Number(form.longitude),
      image_urls: [form.image_url],
    };

    try {
      if (isEditing) {
        await api.put(`/garages/${listing.id}`, payload);
      } else {
        await api.post('/garages', payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {isEditing ? 'Edit Parking Listing' : 'List a Parking Space'}
            </h2>
            <p className="text-xs text-slate-500">
              Provide accurate access, vehicle size, and pricing details for renters.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[78vh] space-y-4 overflow-y-auto px-6 py-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Listing Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Secure Covered Garage with EV Charger"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe clearance height, gate/keypad access, lighting, and nearby landmarks..."
              className="input-field resize-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Full Street Address *
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="418 Valencia St, Unit B"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Area / Neighborhood *
              </label>
              <input
                type="text"
                required
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                placeholder="Mission District"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Vehicle Type *
              </label>
              <select
                value={form.vehicle_type}
                onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })}
                className="input-field"
              >
                {VEHICLE_TYPES.map((vt) => (
                  <option key={vt} value={vt}>
                    {vt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Hourly Rate ($) *
              </label>
              <input
                type="number"
                step="0.50"
                min="0.50"
                required
                value={form.hourly_rate}
                onChange={(e) => setForm({ ...form, hourly_rate: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Daily Rate ($) *
              </label>
              <input
                type="number"
                step="1"
                min="1"
                required
                value={form.daily_rate}
                onChange={(e) => setForm({ ...form, daily_rate: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="flex flex-col justify-end">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                Active
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Available From
              </label>
              <input
                type="time"
                value={form.available_from}
                onChange={(e) => setForm({ ...form, available_from: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Available To
              </label>
              <input
                type="time"
                value={form.available_to}
                onChange={(e) => setForm({ ...form, available_to: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Latitude (opt)
              </label>
              <input
                type="number"
                step="0.0001"
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                placeholder="37.7749"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Longitude (opt)
              </label>
              <input
                type="number"
                step="0.0001"
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                placeholder="-122.4194"
                className="input-field"
              />
            </div>
          </div>

          {/* Amenities */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Amenities
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {AMENITY_OPTIONS.map((amenity) => {
                const selected = form.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                    {amenity}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Image URL + quick presets */}
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Photo URL
            </label>
            <input
              type="text"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="https://... or choose a sample below"
              className="input-field"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PRESET_IMAGES.map((img) => (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setForm({ ...form, image_url: img.url })}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    form.image_url === img.url
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
