# Dynamic Glassmorphism Portfolio & Admin CMS (React + Express + MongoDB)

A modern, database-driven personal portfolio featuring an **obsidian glassmorphism design** (inspired by studio editorial aesthetics with `#E8602E` burnt-orange accents, Dark & Light modes, full-width frosted blur navbar, corner-handle `SelectionBox` typography, macOS window-frame project cards, and smooth Framer Motion animations) paired with a **private, JWT-authenticated Admin CMS** backed by **MongoDB**.

> **Zero hardcoded personal data in React:** All public portfolio content is loaded live from MongoDB via the Express REST API and managed completely through `/admin`.

---

## Features

### Public Portfolio (`/`)
- **Frosted blur sticky navigation bar** — scroll-direction aware, scroll progress hairline, active-section indicator, Dark/Light toggle, and responsive mobile drawer.
- **Hero** — animated role switcher, glowing orange CTA, dynamic PDF resume download, social links, portrait frame, and highlight bento strip.
- **Sections** — About, Skills (category filters + proficiency bars), Experience (timeline), Projects (macOS window cards + Featured filter + `/projects/:slug` case study page), Education, Certifications (image lightbox), Contact form (Zod-validated, insert-only to MongoDB), and oversized hollow-stroked footer.
- **Dynamic SEO & Resilience** — live document title/meta/OG tags from `site_settings`, glass loading skeletons, graceful empty states, keyboard `Escape` modal dismissal, skip-to-content link, and `prefers-reduced-motion` support.

### Private Admin Dashboard (`/admin`)
- **Secure Authentication (`/admin/login`)** — `bcryptjs` password hashing + `httpOnly` JWT cookie, rate-limited login, automatic `401` session-expiry redirect, and **no public signup**.
- **Dashboard Overview** — KPI stat cards + **Recharts** visualizations (*Skills by Category* bar chart & *Project Status* donut chart) + recent projects & messages.
- **12 Management Modules (Full CRUD)** — Profile, About (+ dynamic stats builder), Skills, Projects (draft/publish toggle, featured flag, thumbnail uploader, auto-slug), Experience, Education, Certifications (image/PDF uploader), Resume Manager (PDF replacement), Contact Messages Inbox (read/unread, reply shortcut, delete), Social Links (`https://`, `http://`, `mailto:`), Website & SEO Settings, and **Live Draft Preview (`/preview`)**.
- **Instant Sync** — every admin save automatically invalidates both the admin and public TanStack Query caches (and refetches on window focus).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS v4 |
| Motion & Icons | Framer Motion, Lucide React (+ crisp inline brand SVGs) |
| Data & Forms | TanStack Query, React Hook Form, Zod |
| Charts | Recharts (lazy-loaded only inside `/admin`) |
| Backend | Node.js (20.19+ / 22 LTS), Express 5, TypeScript |
| Database | MongoDB (Atlas or local) via Mongoose |
| Auth & Uploads | `bcryptjs`, `jsonwebtoken` (`httpOnly` cookie), Multer v2 |
| Security | Helmet, CORS allowlist, `express-rate-limit`, Zod validation |

---

## Folder Structure

```text
portfolio/
├── public/                 # Favicon & static assets
├── src/
│   ├── components/
│   │   ├── admin/          # AdminLayout, AdminUI primitives, FileUploader
│   │   ├── common/         # GlassCard, SelectionBox, SectionHeading, Skeleton, EmptyState, ErrorBoundary
│   │   ├── layout/         # PublicNavbar (frosted blur), PublicFooter, ThemeToggle
│   │   └── portfolio/      # Hero, About, Skills, Experience, Projects, Education, Certifications, Contact
│   ├── context/            # AuthContext, ThemeContext, ToastContext
│   ├── hooks/              # usePortfolioData, useInvalidatePortfolio, useActiveSection, useSEO
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── ProjectDetail.tsx
│   │   ├── NotFound.tsx
│   │   └── admin/          # Login + lazy-loaded Dashboard & all 11 managers
│   ├── routes/             # AppRoutes, ProtectedRoute
│   ├── services/           # apiClient, authService, profileService, projectService, contentService, messageService, adminService
│   ├── styles/             # index.css (Tailwind v4 + glass/theme tokens)
│   ├── types/              # portfolio.ts, admin.ts
│   └── utils/              # validators.ts, formatters.ts, icons.tsx, adminHelpers.ts
├── server/
│   ├── src/
│   │   ├── config/         # env.ts, db.ts
│   │   ├── middleware/     # auth.ts, upload.ts, errorHandler.ts
│   │   ├── models/         # index.ts (11 Mongoose collections)
│   │   ├── routes/         # publicRoutes.ts, authRoutes.ts, adminRoutes.ts
│   │   ├── scripts/        # seedAdmin.ts, seedSampleData.ts
│   │   ├── utils/          # validators.ts
│   │   └── index.ts
│   ├── .env.example
│   └── render.yaml
├── .env.example
├── netlify.toml
├── vercel.json
└── package.json
```

