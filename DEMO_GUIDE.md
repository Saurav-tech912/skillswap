# SkillSwap — Live Demo & Presentation Guide

**Presenter:** SAURAV KUMAR  
**Student Roll Number:** `2601030089`  
**Architecture:** React 19 + Vite + Tailwind CSS v4 + LocalStorage (Zero backend required)

---

## Pre-Demo Reset
1. Start the app locally:
   ```bash
   npm run dev:frontend
   ```
2. Open `http://localhost:5173/`.
3. Click **Reset Demo** in the top navigation bar (top-right) so all 4 demo members (`SAURAV KUMAR`, `Maya Lin`, `Liam O'Connor`, `Sofia Alvarez`) start cleanly with `10` time credits each.

---

## Step-by-Step Demo Walkthrough

### 1. Landing Page (`/`)
- Highlight the hero badge and footer displaying **`Student Roll Number: 2601030089`**.
- Walk through the value proposition (*"Teach What You Know. Learn What You Love."*), How It Works, Featured Skills, and Platform Statistics.
- Click **Explore Skills** (or **Get Started**).

### 2. Skill Marketplace (`/marketplace`)
- Point out all **14 skill offers** across 7 categories with credit costs (`1–5`), durations (`30–90 min`), average star ratings, and open slot counts.
- Demonstrate live search (e.g. `"SQL"`), category filtering, level filtering, and sorting by **Credits: Low to High** or **Highest Rated**.
- Point out **Your Offer / Manage** on `SAURAV KUMAR`'s offers (preventing self-booking).

### 3. Session Booking & Credit Wallet (`/skills/:id` → `/wallet`)
- Open **SQL & Relational Data Modeling** (cost: `2` credits, mentor: `Liam O'Connor`).
- Book an open slot → show the confirmation toast with generated Booking ID (`BK-1001`) and immediate header credit update (`10 → 8 credits`).
- Open **Credit Wallet** (`/wallet`) → show `Current Credit Balance: 8 credits`, `Total Credits Spent: 2 credits`, `Ledger Reconciled (8 cr)`, and the `Booking Spend (-2 cr)` row linked to `BK-1001`.
- **Refresh Browser (`Cmd+R` / `F5`)** to prove `localStorage` persists all balances, bookings, and transactions.

### 4. My Sessions & Fair Cancellation Refund (`/sessions`)
- Open **My Sessions** (`/sessions`) and inspect `BK-1001` (`Booked`).
- Click **Cancel Session** → point out the refund policy calculation inside the confirmation modal (`100% refund` when $\ge$ 2 hours before start; `50%` rounded down when $<$ 2 hours).
- Confirm cancellation → verify status updates to `Cancelled`, credits return to `10`, **Credit Wallet** logs `Cancellation Refund (+2 cr)`, and the slot reopens on `/skills/skill-5`.

### 5. Mentor Desk & Multi-Member Switching (`/mentor-desk`)
- Open **Mentor Desk** (`/mentor-desk`) as `SAURAV KUMAR`.
- Submit an empty form first to show input validation, then create a new skill offer (e.g. `"TypeScript Generics Lab"`, `2` credits, `45 minutes`, 1 future slot) and publish it.
- Use the **Switch Demo Member** dropdown in the navbar to switch to **Maya Lin** (`10 cr` independent wallet), book `SAURAV KUMAR`'s new offer, then switch back to **SAURAV KUMAR**.
- On **Mentor Desk**, show `Bookings Received` sorted by start time and click **Mark Completed** on the future slot to demonstrate early-completion protection (*"Cannot mark session Completed before its scheduled start time."*).

### 6. Automated Verification Commands
```bash
npm run test:engine   # 15 domain, ledger, and localStorage persistence tests
npm run build         # Production Vite bundle verification
```
