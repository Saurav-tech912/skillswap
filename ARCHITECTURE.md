# SkillSwap Architecture

## Overview
SkillSwap is a Peer Skill Exchange & Time-Credit Platform structured as a decoupled monorepo:

- `frontend/` — React 19 + Vite + Tailwind CSS v4 + React Router DOM + Lucide React + React Hot Toast.
  - `src/constants/` — Domain constants (categories, levels, durations, credit bounds, refund window).
  - `src/utils/` — Date/time formatting and interval overlap utilities.
  - `src/engine/` — Pure, deterministic business logic (`skillswapEngine.js`) and seed data generator (`seedData.js`). Handles booking validation, overlapping slot detection, 3-active-booking limits, wallet ledger integrity, cancellation refunds (100% >= 2h, floor(50%) < 2h), mentor session completion, and 1–5 star ratings.
  - `src/services/` — Storage adapter (`storageService.js`) supporting `localStorage` persistence by default and optional REST API synchronization when `VITE_API_URL` is configured.
  - `src/context/` — `SkillSwapContext.jsx` providing reactive state, active demo member switching, and all domain actions with toast feedback.
  - `src/components/` — Reusable UI components (Navbar with member switcher & Reset Demo, Footer, SkillCard, RatingStars, StatusBadge, EmptyState, ConfirmModal).
  - `src/pages/` — 8 pages: Landing, Marketplace, SkillDetails, CreditWallet, MySessions, MentorDesk, MemberProfile, NotFound.

- `backend/` — Node.js + Express.js + Mongoose REST API.
  - `src/models/` — Mongoose schemas (`Member`, `SkillOffer`, `Booking`, `Transaction`).
  - `src/services/` — Domain logic & MongoDB/in-memory repository layer.
  - `src/routes/` — REST endpoints (`/api/health`, `/api/state`, `/api/members`, `/api/skills`, `/api/bookings`, `/api/demo/reset`).
  - `src/seed/` — Database seeding script for MongoDB Atlas.