---

## Requirements

- **Node.js `20.19+` or `22 LTS`** (required by Vite 8 / Rolldown).

---

## Local Setup (Windows PowerShell / macOS / Linux)

### 1. Configure Backend (`server/.env`)
```bash
cd portfolio/server
cp .env.example .env
```
Edit `server/.env` (never commit `.env` to Git):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/portfolio?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
JWT_SECRET=<long-random-secret-32+-chars>
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=<strong-password-min-8-chars>
ADMIN_NAME=Your Name
```

> **MongoDB Atlas Tips:**
> - Remove `<` and `>` around your password.
> - URL-encode special characters in passwords (`@` → `%40`, `#` → `%23`), or use alphanumeric characters.
> - Whitelist your IP in **Atlas → Network Access**.

### 2. Install, Seed & Start Backend (Terminal 1)
```bash
cd portfolio/server
npm install
npm run seed:admin   # creates/updates your sole admin account
npm run seed:sample  # optional: populates portfolio content into MongoDB (idempotent)
npm run dev          # starts API on http://localhost:5000
```
Verify health: `http://localhost:5000/api/health` → `{"status":"ok","database":"connected"}`.

### 3. Install & Start Frontend (Terminal 2)
```bash
cd portfolio
npm install
npm run dev          # starts UI on http://localhost:5173
```
*(In dev mode, Vite proxies `/api` and `/uploads` to `http://127.0.0.1:5000`, so no frontend `.env` is required locally.)*

### 4. URLs
- **Public Portfolio:** `http://localhost:5173`
- **Admin Login:** `http://localhost:5173/admin/login`
- **Admin Dashboard:** `http://localhost:5173/admin`
- **Draft Preview (authenticated):** `http://localhost:5173/preview`

---

## Production Build & Checks

```bash
# Frontend
npm run build        # runs tsc -b && vite build -> dist/
npm run lint         # runs eslint .

# Backend
npm --prefix server run build   # compiles TypeScript -> server/dist/
npm --prefix server start       # runs compiled Node server
```

---

## Deployment

### 1. Backend API (Render / Railway / VPS)
Deploy `server/` using the included [server/render.yaml](server/render.yaml) blueprint (or any Node 22 host):
- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Environment variables:**
  - `NODE_ENV=production`
  - `MONGODB_URI` (Atlas URI)
  - `JWT_SECRET` (32+ char random string)
  - `CLIENT_URL` (your deployed Vercel/Netlify origin, e.g. `https://jatinhasiwal.in`)
  - `PUBLIC_BASE_URL` (your deployed API origin, e.g. `https://portfolio-api.onrender.com`)
- Run `npm run seed:admin` once in the server shell to create your admin login.

> **Production File Uploads Note:** Ephemeral container disks reset on redeploy. For permanent uploads on free serverless/PaaS tiers, either attach a persistent disk for `server/uploads` or paste external HTTPS image/PDF URLs (e.g., Cloudinary/S3/Google Drive) directly inside the Admin Panel fields.

### 2. Frontend (Vercel or Netlify)
Both [vercel.json](vercel.json) and [netlify.toml](netlify.toml) are included with SPA fallback routes and security/cache headers.
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variable:** `VITE_API_URL=https://your-api-domain.com/api`

---

## Security Checklist
- [x] `server/.env` and `server/uploads/` ignored in [.gitignore](.gitignore)
- [x] Passwords hashed with `bcryptjs` (cost factor 12)
- [x] Admin JWT stored in `httpOnly` cookie (`secure` & `sameSite: 'none'` in production)
- [x] No public admin registration route exists
- [x] Every `/api/admin/*` route enforced by `requireAdmin` middleware verifying MongoDB role
- [x] Rate limiting on `/api/auth/login` and `POST /api/messages`
- [x] Public visitors cannot read `messages` or unpublished draft documents
- [x] Multer v2 MIME/size limits + path-traversal-safe file deletion
- [x] Safe URL validation (`https:`, `http:`, `mailto:`, and same-origin `/uploads/...`)
