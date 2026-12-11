# SportEase — Sports Equipment Rental Management System

Live Demo (GitHub Pages): https://amankushwaha2810.github.io/sports-ease/

## Overview
SportEase is a full-stack Sports Equipment Rental Management System built with **Spring Boot 3**, **Spring Data JPA**, **MySQL / H2**, and a **vanilla HTML5 / CSS3 / JavaScript** frontend.

- **GitHub Pages Mode:** When hosted statically on GitHub Pages (or opened without a running backend), `js/api.js` automatically falls back to a `localStorage`-persisted demo store with pre-seeded equipment, users, and bookings.
- **Full-Stack Mode:** When running the Spring Boot server (`http://localhost:8080`), the frontend talks directly to the `/api/*` REST endpoints backed by MySQL or H2.

## Demo Credentials
- **Customer:** `alex@example.com` / `user123`
- **Admin:** `admin@sportease.com` / `admin123`

## Running Locally with Spring Boot
```bash
mvn spring-boot:run
```
Or using the H2 in-memory profile:
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```
Then open `http://localhost:8080`.
