-- =============================================================================
-- ParkShare (RentParking) - Realistic Seed Data
-- Default password for ALL seeded demo accounts: Password123!
-- =============================================================================

USE rent_parking;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE reviews;
TRUNCATE TABLE bookings;
TRUNCATE TABLE garages;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1. SEED USERS
-- Password hash corresponds to: Password123!
-- -----------------------------------------------------------------------------
INSERT INTO users (id, name, email, password_hash, phone, role, vehicle_number, payout_info) VALUES
(1, 'Sarah Mitchell', 'host@parkshare.io', '$2a$10$kk.4xCgk/MstaiVhE5R7yOpCABy4v55vAUOlbDpAmupXQRdZGilHu', '+1-415-555-0142', 'host', 'CA-7KLP902', 'Chase Bank •••• 4821 (ACH)'),
(2, 'David Chen', 'david.host@parkshare.io', '$2a$10$kk.4xCgk/MstaiVhE5R7yOpCABy4v55vAUOlbDpAmupXQRdZGilHu', '+1-415-555-0188', 'host', 'CA-8MTR441', 'Bank of America •••• 9104 (ACH)'),
(3, 'Alex Rivera', 'renter@parkshare.io', '$2a$10$kk.4xCgk/MstaiVhE5R7yOpCABy4v55vAUOlbDpAmupXQRdZGilHu', '+1-415-555-0195', 'renter', 'CA-9BZX318', NULL),
(4, 'Priya Patel', 'priya@parkshare.io', '$2a$10$kk.4xCgk/MstaiVhE5R7yOpCABy4v55vAUOlbDpAmupXQRdZGilHu', '+1-415-555-0123', 'renter', 'CA-6EVW772', 'Stripe Express •••• 3319'),
(5, 'Jordan Brooks', 'admin@parkshare.io', '$2a$10$kk.4xCgk/MstaiVhE5R7yOpCABy4v55vAUOlbDpAmupXQRdZGilHu', '+1-415-555-0100', 'admin', 'CA-1ADM001', NULL);

-- -----------------------------------------------------------------------------
-- 2. SEED GARAGES (8 Diverse Listings Across Neighborhoods & Vehicle Types)
-- -----------------------------------------------------------------------------
INSERT INTO garages (
  id, host_id, title, description, address, area, latitude, longitude,
  vehicle_type, hourly_rate, daily_rate, amenities_json, image_url, image_urls_json,
  available_from, available_to, is_active, is_verified, is_suspended
) VALUES
(
  1, 1,
  'Bright EV-Ready Private Two-Car Garage',
  'Spotless, climate-sheltered residential garage with epoxy flooring, 24/7 HD CCTV monitoring, and a dedicated Level 2 Tesla/J1772 EV wall charger. Keypad entry code is provided immediately upon booking approval. Ideal for commuters and weekend downtown visitors.',
  '418 Valencia St, Unit B', 'Mission District', 37.7662000, -122.4219000,
  'Sedan', 6.50, 38.00,
  JSON_ARRAY('CCTV', 'Covered/Indoor', 'EV Charging'),
  '/images/garage-covered.jpg',
  JSON_ARRAY('/images/garage-covered.jpg', '/images/garage-driveway.jpg'),
  '06:00:00', '23:00:00', 1, 1, 0
),
(
  2, 1,
  'Gated Brick Courtyard Carport for SUVs',
  'Quiet, enclosed residential courtyard behind a motorized iron gate with shaded timber carport overhead. Wide turning radius makes parking full-size SUVs effortless. Two blocks from transit and major restaurants.',
  '1204 Steiner St', 'Pacific Heights', 37.7815000, -122.4342000,
  'SUV', 8.00, 46.00,
  JSON_ARRAY('CCTV', 'Covered/Indoor', 'Security Guard'),
  '/images/garage-courtyard.jpg',
  JSON_ARRAY('/images/garage-courtyard.jpg', '/images/garage-covered.jpg'),
  '07:00:00', '22:00:00', 1, 1, 0
),
(
  3, 2,
  'Underground Luxury Condo Bay #P44',
  'Clean, brightly lit underground residential garage bay inside a modern doorman building. Key-fob access arranged via concierge desk. Full concrete clearance and 24/7 on-site security patrol.',
  '850 Harrison St, Level B1', 'SoMa', 37.7798000, -122.3991000,
  'Sedan', 7.50, 42.00,
  JSON_ARRAY('CCTV', 'Security Guard', 'Covered/Indoor'),
  '/images/garage-underground.jpg',
  JSON_ARRAY('/images/garage-underground.jpg'),
  '00:00:00', '23:59:00', 1, 1, 0
),
(
  4, 2,
  'Quiet Townhome Paved Driveway Spot',
  'Easy pull-in private asphalt driveway right next to a modern townhome on a peaceful tree-lined street. No tight ramps or street sweeping worries. Great for daytime office commuters.',
  '2340 Irving St', 'Sunset District', 37.7634000, -122.4827000,
  'Sedan', 4.50, 26.00,
  JSON_ARRAY('CCTV'),
  '/images/garage-driveway.jpg',
  JSON_ARRAY('/images/garage-driveway.jpg'),
  '07:00:00', '21:00:00', 1, 1, 0
),
(
  5, 1,
  'Locked Steel-Gate Motorcycle & Scooter Bay',
  'Dedicated indoor resident motorcycle enclosure with steel mesh security gate, keypad lock, and 24/7 CCTV coverage. Dry concrete floor with painted individual bays and helmet shelf.',
  '512 Divisadero St, Bay 14', 'NoPa', 37.7745000, -122.4376000,
  'Bike', 3.00, 16.00,
  JSON_ARRAY('CCTV', 'Covered/Indoor', 'Security Guard'),
  '/images/garage-bike.jpg',
  JSON_ARRAY('/images/garage-bike.jpg'),
  '06:00:00', '23:00:00', 1, 1, 0
),
(
  6, 2,
  'High-Clearance Covered Van & Microbus Lot',
  'Spacious private residential-adjacent lot with a 4.6m clearance steel canopy and staffed security booth at the barrier arm. Perfect for camper vans, sprinter vans, and passenger microbuses.',
  '1790 Cesar Chavez St', 'Dogpatch', 37.7501000, -122.3882000,
  'Microbus', 11.00, 65.00,
  JSON_ARRAY('CCTV', 'Security Guard', 'Covered/Indoor'),
  '/images/garage-microbus.jpg',
  JSON_ARRAY('/images/garage-microbus.jpg'),
  '06:00:00', '22:00:00', 1, 1, 0
),
(
  7, 4,
  'EV-Equipped Modern Townhouse Garage',
  'Newly renovated single-car private garage with Level 2 EV charging and smart app gate access. Ideal for SUVs or crossovers visiting the Marina and waterfront.',
  '3115 Chestnut St', 'Marina District', 37.8006000, -122.4388000,
  'SUV', 9.00, 52.00,
  JSON_ARRAY('Covered/Indoor', 'EV Charging', 'CCTV'),
  '/images/garage-covered.jpg',
  JSON_ARRAY('/images/garage-covered.jpg'),
  '08:00:00', '20:00:00', 1, 0, 0
),
(
  8, 2,
  'Shaded Residential Driveway near Park',
  'Convenient paved parking space steps from Golden Gate Park. Well-lit at dusk with motion-activated security cameras.',
  '742 9th Ave', 'Inner Sunset', 37.7740000, -122.4664000,
  'SUV', 5.50, 32.00,
  JSON_ARRAY('CCTV'),
  '/images/garage-driveway.jpg',
  JSON_ARRAY('/images/garage-driveway.jpg'),
  '08:00:00', '20:00:00', 1, 1, 0
);

