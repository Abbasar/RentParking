export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return `$${num.toFixed(2)}`;
}

export function formatTimeShort(timeStr) {
  if (!timeStr) return '';
  const [hStr, mStr] = String(timeStr).split(':');
  const h = Number(hStr);
  const m = mStr || '00';
  if (h === 0 && Number(m) === 0) return '12:00 AM';
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${m} ${suffix}`;
}

export function formatDateTimeReadable(dtStr) {
  if (!dtStr) return '';
  const safeStr = String(dtStr).replace(' ', 'T');
  const d = new Date(safeStr);
  if (Number.isNaN(d.getTime())) return dtStr;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getTomorrowDateStr() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function getTodayDateStr() {
  return new Date().toISOString().slice(0, 10);
}

export const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  completed: 'bg-slate-100 text-slate-700 border-slate-200',
  rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
};

export const AMENITY_OPTIONS = [
  'CCTV',
  'Security Guard',
  'Covered/Indoor',
  'EV Charging',
];

export const VEHICLE_TYPES = ['Bike', 'Sedan', 'SUV', 'Microbus'];
