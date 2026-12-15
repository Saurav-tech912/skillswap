# SkillSwap — Peer Skill Exchange & Time-Credit Platform

A full-stack peer-to-peer student skill exchange web application powered by time credits instead of money. Students teach skills they know, earn time credits upon completing sessions, book upcoming 1-on-1 sessions, manage cancellations/refunds, and rate mentors.

> **Student Details:** SAURAV KUMAR — Student Roll Number: `2601030089` (configured in `frontend/src/constants/skillOptions.js`).

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router DOM, Lucide React, React Context API, React Hot Toast
- **Backend:** Node.js, Express.js, REST API
- **Database:** MongoDB Atlas + Mongoose (with automatic in-memory fallback when `MONGODB_URI` is unset, plus full standalone `localStorage` mode on the frontend)

---

## Folder Structure

```text
skillswap/
├── package.json
├── ARCHITECTURE.md
├── README.md
├── render.yaml
├── .gitignore
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json
│   ├── .env.example
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── constants/skillOptions.js
│       ├── utils/dateUtils.js
│       ├── engine/
│       │   ├── seedData.js
│       │   ├── ledgerEngine.js
│       │   ├── skillswapEngine.js
│       │   └── __tests__/skillswapEngine.test.js
│       ├── services/storageService.js
│       ├── context/SkillSwapContext.jsx
│       ├── components/
│       │   ├── ConfirmModal.jsx
│       │   ├── EmptyState.jsx
│       │   ├── Footer.jsx
│       │   ├── Layout.jsx
│       │   ├── Navbar.jsx
│       │   ├── RatingStars.jsx
│       │   ├── SkillCard.jsx
│       │   ├── SkillSwapLogo.jsx
│       │   └── StatusBadge.jsx
│       └── pages/
│           ├── LandingPage.jsx
│           ├── MarketplacePage.jsx
│           ├── SkillDetailsPage.jsx
│           ├── CreditWalletPage.jsx
│           ├── MySessionsPage.jsx
│           ├── MentorDeskPage.jsx
│           ├── MemberProfilePage.jsx
│           └── NotFoundPage.jsx
└── backend/
    ├── package.json
    ├── .env.example
    ├── tests/api.test.js
    └── src/
        ├── server.js
        ├── config/db.js
        ├── models/
        │   ├── Booking.js
        │   ├── Counter.js
        │   ├── Member.js
        │   ├── SkillOffer.js
        │   └── Transaction.js
        ├── seed/
        │   ├── seedData.js
        │   └── seedDatabase.js
        ├── engine/domainEngine.js
        ├── services/skillswapRepository.js
        └── routes/apiRoutes.js
```

---

## Setup & Run Commands

### 1. Install Dependencies
```bash
npm --prefix frontend install
npm --prefix backend install
```

### 2. Run Frontend (Standalone `localStorage` Mode)
```bash
npm run dev:frontend
```
Opens at `http://localhost:5173`. All 4 demo members (`SAURAV KUMAR`, `Maya Lin`, `Liam O'Connor`, `Sofia Alvarez`), 14 skill offers, bookings, ledger transactions, and ratings persist automatically in `localStorage`. Use **Reset Demo** in the header anytime to restore the original sample dataset.

### 3. Run Backend + MongoDB Atlas (Optional Full-Stack Mode)
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your MONGODB_URI and CORS_ORIGIN=http://localhost:5173
npm --prefix backend run seed
npm run dev:backend
```
Then configure `frontend/.env`:
```env
VITE_API_URL=http://localhost:5001/api
```
Restart `npm run dev:frontend`.

---

## Running Tests

```bash
# Run frontend domain, ledger, and localStorage persistence unit tests
npm run test:engine

# Run backend Express REST API integration tests
NODE_ENV=test npm run test:backend

# Build production frontend bundle
npm run build
```

---

## GitHub Push Instructions

```bash
git init
git add .
git commit -m "Build SkillSwap peer skill exchange and time-credit platform"
git branch -M main
git remote add origin https://github.com/<your-username>/skillswap.git
git push -u origin main
```

---

## Deployment Instructions

### Frontend on Vercel
1. Import your GitHub repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
4. `frontend/vercel.json` is already configured for SPA client-side routing.
5. (Optional) Add environment variable `VITE_API_URL=https://<your-render-service>.onrender.com/api` if connecting to the deployed backend; leave unset to run in standalone `localStorage` mode.

### Backend on Render + MongoDB Atlas
1. Create a free MongoDB Atlas cluster and copy the connection string.
2. Create a Render Web Service from `render.yaml` (or set **Root Directory** to `backend`, build `npm install`, start `npm start`).
3. Set Render environment variables:
   - `MONGODB_URI`: your Atlas connection string
   - `CORS_ORIGIN`: your Vercel frontend URL (e.g., `https://skillswap.vercel.app`)
4. Seed Atlas once via `npm --prefix backend run seed` (or trigger `POST /api/demo/reset`).

---

## Known Limitations
- **Demo Authentication:** Uses a header member-switcher across 4 demo student accounts (`SAURAV KUMAR`, `Maya Lin`, `Liam O'Connor`, `Sofia Alvarez`) rather than password/OAuth authentication as specified in the demo requirements.
- **Standalone Persistence:** When `VITE_API_URL` is not set, persistence uses browser `localStorage` (per-browser, single-device).
- **Live Hosting:** The application is packaged and tested locally; you will need to push to GitHub and connect your Vercel/Render/Atlas accounts to obtain your live deployment URL.