-- -----------------------------------------------------------------------------
-- 3. SEED BOOKINGS (Completed, Approved Upcoming, Pending, Cancelled)
-- Uses relative dates so bookings stay realistic whenever seeded.
-- -----------------------------------------------------------------------------
INSERT INTO bookings (
  id, garage_id, renter_id, start_time, end_time, total_hours, total_price,
  status, payment_status, vehicle_number, notes
) VALUES
(
  1, 1, 3,
  CONCAT(DATE_SUB(CURDATE(), INTERVAL 4 DAY), ' 09:00:00'),
  CONCAT(DATE_SUB(CURDATE(), INTERVAL 4 DAY), ' 14:00:00'),
  5.00, 32.50, 'completed', 'paid', 'CA-9BZX318', 'Need EV top-up during workday.'
),
(
  2, 2, 3,
  CONCAT(DATE_SUB(CURDATE(), INTERVAL 2 DAY), ' 10:00:00'),
  CONCAT(DATE_SUB(CURDATE(), INTERVAL 2 DAY), ' 18:00:00'),
  8.00, 46.00, 'completed', 'paid', 'CA-9BZX318', 'Visiting nearby clinic.'
),
(
  3, 3, 4,
  CONCAT(DATE_SUB(CURDATE(), INTERVAL 1 DAY), ' 08:30:00'),
  CONCAT(DATE_SUB(CURDATE(), INTERVAL 1 DAY), ' 17:30:00'),
  9.00, 42.00, 'completed', 'paid', 'CA-6EVW772', 'Full workday downtown.'
),
(
  4, 1, 3,
  CONCAT(DATE_ADD(CURDATE(), INTERVAL 1 DAY), ' 09:00:00'),
  CONCAT(DATE_ADD(CURDATE(), INTERVAL 1 DAY), ' 13:00:00'),
  4.00, 26.00, 'approved', 'paid', 'CA-9BZX318', 'Client meeting on Valencia St.'
),
(
  5, 2, 4,
  CONCAT(DATE_ADD(CURDATE(), INTERVAL 2 DAY), ' 11:00:00'),
  CONCAT(DATE_ADD(CURDATE(), INTERVAL 2 DAY), ' 16:00:00'),
  5.00, 40.00, 'pending', 'unpaid', 'CA-6EVW772', 'Arriving promptly at 11 AM.'
),
(
  6, 5, 3,
  CONCAT(DATE_ADD(CURDATE(), INTERVAL 3 DAY), ' 08:00:00'),
  CONCAT(DATE_ADD(CURDATE(), INTERVAL 3 DAY), ' 18:00:00'),
  10.00, 16.00, 'pending', 'unpaid', 'CA-MC4421', 'Commuter motorcycle.'
);

-- -----------------------------------------------------------------------------
-- 4. SEED REVIEWS (Linked to completed bookings)
-- -----------------------------------------------------------------------------
INSERT INTO reviews (id, booking_id, garage_id, renter_id, rating, comment) VALUES
(1, 1, 1, 3, 5, 'Spotless garage! The Level 2 EV charger worked immediately and keypad access was effortless. Will definitely book again.'),
(2, 2, 2, 3, 5, 'Super secure courtyard with plenty of room for a mid-size SUV. Sarah was responsive and clear with gate instructions.'),
(3, 3, 3, 4, 4, 'Very clean underground bay and friendly building security. Slightly narrow ramp entry, but great value for SoMa.');
