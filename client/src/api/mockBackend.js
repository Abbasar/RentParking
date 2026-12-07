/**
 * Interactive Demo Mode fallback adapter.
 * Automatically activates ONLY when the frontend is deployed statically (e.g. Vercel)
 * without a connected Express + MySQL backend (VITE_API_URL not configured and /api unavailable).
 * Mirrors all ParkShare backend endpoints with localStorage persistence.
 */

const STORAGE_KEY = 'parkshare_demo_db_v1';

function offsetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function createInitialDb() {
  return {
    nextIds: { users: 6, garages: 9, bookings: 7, reviews: 4 },
    users: [
      {
        id: 1,
        name: 'Sarah Mitchell',
        email: 'host@parkshare.io',
        password: 'Password123!',
        phone: '+1-415-555-0142',
        role: 'host',
        vehicle_number: 'CA-7KLP902',
        payout_info: 'Chase Bank •••• 4821 (ACH)',
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        name: 'David Chen',
        email: 'david.host@parkshare.io',
        password: 'Password123!',
        phone: '+1-415-555-0188',
        role: 'host',
        vehicle_number: 'CA-8MTR441',
        payout_info: 'Bank of America •••• 9104 (ACH)',
        created_at: new Date().toISOString(),
      },
      {
        id: 3,
        name: 'Alex Rivera',
        email: 'renter@parkshare.io',
        password: 'Password123!',
        phone: '+1-415-555-0195',
        role: 'renter',
        vehicle_number: 'CA-9BZX318',
        payout_info: null,
        created_at: new Date().toISOString(),
      },
      {
        id: 4,
        name: 'Priya Patel',
        email: 'priya@parkshare.io',
        password: 'Password123!',
        phone: '+1-415-555-0123',
        role: 'renter',
        vehicle_number: 'CA-6EVW772',
        payout_info: 'Stripe Express •••• 3319',
        created_at: new Date().toISOString(),
      },
      {
        id: 5,
        name: 'Jordan Brooks',
        email: 'admin@parkshare.io',
        password: 'Password123!',
        phone: '+1-415-555-0100',
        role: 'admin',
        vehicle_number: 'CA-1ADM001',
        payout_info: null,
        created_at: new Date().toISOString(),
      },
    ],
    garages: [
      {
        id: 1,
        host_id: 1,
        title: 'Bright EV-Ready Private Two-Car Garage',
        description:
          'Spotless, climate-sheltered residential garage with epoxy flooring, 24/7 HD CCTV monitoring, and a dedicated Level 2 Tesla/J1772 EV wall charger. Keypad entry code is provided immediately upon booking approval.',
        address: '418 Valencia St, Unit B',
        area: 'Mission District',
        latitude: 37.7662,
        longitude: -122.4219,
        vehicle_type: 'Sedan',
        hourly_rate: 6.5,
        daily_rate: 38.0,
        amenities: ['CCTV', 'Covered/Indoor', 'EV Charging'],
        image_url: '/images/garage-covered.jpg',
        image_urls: ['/images/garage-covered.jpg', '/images/garage-driveway.jpg'],
        available_from: '06:00:00',
        available_to: '23:00:00',
        is_active: true,
        is_verified: true,
        is_suspended: false,
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        host_id: 1,
        title: 'Gated Brick Courtyard Carport for SUVs',
        description:
          'Quiet, enclosed residential courtyard behind a motorized iron gate with shaded timber carport overhead. Wide turning radius makes parking full-size SUVs effortless.',
        address: '1204 Steiner St',
        area: 'Pacific Heights',
        latitude: 37.7815,
        longitude: -122.4342,
        vehicle_type: 'SUV',
        hourly_rate: 8.0,
        daily_rate: 46.0,
        amenities: ['CCTV', 'Covered/Indoor', 'Security Guard'],
        image_url: '/images/garage-courtyard.jpg',
        image_urls: ['/images/garage-courtyard.jpg'],
        available_from: '07:00:00',
        available_to: '22:00:00',
        is_active: true,
        is_verified: true,
        is_suspended: false,
        created_at: new Date().toISOString(),
      },
      {
        id: 3,
        host_id: 2,
        title: 'Underground Luxury Condo Bay #P44',
        description:
          'Clean, brightly lit underground residential garage bay inside a modern doorman building. Key-fob access arranged via concierge desk with 24/7 security patrol.',
        address: '850 Harrison St, Level B1',
        area: 'SoMa',
        latitude: 37.7798,
        longitude: -122.3991,
        vehicle_type: 'Sedan',
        hourly_rate: 7.5,
        daily_rate: 42.0,
        amenities: ['CCTV', 'Security Guard', 'Covered/Indoor'],
        image_url: '/images/garage-underground.jpg',
        image_urls: ['/images/garage-underground.jpg'],
        available_from: '00:00:00',
        available_to: '23:59:00',
        is_active: true,
        is_verified: true,
        is_suspended: false,
        created_at: new Date().toISOString(),
      },
      {
        id: 4,
        host_id: 2,
        title: 'Quiet Townhome Paved Driveway Spot',
        description:
          'Easy pull-in private asphalt driveway right next to a modern townhome on a peaceful tree-lined street. Great for daytime office commuters.',
        address: '2340 Irving St',
        area: 'Sunset District',
        latitude: 37.7634,
        longitude: -122.4827,
        vehicle_type: 'Sedan',
        hourly_rate: 4.5,
        daily_rate: 26.0,
        amenities: ['CCTV'],
        image_url: '/images/garage-driveway.jpg',
        image_urls: ['/images/garage-driveway.jpg'],
        available_from: '07:00:00',
        available_to: '21:00:00',
        is_active: true,
        is_verified: true,
        is_suspended: false,
        created_at: new Date().toISOString(),
      },
      {
        id: 5,
        host_id: 1,
        title: 'Locked Steel-Gate Motorcycle & Scooter Bay',
        description:
          'Dedicated indoor resident motorcycle enclosure with steel mesh security gate, keypad lock, and 24/7 CCTV coverage.',
        address: '512 Divisadero St, Bay 14',
        area: 'NoPa',
        latitude: 37.7745,
        longitude: -122.4376,
        vehicle_type: 'Bike',
        hourly_rate: 3.0,
        daily_rate: 16.0,
        amenities: ['CCTV', 'Covered/Indoor', 'Security Guard'],
        image_url: '/images/garage-bike.jpg',
        image_urls: ['/images/garage-bike.jpg'],
        available_from: '06:00:00',
        available_to: '23:00:00',
        is_active: true,
        is_verified: true,
        is_suspended: false,
        created_at: new Date().toISOString(),
      },
      {
        id: 6,
        host_id: 2,
        title: 'High-Clearance Covered Van & Microbus Lot',
        description:
          'Spacious private residential-adjacent lot with a 4.6m clearance steel canopy and staffed security booth at the barrier arm.',
        address: '1790 Cesar Chavez St',
        area: 'Dogpatch',
        latitude: 37.7501,
        longitude: -122.3882,
        vehicle_type: 'Microbus',
        hourly_rate: 11.0,
        daily_rate: 65.0,
        amenities: ['CCTV', 'Security Guard', 'Covered/Indoor'],
        image_url: '/images/garage-microbus.jpg',
        image_urls: ['/images/garage-microbus.jpg'],
        available_from: '06:00:00',
        available_to: '22:00:00',
        is_active: true,
        is_verified: true,
        is_suspended: false,
        created_at: new Date().toISOString(),
      },
      {
        id: 7,
        host_id: 4,
        title: 'EV-Equipped Modern Townhouse Garage',
        description:
          'Newly renovated single-car private garage with Level 2 EV charging and smart app gate access. Ideal for SUVs visiting the Marina.',
        address: '3115 Chestnut St',
        area: 'Marina District',
        latitude: 37.8006,
        longitude: -122.4388,
        vehicle_type: 'SUV',
        hourly_rate: 9.0,
        daily_rate: 52.0,
        amenities: ['Covered/Indoor', 'EV Charging', 'CCTV'],
        image_url: '/images/garage-covered.jpg',
        image_urls: ['/images/garage-covered.jpg'],
        available_from: '08:00:00',
        available_to: '20:00:00',
        is_active: true,
        is_verified: false,
        is_suspended: false,
        created_at: new Date().toISOString(),
      },
      {
        id: 8,
        host_id: 2,
        title: 'Shaded Residential Driveway near Park',
        description:
          'Convenient paved parking space steps from Golden Gate Park. Well-lit at dusk with motion-activated security cameras.',
        address: '742 9th Ave',
        area: 'Inner Sunset',
        latitude: 37.774,
        longitude: -122.4664,
        vehicle_type: 'SUV',
        hourly_rate: 5.5,
        daily_rate: 32.0,
        amenities: ['CCTV'],
        image_url: '/images/garage-driveway.jpg',
        image_urls: ['/images/garage-driveway.jpg'],
        available_from: '08:00:00',
        available_to: '20:00:00',
        is_active: true,
        is_verified: true,
        is_suspended: false,
        created_at: new Date().toISOString(),
      },
    ],
    bookings: [
      {
        id: 1,
        garage_id: 1,
        renter_id: 3,
        start_time: `${offsetDate(-4)} 09:00:00`,
        end_time: `${offsetDate(-4)} 14:00:00`,
        total_hours: 5,
        total_price: 32.5,
        status: 'completed',
        payment_status: 'paid',
        vehicle_number: 'CA-9BZX318',
        notes: 'Need EV top-up during workday.',
      },
      {
        id: 2,
        garage_id: 2,
        renter_id: 3,
        start_time: `${offsetDate(-2)} 10:00:00`,
        end_time: `${offsetDate(-2)} 18:00:00`,
        total_hours: 8,
        total_price: 46.0,
        status: 'completed',
        payment_status: 'paid',
        vehicle_number: 'CA-9BZX318',
        notes: 'Visiting nearby clinic.',
      },
      {
        id: 3,
        garage_id: 3,
        renter_id: 4,
        start_time: `${offsetDate(-1)} 08:30:00`,
        end_time: `${offsetDate(-1)} 17:30:00`,
        total_hours: 9,
        total_price: 42.0,
        status: 'completed',
        payment_status: 'paid',
        vehicle_number: 'CA-6EVW772',
        notes: 'Full workday downtown.',
      },
      {
        id: 4,
        garage_id: 1,
        renter_id: 3,
        start_time: `${offsetDate(1)} 09:00:00`,
        end_time: `${offsetDate(1)} 13:00:00`,
        total_hours: 4,
        total_price: 26.0,
        status: 'approved',
        payment_status: 'paid',
        vehicle_number: 'CA-9BZX318',
        notes: 'Client meeting on Valencia St.',
      },
      {
        id: 5,
        garage_id: 2,
        renter_id: 4,
        start_time: `${offsetDate(2)} 11:00:00`,
        end_time: `${offsetDate(2)} 16:00:00`,
        total_hours: 5,
        total_price: 40.0,
        status: 'pending',
        payment_status: 'unpaid',
        vehicle_number: 'CA-6EVW772',
        notes: 'Arriving promptly at 11 AM.',
      },
      {
        id: 6,
        garage_id: 5,
        renter_id: 3,
        start_time: `${offsetDate(3)} 08:00:00`,
        end_time: `${offsetDate(3)} 18:00:00`,
        total_hours: 10,
        total_price: 16.0,
        status: 'pending',
        payment_status: 'unpaid',
        vehicle_number: 'CA-MC4421',
        notes: 'Commuter motorcycle.',
      },
    ],
    reviews: [
      {
        id: 1,
        booking_id: 1,
        garage_id: 1,
        renter_id: 3,
        rating: 5,
        comment:
          'Spotless garage! The Level 2 EV charger worked immediately and keypad access was effortless.',
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        booking_id: 2,
        garage_id: 2,
        renter_id: 3,
        rating: 5,
        comment:
          'Super secure courtyard with plenty of room for a mid-size SUV. Sarah was responsive and clear.',
        created_at: new Date().toISOString(),
      },
      {
        id: 3,
        booking_id: 3,
        garage_id: 3,
        renter_id: 4,
        rating: 4,
        comment: 'Very clean underground bay and friendly building security. Great value for SoMa.',
        created_at: new Date().toISOString(),
      },
    ],
  };
}

function getDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  const fresh = createInitialDb();
  saveDb(fresh);
  return fresh;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore storage errors
  }
}

function sanitizeUser(u) {
  if (!u) return null;
  const { password: _p, ...rest } = u;
  return rest;
}

function getCurrentUser(db) {
  const token = localStorage.getItem('parkshare_token') || '';
  if (!token.startsWith('demo-user-')) return null;
  const id = Number(token.replace('demo-user-', ''));
  return db.users.find((u) => u.id === id) || null;
}

function toMinutes(t) {
  const [h, m] = String(t || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function normalizeDateTime(str) {
  const clean = String(str || '').trim().replace('T', ' ');
  return clean.length === 16 ? `${clean}:00` : clean;
}

function calcPrice(startStr, endStr, hourlyRate, dailyRate) {
  const start = new Date(normalizeDateTime(startStr).replace(' ', 'T'));
  const end = new Date(normalizeDateTime(endStr).replace(' ', 'T'));
  const diffHours = (end - start) / 3600000;
  if (Number.isNaN(diffHours) || diffHours <= 0) {
    return { error: 'End time must be after start time.' };
  }
  if (diffHours < 0.5) {
    return { error: 'Minimum booking duration is 30 minutes.' };
  }
  const totalHours = Math.round(diffHours * 100) / 100;
  const fullDays = Math.floor(totalHours / 24);
  const remainingHours = Math.round((totalHours - fullDays * 24) * 100) / 100;
  const remainingCost = remainingHours * hourlyRate;
  const capped = remainingHours > 0 && remainingCost >= dailyRate;
  const totalPrice =
    Math.round((fullDays * dailyRate + (remainingHours > 0 ? Math.min(remainingCost, dailyRate) : 0)) * 100) /
    100;
  return {
    totalHours,
    totalPrice,
    rateType: fullDays > 0 ? 'daily' : capped ? 'daily_cap' : 'hourly',
    hourlyRate,
    dailyRate,
  };
}

function enrichGarage(db, g) {
  const host = db.users.find((u) => u.id === g.host_id);
  const revs = db.reviews.filter((r) => r.garage_id === g.id);
  const avg = revs.length
    ? Number((revs.reduce((s, r) => s + r.rating, 0) / revs.length).toFixed(1))
    : null;
  return {
    ...g,
    host_name: host?.name || 'Local Host',
    host_phone: host?.phone || null,
    host_email: host?.email || null,
    avg_rating: avg,
    review_count: revs.length,
    booking_count: db.bookings.filter((b) => b.garage_id === g.id).length,
  };
}

function makeError(status, message) {
  const err = new Error(message);
  err.response = { status, data: { error: message } };
  err.friendlyMessage = message;
  return err;
}

export async function handleMockRequest(config) {
  const db = getDb();
  const method = (config.method || 'get').toLowerCase();
  const rawUrl = config.url || '';
  const [pathPart, queryPart] = rawUrl.split('?');
  const path = pathPart.replace(/^\/api/, '');
  const params = { ...(config.params || {}) };
  if (queryPart) {
    new URLSearchParams(queryPart).forEach((v, k) => {
      params[k] = v;
    });
  }
  const body =
    typeof config.data === 'string' ? JSON.parse(config.data || '{}') : config.data || {};
  const user = getCurrentUser(db);

  // --- AUTH ---
  if (method === 'post' && path === '/auth/login') {
    const found = db.users.find(
      (u) => u.email.toLowerCase() === String(body.email || '').trim().toLowerCase()
    );
    if (!found || (found.password && found.password !== body.password)) {
      throw makeError(401, 'Invalid email or password.');
    }
    return { data: { token: `demo-user-${found.id}`, user: sanitizeUser(found) } };
  }

  if (method === 'post' && path === '/auth/register') {
    const email = String(body.email || '').trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      throw makeError(409, 'An account with this email already exists.');
    }
    const created = {
      id: db.nextIds.users++,
      name: String(body.name || '').trim(),
      email,
      password: body.password,
      phone: body.phone || null,
      role: body.role === 'host' ? 'host' : 'renter',
      vehicle_number: body.vehicle_number ? String(body.vehicle_number).toUpperCase() : null,
      payout_info: null,
      created_at: new Date().toISOString(),
    };
    db.users.push(created);
    saveDb(db);
    return { data: { token: `demo-user-${created.id}`, user: sanitizeUser(created) } };
  }

  if (method === 'get' && path === '/auth/me') {
    if (!user) throw makeError(401, 'Authentication required.');
    return { data: { user: sanitizeUser(user) } };
  }

  if (method === 'put' && path === '/auth/profile') {
    if (!user) throw makeError(401, 'Authentication required.');
    user.name = body.name ?? user.name;
    user.phone = body.phone ?? user.phone;
    user.vehicle_number = body.vehicle_number
      ? String(body.vehicle_number).toUpperCase()
      : user.vehicle_number;
    user.payout_info = body.payout_info ?? user.payout_info;
    saveDb(db);
    return { data: { user: sanitizeUser(user) } };
  }

  // --- GARAGES ---
  if (method === 'get' && path === '/garages') {
    let list = db.garages.filter((g) => g.is_active && !g.is_suspended);
    if (params.area) {
      const q = String(params.area).toLowerCase();
      list = list.filter(
        (g) =>
          g.area.toLowerCase().includes(q) ||
          g.address.toLowerCase().includes(q) ||
          g.title.toLowerCase().includes(q)
      );
    }
    if (params.vehicle_type) {
      list = list.filter((g) => g.vehicle_type === params.vehicle_type);
    }
    if (params.amenities) {
      const reqAm = String(params.amenities).split(',').filter(Boolean);
      list = list.filter((g) => reqAm.every((a) => g.amenities.includes(a)));
    }
    if (params.date && params.start_time && params.end_time) {
      const sStr = normalizeDateTime(`${params.date} ${params.start_time}`);
      const eStr = normalizeDateTime(`${params.date} ${params.end_time}`);
      const sMin = toMinutes(params.start_time);
      const eMin = toMinutes(params.end_time);
      list = list.filter((g) => {
        const open = toMinutes(g.available_from);
        const close = toMinutes(g.available_to);
        const inHours = (open === 0 && close >= 1439) || (sMin >= open && eMin <= close);
        if (!inHours) return false;
        const hasConflict = db.bookings.some(
          (b) =>
            b.garage_id === g.id &&
            ['pending', 'approved'].includes(b.status) &&
            b.start_time < eStr &&
            b.end_time > sStr
        );
        return !hasConflict;
      });
    }
    let enriched = list.map((g) => enrichGarage(db, g));
    if (params.sort === 'price_asc') enriched.sort((a, b) => a.hourly_rate - b.hourly_rate);
    else if (params.sort === 'price_desc') enriched.sort((a, b) => b.hourly_rate - a.hourly_rate);
    else if (params.sort === 'rating_desc')
      enriched.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0));
    return { data: { count: enriched.length, garages: enriched } };
  }

  if (method === 'get' && path === '/garages/my-listings') {
    if (!user) throw makeError(401, 'Authentication required.');
    const mine = db.garages.filter((g) => g.host_id === user.id).map((g) => enrichGarage(db, g));
    return { data: { garages: mine } };
  }

  const garageMatch = path.match(/^\/garages\/(\d+)$/);
  if (method === 'get' && garageMatch) {
    const id = Number(garageMatch[1]);
    const found = db.garages.find((g) => g.id === id);
    if (!found) throw makeError(404, 'Garage listing not found.');
    const reviews = db.reviews
      .filter((r) => r.garage_id === id)
      .map((r) => ({
        ...r,
        renter_name: db.users.find((u) => u.id === r.renter_id)?.name || 'Renter',
      }));
    const booked_slots = db.bookings.filter(
      (b) => b.garage_id === id && ['pending', 'approved'].includes(b.status)
    );
    return { data: { garage: enrichGarage(db, found), reviews, booked_slots } };
  }

  if (method === 'post' && path === '/garages') {
    if (!user) throw makeError(401, 'Authentication required.');
    const created = {
      id: db.nextIds.garages++,
      host_id: user.id,
      title: body.title,
      description: body.description,
      address: body.address,
      area: body.area,
      latitude: body.latitude ?? null,
      longitude: body.longitude ?? null,
      vehicle_type: body.vehicle_type || 'Sedan',
      hourly_rate: Number(body.hourly_rate),
      daily_rate: Number(body.daily_rate),
      amenities: body.amenities || [],
      image_url: body.image_url || '/images/garage-covered.jpg',
      image_urls: body.image_urls || [body.image_url || '/images/garage-covered.jpg'],
      available_from: body.available_from?.length === 5 ? `${body.available_from}:00` : '08:00:00',
      available_to: body.available_to?.length === 5 ? `${body.available_to}:00` : '20:00:00',
      is_active: body.is_active !== false,
      is_verified: false,
      is_suspended: false,
      created_at: new Date().toISOString(),
    };
    db.garages.unshift(created);
    saveDb(db);
    return { data: { garage: enrichGarage(db, created) } };
  }

  if (method === 'put' && garageMatch) {
    const id = Number(garageMatch[1]);
    const idx = db.garages.findIndex((g) => g.id === id);
    if (idx === -1) throw makeError(404, 'Garage not found.');
    db.garages[idx] = { ...db.garages[idx], ...body, id };
    saveDb(db);
    return { data: { garage: enrichGarage(db, db.garages[idx]) } };
  }

  const availMatch = path.match(/^\/garages\/(\d+)\/availability$/);
  if (method === 'patch' && availMatch) {
    const id = Number(availMatch[1]);
    const g = db.garages.find((x) => x.id === id);
    if (!g) throw makeError(404, 'Garage not found.');
    if (body.is_active !== undefined) g.is_active = Boolean(body.is_active);
    saveDb(db);
    return { data: { garage: enrichGarage(db, g) } };
  }

  if (method === 'delete' && garageMatch) {
    const id = Number(garageMatch[1]);
    db.garages = db.garages.filter((g) => g.id !== id);
    saveDb(db);
    return { data: { message: 'Deleted' } };
  }

  // --- BOOKINGS ---
  if (method === 'get' && path === '/bookings/check-availability') {
    const g = db.garages.find((x) => x.id === Number(params.garage_id));
    if (!g) throw makeError(404, 'Garage not found.');
    const pricing = calcPrice(params.start_time, params.end_time, g.hourly_rate, g.daily_rate);
    if (pricing.error) return { data: { available: false, reason: pricing.error } };
    const sStr = normalizeDateTime(params.start_time);
    const eStr = normalizeDateTime(params.end_time);
    const conflicts = db.bookings.filter(
      (b) =>
        b.garage_id === g.id &&
        ['pending', 'approved'].includes(b.status) &&
        b.start_time < eStr &&
        b.end_time > sStr
    );
    if (conflicts.length) {
      return {
        data: {
          available: false,
          reason: 'This time slot overlaps with an existing reservation.',
          pricing,
        },
      };
    }
    return { data: { available: true, pricing } };
  }

  if (method === 'post' && path === '/bookings') {
    if (!user) throw makeError(401, 'Please sign in to book.');
    const g = db.garages.find((x) => x.id === Number(body.garage_id));
    if (!g) throw makeError(404, 'Garage not found.');
    if (g.host_id === user.id) throw makeError(400, 'You cannot book your own parking space.');
    const sStr = normalizeDateTime(body.start_time);
    const eStr = normalizeDateTime(body.end_time);
    const pricing = calcPrice(sStr, eStr, g.hourly_rate, g.daily_rate);
    if (pricing.error) throw makeError(400, pricing.error);
    const hasConflict = db.bookings.some(
      (b) =>
        b.garage_id === g.id &&
        ['pending', 'approved'].includes(b.status) &&
        b.start_time < eStr &&
        b.end_time > sStr
    );
    if (hasConflict) {
      throw makeError(409, 'Time slot unavailable: another booking overlaps this timeframe.');
    }
    const created = {
      id: db.nextIds.bookings++,
      garage_id: g.id,
      renter_id: user.id,
      start_time: sStr,
      end_time: eStr,
      total_hours: pricing.totalHours,
      total_price: pricing.totalPrice,
      status: 'pending',
      payment_status: 'unpaid',
      vehicle_number: String(body.vehicle_number || user.vehicle_number || 'DEMO-01').toUpperCase(),
      notes: body.notes || null,
    };
    db.bookings.unshift(created);
    saveDb(db);
    return { data: { booking: created, pricing } };
  }

  if (method === 'get' && path === '/bookings/my-bookings') {
    if (!user) throw makeError(401, 'Authentication required.');
    const bookings = db.bookings
      .filter((b) => b.renter_id === user.id)
      .map((b) => {
        const g = db.garages.find((x) => x.id === b.garage_id);
        const h = db.users.find((x) => x.id === g?.host_id);
        const r = db.reviews.find((x) => x.booking_id === b.id);
        return {
          ...b,
          garage_title: g?.title || 'Parking Space',
          garage_address: g?.address || '',
          garage_area: g?.area || '',
          garage_image: g?.image_url || '/images/garage-covered.jpg',
          host_name: h?.name || 'Host',
          host_phone: h?.phone || '',
          review_id: r?.id || null,
          review_rating: r?.rating || null,
        };
      });
    return { data: { bookings } };
  }

  if (method === 'get' && path === '/bookings/host-bookings') {
    if (!user) throw makeError(401, 'Authentication required.');
    const myGarageIds = new Set(db.garages.filter((g) => g.host_id === user.id).map((g) => g.id));
    const bookings = db.bookings
      .filter((b) => myGarageIds.has(b.garage_id))
      .map((b) => {
        const g = db.garages.find((x) => x.id === b.garage_id);
        const renter = db.users.find((x) => x.id === b.renter_id);
        return {
          ...b,
          garage_title: g?.title || 'Parking Space',
          renter_name: renter?.name || 'Renter',
          renter_phone: renter?.phone || '',
          renter_email: renter?.email || '',
        };
      });
    const stats = {
      total_earnings: bookings
        .filter((b) => ['approved', 'completed'].includes(b.status))
        .reduce((s, b) => s + Number(b.total_price), 0),
      paid_earnings: bookings
        .filter((b) => b.payment_status === 'paid' && ['approved', 'completed'].includes(b.status))
        .reduce((s, b) => s + Number(b.total_price), 0),
      pending_count: bookings.filter((b) => b.status === 'pending').length,
      approved_count: bookings.filter((b) => b.status === 'approved').length,
      completed_count: bookings.filter((b) => b.status === 'completed').length,
    };
    return { data: { bookings, stats } };
  }

  const statusMatch = path.match(/^\/bookings\/(\d+)\/status$/);
  if (method === 'patch' && statusMatch) {
    const b = db.bookings.find((x) => x.id === Number(statusMatch[1]));
    if (!b) throw makeError(404, 'Booking not found.');
    b.status = body.status;
    if (body.status === 'completed') b.payment_status = 'paid';
    saveDb(db);
    return { data: { booking: b } };
  }

  const payMatch = path.match(/^\/bookings\/(\d+)\/pay$/);
  if (method === 'patch' && payMatch) {
    const b = db.bookings.find((x) => x.id === Number(payMatch[1]));
    if (!b) throw makeError(404, 'Booking not found.');
    b.payment_status = 'paid';
    saveDb(db);
    return { data: { booking: b } };
  }

  // --- REVIEWS ---
  if (method === 'post' && path === '/reviews') {
    if (!user) throw makeError(401, 'Authentication required.');
    const b = db.bookings.find((x) => x.id === Number(body.booking_id));
    if (!b || b.status !== 'completed') {
      throw makeError(400, 'Reviews can only be left on completed bookings.');
    }
    const created = {
      id: db.nextIds.reviews++,
      booking_id: b.id,
      garage_id: b.garage_id,
      renter_id: user.id,
      rating: Number(body.rating),
      comment: body.comment,
      created_at: new Date().toISOString(),
    };
    db.reviews.unshift(created);
    saveDb(db);
    return { data: { review: created } };
  }

  // --- ADMIN ---
  if (path.startsWith('/admin/')) {
    if (!user || user.role !== 'admin') throw makeError(403, 'Admin access required.');
    if (method === 'get' && path === '/admin/stats') {
      return {
        data: {
          stats: {
            total_users: db.users.length,
            total_hosts: db.users.filter((u) => u.role === 'host').length,
            total_renters: db.users.filter((u) => u.role === 'renter').length,
            total_listings: db.garages.length,
            verified_listings: db.garages.filter((g) => g.is_verified).length,
            suspended_listings: db.garages.filter((g) => g.is_suspended).length,
            total_bookings: db.bookings.length,
            pending_bookings: db.bookings.filter((b) => b.status === 'pending').length,
            completed_bookings: db.bookings.filter((b) => b.status === 'completed').length,
            gross_booking_volume: db.bookings
              .filter((b) => ['approved', 'completed'].includes(b.status))
              .reduce((s, b) => s + Number(b.total_price), 0),
          },
        },
      };
    }
    if (method === 'get' && path === '/admin/listings') {
      return { data: { listings: db.garages.map((g) => enrichGarage(db, g)) } };
    }
    if (method === 'get' && path === '/admin/users') {
      return {
        data: {
          users: db.users.map((u) => ({
            ...sanitizeUser(u),
            listing_count: db.garages.filter((g) => g.host_id === u.id).length,
            booking_count: db.bookings.filter((b) => b.renter_id === u.id).length,
          })),
        },
      };
    }
    const verifyMatch = path.match(/^\/admin\/listings\/(\d+)\/verify$/);
    if (method === 'patch' && verifyMatch) {
      const g = db.garages.find((x) => x.id === Number(verifyMatch[1]));
      if (g) g.is_verified = Boolean(body.is_verified);
      saveDb(db);
      return { data: { is_verified: g?.is_verified } };
    }
    const suspendMatch = path.match(/^\/admin\/listings\/(\d+)\/suspend$/);
    if (method === 'patch' && suspendMatch) {
      const g = db.garages.find((x) => x.id === Number(suspendMatch[1]));
      if (g) g.is_suspended = Boolean(body.is_suspended);
      saveDb(db);
      return { data: { is_suspended: g?.is_suspended } };
    }
  }

  throw makeError(404, `Endpoint not found: ${path}`);
}
