-- =============================================================================
-- ParkShare (RentParking) - P2P Garage & Parking Space Rental Marketplace
-- MySQL 8.0+ Normalized Database Schema
-- =============================================================================

CREATE DATABASE IF NOT EXISTS rent_parking
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE rent_parking;

-- Drop in reverse dependency order for clean re-initialization
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS garages;
DROP TABLE IF EXISTS users;

-- -----------------------------------------------------------------------------
-- 1. USERS TABLE
-- Supports seamless dual-mode (renter & host) plus admin role.
-- -----------------------------------------------------------------------------
CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  role ENUM('renter', 'host', 'admin') NOT NULL DEFAULT 'renter',
  vehicle_number VARCHAR(40) DEFAULT NULL,
  payout_info VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. GARAGES TABLE
-- Residential garages & private parking spots listed by hosts.
-- -----------------------------------------------------------------------------
CREATE TABLE garages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  host_id INT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  address VARCHAR(255) NOT NULL,
  area VARCHAR(120) NOT NULL,
  latitude DECIMAL(10, 7) DEFAULT NULL,
  longitude DECIMAL(10, 7) DEFAULT NULL,
  vehicle_type ENUM('Bike', 'Sedan', 'SUV', 'Microbus') NOT NULL DEFAULT 'Sedan',
  hourly_rate DECIMAL(10, 2) NOT NULL,
  daily_rate DECIMAL(10, 2) NOT NULL,
  amenities_json JSON NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  image_urls_json JSON DEFAULT NULL,
  available_from TIME NOT NULL DEFAULT '08:00:00',
  available_to TIME NOT NULL DEFAULT '20:00:00',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  is_verified TINYINT(1) NOT NULL DEFAULT 0,
  is_suspended TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_garages_host FOREIGN KEY (host_id) REFERENCES users (id) ON DELETE CASCADE,
  KEY idx_garages_host (host_id),
  KEY idx_garages_search (is_active, is_suspended, vehicle_type, area),
  KEY idx_garages_area (area),
  KEY idx_garages_rates (hourly_rate, daily_rate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. BOOKINGS TABLE
-- Time-slot reservations with composite index optimized for overlap detection.
-- -----------------------------------------------------------------------------
CREATE TABLE bookings (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  garage_id INT UNSIGNED NOT NULL,
  renter_id INT UNSIGNED NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  total_hours DECIMAL(6, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'approved', 'rejected', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  payment_status ENUM('unpaid', 'paid') NOT NULL DEFAULT 'unpaid',
  vehicle_number VARCHAR(40) DEFAULT NULL,
  notes VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_bookings_garage FOREIGN KEY (garage_id) REFERENCES garages (id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_renter FOREIGN KEY (renter_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT chk_bookings_time CHECK (end_time > start_time),
  KEY idx_bookings_conflict (garage_id, status, start_time, end_time),
  KEY idx_bookings_renter (renter_id, status, start_time),
  KEY idx_bookings_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. REVIEWS TABLE
-- Post-completion ratings (1-5) tied 1:1 to a completed booking.
-- -----------------------------------------------------------------------------
CREATE TABLE reviews (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  booking_id INT UNSIGNED NOT NULL,
  garage_id INT UNSIGNED NOT NULL,
  renter_id INT UNSIGNED NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  comment TEXT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_reviews_booking (booking_id),
  CONSTRAINT fk_reviews_booking FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_garage FOREIGN KEY (garage_id) REFERENCES garages (id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_renter FOREIGN KEY (renter_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5),
  KEY idx_reviews_garage (garage_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
