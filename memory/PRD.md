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
- **Award-worthy visual redesign**: kinetic hero with masked line-by-line reveal, mouse-driven 3D tilt on accent word, spotlight-vignetted product photography, numbered manifesto chapters (Ch·01/02/03) with grayscale editorial frames + corner ticks, one slow outlined-text marquee, framer-motion scroll reveals, Lenis smooth momentum scrolling throughout
- **Full booking system** integrated with backend (calendar, real-time availability from MongoDB, duplicate-slot prevention)
- **Recurring weekly bookings** (up to 4 weeks) — one toggle books the same slot every week, skips clashes
- **Admin Dashboard** (`/admin`) — Emergent Google OAuth, stats cards (total/today/revenue/pending), bookings table with filters + payment status editor + cancel action, contacts inbox, toast feedback
- **Pricing** section (editorial big-number rows, hover accent line)
- **Gallery** with lightbox and parallax cinematic frames
- **Testimonials**, **Contact** form (submits to backend), **Footer** with giant "APEX." lockup
- **Mobile responsive** with fullscreen hamburger menu
- UPI QR payment modal (manual payment step — Razorpay & WhatsApp skipped by user)

## Backend APIs
- `GET /api/` — health
- `POST /api/bookings` — create booking (with duplicate-slot 409 prevention)
- `GET /api/bookings` — list bookings
- `GET /api/bookings/availability/{date}` — real-time slot availability
- `GET /api/bookings/{booking_id}` — get single booking
- `DELETE /api/bookings/{booking_id}` — cancel booking (frees slots)
- `POST /api/bookings/recurring` — repeat booking up to 4 weeks
- `POST /api/contact` — submit contact form (with validation)
- `GET /api/contact` — list contacts
- `POST /api/auth/session` — exchange Emergent session_id for httpOnly cookie
- `GET /api/auth/me` — return current user or 401
- `POST /api/auth/logout` — clear session cookie
- `GET /api/admin/bookings` — protected list
- `GET /api/admin/stats` — dashboard stats
- `GET /api/admin/contacts` — protected messages
- `PATCH /api/admin/bookings/{id}/payment` — update payment status
- `PATCH /api/admin/bookings/{id}/cancel` — admin cancel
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
