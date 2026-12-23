# Learn With Sarthak

AI-powered learning platform for India — AI teachers that explain every concept with everyday examples, in **English, Hinglish or Hindi**.
Founded by **Sarthak Vijayvargiya**.

| Layer     | Tech                                                                   |
| --------- | ---------------------------------------------------------------------- |
| Frontend  | Next.js 14 (App Router) · React 18 · TypeScript · CSS · Framer Motion  |
| Backend   | Node.js · Express · Zod validation · JWT auth · Helmet · rate limiting |
| Database  | MongoDB · Mongoose                                                     |
| Payments  | Razorpay (UPI, cards) — with a mock mode for local testing             |

---

## Folder structure

```
learn-with-sarthak/
├── docker-compose.yml          # Local MongoDB in one command
├── client/                     # Next.js website + web app
│   ├── public/images/          # logo-mark.png, logo-full.png, founder.jpg
│   ├── public/videos/          # your lesson videos (see README inside)
│   └── src/
│       ├── app/                # Pages (App Router)
│       │   ├── page.tsx        #   /            Landing page
│       │   ├── about/          #   /about       About + Founder
│       │   ├── login/          #   /login       Google + Phone OTP
│       │   ├── onboarding/     #   /onboarding  Category → language & teacher
│       │   ├── chat/           #   /chat        AI teacher chat room
│       │   ├── quiz/           #   /quiz        5-minute practice quiz
│       │   ├── dashboard/      #   /dashboard   Streak, XP, weekly progress, reminders
│       │   ├── layout.tsx      #   Root layout (Navbar, Footer, providers)
│       │   └── globals.css     #   Design tokens, buttons, shimmer & shine effects
│       ├── components/         # Navbar, Footer, PaywallModal, Reveal (animations),
│       │                       # SpotlightCard, Confetti, VideoLesson, Icons, Logo…
│       ├── context/            # AppProvider: session, usage, paywall
│       └── lib/                # api.ts (typed API client), constants.ts
└── server/                     # Express REST API
    └── src/
        ├── index.js            # Starts the server
        ├── app.js              # Express app: security, CORS, routes, errors
        ├── config/             # env.js (validated settings), db.js
        ├── models/             # User, Otp, ChatMessage, Quiz, QuizAttempt, Activity, Payment
        ├── controllers/        # auth, user, chat, quiz, dashboard, payment
        ├── routes/index.js     # All /api routes + Zod schemas + rate limits
        ├── services/           # ai, otp, payment, progress (XP & streaks)
        ├── middleware/         # auth (JWT), validate (Zod), error handler
        ├── utils/              # ApiError, asyncHandler, dates (IST days)
        └── seed/               # Starter quiz content + seed script
```

---

## Run it on your computer

**Requirements:** Node.js 18.17 or newer, and MongoDB (local, Docker, or a free MongoDB Atlas cluster).

### 1. Start MongoDB

With Docker:

```bash
docker compose up -d
```

Or create a free cluster on MongoDB Atlas and copy its connection string.

### 2. Start the API

```bash
cd server
cp .env.example .env        # then edit .env (MONGODB_URI, JWT_SECRET…)
npm install
npm run seed                # adds the starter "Inflation" quiz
npm run dev                 # → http://localhost:5000/api/health
```

### 3. Start the website

```bash
cd client
cp .env.example .env.local
npm install
npm run dev                 # → http://localhost:3000
```

### 4. Try it

1. Open http://localhost:3000 → **Start Free Demo**.
2. Log in with any 10-digit mobile number. In development the OTP is shown on screen and printed in the server terminal.
3. Pick a category, a teaching language and a teacher.
4. Ask doubts in the chat, take the quiz, check the dashboard.
5. Click **Upgrade** → **Pay ₹999** — in development this simulates a successful payment (mock mode).

---

## Features

- **Landing & About pages** — word-by-word headline animation, shimmering brand text, shine sweeps on buttons, scroll-reveal sections, parallax hero, floating cards, cursor spotlight on cards, infinite exam marquee.
- **Auth** — Phone OTP (hashed, expiring, attempt-limited, rate-limited) and Google Sign-In (ID token verified on the server). JWT sessions.
- **Onboarding** — category, teaching language (English / Hinglish / हिंदी) and teacher style.
- **AI teacher chat** — persona + language aware; quick actions (*Give an example*, *Short summary*, *Take a 5-min quiz*); voice input via the browser's speech recognition; typing indicator; **15 free doubts per day** (resets at midnight IST), enforced on the server.
- **Video lessons** — one card per lesson, plays the file for the learner's current language.
- **Quiz** — per-question timer, instant feedback with the correct logic, server-side grading, XP and streaks, confetti.
- **Dashboard** — streak, XP & level, weekly study minutes vs goal, weak topics (from real quiz accuracy), reminder settings with live preview.
- **Paywall** — Free vs Pro comparison; Razorpay checkout with server-side signature verification; plan extends by one year.

---

## Going live — checklist

| Item | Where |
| --- | --- |
| Strong `JWT_SECRET` and `NODE_ENV=production` | `server/.env` |
| Production MongoDB (e.g. Atlas) | `MONGODB_URI` |
| SMS provider for OTPs (MSG91, Twilio, Gupshup…) | `server/src/services/otp.service.js` → `deliverSms()` |
| Google Sign-In client ID | `GOOGLE_CLIENT_ID` (server) and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (client) |
| AI provider (any OpenAI-compatible chat API) | `AI_API_URL`, `AI_API_KEY`, `AI_MODEL` — without these, the chat uses demo replies |
| Razorpay live keys; set `PAYMENTS_MOCK=false` | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` |
| Lesson videos | `client/public/videos/<slug>-<language>.mp4` (or a CDN) |
| WhatsApp / push reminder sending | Reminder settings are saved per user; add a scheduled job (e.g. node-cron + WhatsApp Business API) to send them |
| Frontend and API URLs | `CLIENT_URL` (server), `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL` (client) |
| Founder's note on the About page | `client/src/app/about/page.tsx` |

**Suggested hosting:** frontend on Vercel, API on Render / Railway / a VPS, database on MongoDB Atlas.

---

## API reference (all under `/api`)

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | – | Health check |
| POST | `/auth/otp/send` | – | Send OTP `{ phone }` |
| POST | `/auth/otp/verify` | – | Verify OTP `{ phone, code }` → `{ token, user }` |
| POST | `/auth/google` | – | Google sign-in `{ credential }` → `{ token, user }` |
| GET / PATCH | `/me` | ✓ | Profile, onboarding & reminder settings |
| GET / POST | `/chat` | ✓ | Chat history / ask a doubt `{ message, kind, language }` |
| GET | `/quizzes`, `/quizzes/:slug` | ✓ | List / get quiz (answers hidden) |
| POST | `/quizzes/:slug/check` | ✓ | Instant feedback for one answer |
| POST | `/quizzes/:slug/submit` | ✓ | Grade attempt, award XP, update streak |
| GET | `/dashboard` | ✓ | Streak, XP, week, weak topics |
| GET | `/payments/config` | – | Payment mode & price |
| POST | `/payments/order` | ✓ | Create Razorpay order |
| POST | `/payments/verify` | ✓ | Verify payment & activate Pro |

© Learn With Sarthak
