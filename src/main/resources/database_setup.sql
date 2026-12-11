-- ======================================================================
-- SportEase - Sports Equipment Rental Management System
-- MySQL Database Creation & Seed Data Script (Indian Rupees ₹)
-- ======================================================================

-- 1. Create Database
CREATE DATABASE IF NOT EXISTS `sportease_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `sportease_db`;

-- 2. Drop existing tables if re-running
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `rentals`;
DROP TABLE IF EXISTS `equipment`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- 3. Create Users Table
CREATE TABLE `users` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(20),
    `role` VARCHAR(20) NOT NULL DEFAULT 'USER',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Create Equipment Table
CREATE TABLE `equipment` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(150) NOT NULL,
    `sport_category` VARCHAR(50) NOT NULL,
    `brand` VARCHAR(80),
    `description` TEXT,
    `price_per_day` DOUBLE NOT NULL,
    `deposit_amount` DOUBLE NOT NULL DEFAULT 0.0,
    `equipment_condition` VARCHAR(30) NOT NULL DEFAULT 'EXCELLENT',
    `total_quantity` INT NOT NULL DEFAULT 1,
    `available_quantity` INT NOT NULL DEFAULT 1,
    `image_url` VARCHAR(500),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Create Rentals Table
CREATE TABLE `rentals` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL,
    `equipment_id` BIGINT NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `rental_days` INT NOT NULL,
    `price_per_day` DOUBLE NOT NULL,
    `total_amount` DOUBLE NOT NULL,
    `deposit_amount` DOUBLE NOT NULL DEFAULT 0.0,
    `status` VARCHAR(30) NOT NULL DEFAULT 'BOOKED',
    `delivery_address` VARCHAR(255),
    `contact_phone` VARCHAR(20),
    `notes` TEXT,
    `booking_date` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_rental_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_rental_equipment` FOREIGN KEY (`equipment_id`) REFERENCES `equipment` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ======================================================================
-- 6. Insert Seed Data (Indian Rupees ₹)
-- ======================================================================

-- Seed Users (Passwords: admin123, user123)
INSERT INTO `users` (`id`, `full_name`, `email`, `password`, `phone`, `role`, `created_at`) VALUES
(1, 'SportEase Admin', 'admin@sportease.com', 'admin123', '+91-9876543210', 'ADMIN', NOW()),
(2, 'Alex Johnson', 'alex@example.com', 'user123', '+91-9811223344', 'USER', NOW()),
(3, 'Priya Sharma', 'priya@example.com', 'user123', '+91-9877001122', 'USER', NOW());

-- Seed Equipment Fleet with Crystal-Clear Images
INSERT INTO `equipment` (`id`, `name`, `sport_category`, `brand`, `description`, `price_per_day`, `deposit_amount`, `equipment_condition`, `total_quantity`, `available_quantity`, `image_url`, `created_at`) VALUES
(1, 'Kookaburra Kahuna Pro Cricket Bat', 'Cricket', 'Kookaburra', 'Premium Grade 1 English Willow cricket bat with exceptional balance, thick edges, and high power zone.', 350.0, 500.0, 'BRAND_NEW', 4, 4, 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80', NOW()),
(2, 'Adidas FIFA Pro Match Football', 'Football', 'Adidas', 'Official size 5 match football featuring seamless thermally bonded surface for predictable trajectory and low water uptake.', 150.0, 200.0, 'BRAND_NEW', 8, 8, 'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?auto=format&fit=crop&w=800&q=80', NOW()),
(3, 'Yonex Astrox 99 Pro Badminton Racket', 'Badminton', 'Yonex', 'Head-heavy racket engineered for relentless attacking smashes and steep angles. Comes strung with BG65 at 26 lbs.', 250.0, 300.0, 'EXCELLENT', 6, 6, 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80', NOW()),
(4, 'Wilson Pro Staff 97 Tennis Racket', 'Tennis', 'Wilson', 'Precision-oriented performance tennis racquet featuring Braid 45 construction for enhanced pocketing feel and pinpoint control.', 300.0, 400.0, 'EXCELLENT', 5, 5, 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=800&q=80', NOW()),
(5, 'Spalding NBA Official Leather Basketball', 'Basketball', 'Spalding', 'Full-grain Horween leather indoor game basketball offering superior grip, moisture-wicking touch, and true bounce.', 180.0, 250.0, 'EXCELLENT', 5, 5, 'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=800&q=80', NOW()),
(6, 'Bowflex SelectTech 552 Adjustable Dumbbells', 'Gym & Fitness', 'Bowflex', 'Rapid-dial adjustable dumbbell set shifting smoothly from 5 to 52.5 lbs in 2.5-pound increments for versatile strength workouts.', 400.0, 800.0, 'BRAND_NEW', 3, 3, 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80', NOW()),
(7, 'Trek Marlin 7 All-Terrain Mountain Bike', 'Cycling', 'Trek', 'Cross-country trail bike with lightweight Alpha Silver aluminum frame, RockShox suspension fork, and 1x10 Shimano Deore drivetrain.', 650.0, 1500.0, 'GOOD', 3, 3, 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80', NOW()),
(8, 'Butterfly Timo Boll ALC Table Tennis Bat Set', 'Table Tennis', 'Butterfly', 'Arylate-Carbon blade assembled with Tenergy 05 rubbers for dynamic spin, explosive counter-attacks, and crisp feedback.', 200.0, 300.0, 'EXCELLENT', 6, 6, 'https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?auto=format&fit=crop&w=800&q=80', NOW());

-- Seed Sample Rentals (in Rupees)
INSERT INTO `rentals` (`id`, `user_id`, `equipment_id`, `start_date`, `end_date`, `rental_days`, `price_per_day`, `total_amount`, `deposit_amount`, `status`, `delivery_address`, `contact_phone`, `notes`, `booking_date`) VALUES
(1, 2, 1, DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY), DATE_SUB(CURRENT_DATE, INTERVAL 4 DAY), 4, 350.0, 1400.0, 500.0, 'COMPLETED', 'Flat 402, Greenfield Heights, Sector 62', '+91-9811223344', 'Weekend club tournament matches.', NOW()),
(2, 2, 2, DATE_ADD(CURRENT_DATE, INTERVAL 1 DAY), DATE_ADD(CURRENT_DATE, INTERVAL 3 DAY), 3, 150.0, 450.0, 200.0, 'BOOKED', 'Downtown Sports Arena, Ground 2', '+91-9811223344', 'College intramural training.', NOW());
