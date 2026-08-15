# Apex Sports Arena - PRD

## Problem Statement
Modern 3D sports facility booking website (like https://elite-turd-slb.netlify.app/) for Apex Sports Arena, Chennai — football turfs (5v5, 7v7) and cricket nets, with dark theme + neon lime green accents matching brand logo.

## Business Details
- **Name:** Apex Sports Arena
- **Location:** Chennai, Tamil Nadu
- **Phone:** +91 93619 32501
- **Hours:** 24/7
- **UPI:** bharathuvaraj85@okicici

## Pricing
| Day | Morning (7am-5pm) | Night (5pm-7am) |
|-----|-------------------|-----------------|
| Weekday (Mon-Fri) | ₹700/hr | ₹900/hr |
| Weekend (Sat-Sun) | ₹800/hr | ₹1000/hr |

## Implemented Features
- Hero section with 3D animations, glitch effect, floating elements
- Features section (6 cards) + About section
- **Full booking system** integrated with backend (calendar, slot filter, real-time availability from MongoDB)
- Pricing section (4 cards)
- Gallery with lightbox
- Testimonials
- Contact form (submits to backend)
- Footer with facilities (Football + Cricket)
- UPI QR payment modal
- Mobile-responsive with hamburger menu

## Backend APIs
- `GET /api/` — health
- `POST /api/bookings` — create booking (with duplicate-slot 409 prevention)
- `GET /api/bookings` — list bookings
- `GET /api/bookings/availability/{date}` — real-time slot availability
- `GET /api/bookings/{booking_id}` — get single booking
- `DELETE /api/bookings/{booking_id}` — cancel booking (frees slots)
- `POST /api/contact` — submit contact form (with validation)
- `GET /api/contact` — list contacts
- `POST /api/blocked-slots` — admin: block slots
- `GET /api/blocked-slots/{date}` — get blocked slots

## Bug Fixes Applied (Iteration 2)
1. ✅ Removed `Math.random() > 0.85` mock booked slots — slots now use real backend availability
2. ✅ Frontend calls `/api/bookings/availability/{date}` on date change
3. ✅ Booking submission goes through backend (`POST /api/bookings`)
4. ✅ Duplicate booking prevention (backend returns 409)
5. ✅ Cancellation restores slot availability
6. ✅ Error banner + validation on frontend
7. ✅ Loading spinner during availability fetch
8. ✅ Booking ID displayed on confirmation
9. ✅ Contact form actually submits to backend
10. ✅ Shared MongoDB client (no connection leaks)
11. ✅ Legend showing Available/Selected/Booked

## Testing Status
- Backend: 13/13 pytest tests passing (100%)
- Frontend: E2E booking flow verified (100%)
- Mobile responsive verified (390x844)
- Weekend/weekday pricing verified

## Prioritized Backlog
- **P1:** Admin dashboard UI for viewing/managing bookings
- **P1:** Automated Razorpay payment gateway (currently manual UPI QR + button)
- **P2:** WhatsApp notification integration (Twilio)
- **P2:** User authentication for booking history
- **P2:** Email confirmations (Resend)
- **P3:** Blocked-slots admin UI
- **P3:** Analytics dashboard

## Architecture
- Frontend: React + Tailwind + shadcn/ui + axios
- Backend: FastAPI + Motor (async MongoDB)
- Database: MongoDB (bookings, contacts, blocked_slots collections)
- Deployment: Emergent K8s (frontend :3000, backend :8001, routed via /api)

## Last Updated
December 2025 — All reported bugs fixed and tested.
