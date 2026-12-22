# Dr. Ali Haidar Rain | Professional Medical Doctor Portfolio

A production-ready, full-stack medical portfolio and appointment enquiry website built for **Dr. Ali Haidar Rain** (MBBS, National Medical College, Nepal). Designed with a modern, trustworthy medical aesthetic, Supabase PostgreSQL backend, protected administrative dashboard, and automated GitHub Pages deployment for free-tier Nepali custom domain hosting (`.com.np`).

---

## 1. Doctor Information & Professional Credentials

- **Name:** Dr. Ali Haidar Rain
- **Medical Degree:** Bachelor of Medicine, Bachelor of Surgery (MBBS)
- **Medical College:** National Medical College, Nepal
- **Nepal Medical Council (NMC) No.:** 37397
- **Current / Recent Hospital Affiliation:** Palata Basic Hospital, Kalikot (2 Years)
- **Clinical Practice Experience:** 18 Months of Clinical Experience
- **Profession:** Medical Doctor
- **Country:** Nepal
- **Target Custom Nepali Domain:** `alihaidarrain.com.np`
- **Real Portrait Photograph Location:** `public/images/doctor-ali.jpg`

> **Medical Disclaimer & Ethical Compliance:** In strict adherence to medical ethics and Nepal Medical Council (NMC) regulations, this platform does not fabricate qualifications, sub-specialty designations, or unverified affiliations. Clear placeholders (e.g. `[NMC Reg. No. - Pending Update]`, `[Affiliated Healthcare Facility]`) are employed until official verification documents are uploaded.

---

## 2. Technology Stack

- **Frontend Framework:** React 18 with TypeScript
- **Bundler & Build Tool:** Vite
- **Styling:** Modern modular CSS with CSS Custom Properties (Design Tokens), responsive flexbox/grid, and smooth transitions
- **Routing:** React Router v6 (with SPA 404 fallback routing for GitHub Pages)
- **Icons:** Lucide React
- **Backend & Database:** Supabase (PostgreSQL with Row Level Security)
- **Authentication:** Supabase Auth native email OTP + Google OAuth, with RLS enforced by `public.is_admin()`
- **Email Notifications:** Server-side Supabase Edge Function (`send-notification`) with Resend (optional, with graceful fallback)
- **Chat Assistant:** Server-side Supabase Edge Function (`chat`) with BM25 retrieval over website content and the 298-page Nepal MoHP emergency care protocol PDF, plus an OpenAI-compatible LLM (see `docs/CHATBOT_PDF_REPORT.md`)
- **Hosting:** GitHub Pages (Automated via GitHub Actions CI/CD)
- **Domain:** Custom Nepali Domain (`.com.np`)

---

## 3. Project Architecture & File Tree

```
dr-ali-haidar-portfolio/
├── .github/
│   └── workflows/
│       └── deploy.yml          # Automated GitHub Pages build & deploy workflow
├── public/
│   ├── _redirects              # Cloudflare Pages SPA fallback redirect rules
│   ├── favicon.svg             # Medical emblem vector icon
│   ├── robots.txt              # Search engine crawling rules & sitemap pointer
│   ├── sitemap.xml             # XML sitemap for SEO discovery
│   └── images/
│       └── doctor-ali.jpg      # Authentic portrait photograph of Dr. Ali Haidar
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── DoctorPhoto.tsx         # Responsive doctor portrait with fallback
│   │   │   ├── Footer.tsx              # Trust footer with disclaimers & emergency notice
│   │   │   ├── LoadingSpinner.tsx      # Medical themed loading spinner
│   │   │   ├── MedicalDisclaimer.tsx   # Standardized health advisory callout
│   │   │   └── Navbar.tsx              # Responsive top navigation with mobile menu
│   │   └── home/
│   │       ├── AboutPreview.tsx        # Homepage biography preview
│   │       ├── AppointmentCTA.tsx      # Homepage appointment enquiry CTA
│   │       ├── ArticlePreview.tsx      # Homepage latest medical articles preview
│   │       ├── ExperiencePreview.tsx   # Homepage clinical experience preview
│   │       ├── HeroSection.tsx         # Hero banner with doctor portrait & badges
│   │       └── QuickStats.tsx          # Key metrics (1.5+ yrs, MBBS, NMC Nepal)
│   ├── context/
│   │   └── AuthContext.tsx             # Supabase Auth provider & demo state handler
│   ├── hooks/
│   │   └── useAuth.ts                  # React hook for authentication
│   ├── layouts/
│   │   ├── AdminLayout.tsx             # Protected admin shell with sidebar
│   │   └── RootLayout.tsx              # Public website shell (Navbar + Content + Footer)
│   ├── lib/
│   │   ├── constants.ts                # Verified doctor data, values, time slots
│   │   └── supabase.ts                 # Supabase client initializer & config helper
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── AdminAppointmentsPage.tsx # Appointment status review & management
│   │   │   ├── AdminArticlesPage.tsx     # Article creation, editor & publish toggle
│   │   │   ├── AdminDashboardPage.tsx    # Metrics, metrics cards & recent activity
│   │   │   ├── AdminLoginPage.tsx        # Secure authentication screen
│   │   │   └── AdminMessagesPage.tsx     # Contact message inbox & reader
│   │   ├── AboutPage.tsx                 # Full biography, values & qualifications
│   │   ├── AppointmentPage.tsx           # Appointment enquiry form with validation
│   │   ├── ArticleDetailPage.tsx         # Health article reader with markdown support
│   │   ├── ArticlesPage.tsx              # Article directory with category filters & search
│   │   ├── ContactPage.tsx               # Contact form & clinic address placeholders
│   │   ├── ExperiencePage.tsx            # Clinical timeline & internship details
│   │   ├── HomePage.tsx                  # Public homepage
│   │   └── NotFoundPage.tsx              # 404 error page
│   ├── services/
│   │   ├── appointmentService.ts         # Appointment API (Supabase + local demo mode)
│   │   ├── articleService.ts             # Articles API & seed data
│   │   ├── emailService.ts               # Invokes server-side notification Edge Function
│   │   └── messageService.ts             # Contact messages API
│   ├── styles/
│   │   ├── index.css                     # Global styles, layout, reset & typography
│   │   └── variables.css                 # Medical color palette & design tokens
│   ├── types/
│   │   └── index.ts                      # TypeScript interfaces & types
│   ├── App.tsx                           # Root router & route guards
│   ├── main.tsx                          # React DOM mount point
│   └── vite-env.d.ts                     # Vite environment type declarations
├── supabase/
│   └── schema.sql              # Production PostgreSQL schema, RLS policies, triggers
├── .env.example                # Example environment variables
├── index.html                  # HTML5 entry with SEO tags, JSON-LD schema & SPA script
├── package.json                # Project dependencies and npm scripts
├── tsconfig.json               # TypeScript configuration
├── tsconfig.node.json          # Vite node TypeScript configuration
└── vite.config.ts              # Vite bundler configuration with manual chunks
```

---

## 4. Local Development Setup

### Prerequisites
- Node.js version 18 or higher (Node 20+ recommended)
- npm (comes bundled with Node.js)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment Variables
Copy `.env.example` to create your local `.env`:
```bash
cp .env.example .env
```
Fill in the parameters (or leave blank to automatically run in **Local Demo Mode**):
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
```
Only these two variables belong in the frontend `.env`. Email provider keys, Google
OAuth secrets, and the Supabase service role key are configured as server-side
Supabase Edge Function secrets (see Section 7).

### Step 3: Start the Development Server
```bash
npm run dev
```
The website will start at `http://localhost:3000` (or the next available port).

---

## 5. Production Build

To produce an optimized production bundle:
```bash
npm run build
```
This runs TypeScript checking (`tsc -b`) and bundles all assets into the `dist/` folder with vendor chunk splitting.

To preview the production build locally:
```bash
npm run preview
```

---

## 6. Supabase Database & Auth Setup

### Step 1: Create a Free Supabase Project
1. Visit [Supabase](https://supabase.com/) and create a free account.
2. Click **New Project**, select an organization, name it (e.g. `dr-ali-haidar-portfolio`), and set a strong database password.
3. Select your preferred region (e.g., `Singapore` or `Mumbai` for lowest latency to Nepal).

### Step 2: Execute SQL Schema
1. In the Supabase Dashboard, open **SQL Editor** from the left navigation.
2. Open the file `supabase/schema.sql` from this repository.
3. Copy its entire content into the SQL Editor and click **Run**.
4. This script will automatically create:
   - `appointments` table with status checks and timestamps
   - `messages` table for contact inquiries
   - `articles` table with seed medical education articles
   - Performance indexes on slugs, status, and dates
   - `update_updated_at_column` auto-updating triggers
   - **Row Level Security (RLS)** policies granting public users insert/read access and restricting management to authenticated administrators.

### Step 3: Configure Native Supabase Auth (Email OTP + Google)
1. In **Authentication -> Providers -> Email**, enable Email. Under **Authentication -> Emails -> Templates**, make sure the Magic Link / OTP template includes `{{ .Token }}` so users receive the 6-digit code.
2. In **Authentication -> Providers -> Google**, enable Google and paste the Google Cloud OAuth **Client ID** and **Client Secret** there. Add `https://<your-project-ref>.supabase.co/auth/v1/callback` as an authorized redirect URI in Google Cloud Console.
3. In **Authentication -> URL Configuration**, set the Site URL and add `<your-site-origin>/auth/callback` to Redirect URLs.
4. Sign in once with the doctor's email (or Google) so the profile row is created.
5. Promote that profile to administrator from the SQL Editor (never from the browser):
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'doctor@example.com';
   ```
   Administrator access is then enforced by `public.is_admin()` in RLS policies. The frontend never hardcodes an admin email address.

### Step 4: Retrieve API Keys
1. Navigate to **Project Settings** -> **API**.
2. Copy the **Project URL** -> paste as `VITE_SUPABASE_URL`.
3. Copy the **anon / public** key -> paste as `VITE_SUPABASE_ANON_KEY`.
> ⚠️ **Security Warning:** Never expose the `service_role` secret key on the frontend. The application uses only the `anon` public key protected by Supabase Row Level Security.

---

## 7. Supabase Edge Functions & Server Secrets

Sensitive operations run in Supabase Edge Functions under `supabase/functions/`:

| Function | Purpose | Required secrets |
| --- | --- | --- |
| `check-email` | Returns only `{ exists: boolean }` for login screen routing | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (auto-injected by Supabase) |
| `send-notification` | Sends appointment/contact notification emails via Resend | `RESEND_API_KEY`, `NOTIFICATION_FROM_EMAIL`, `DOCTOR_EMAIL` (plus auto-injected `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) |
| `chat` | Website + PDF-grounded chat assistant (public widget) | `LLM_API_KEY` (required), optional `LLM_MODEL` (default `gpt-4o-mini`) and `LLM_API_URL` (default OpenAI chat completions URL) |

1. Deploy the functions from the project root (Supabase CLI):
   ```bash
   supabase functions deploy check-email
   supabase functions deploy send-notification
   supabase functions deploy chat
   ```
2. Set secrets server-side only:
   ```bash
   supabase secrets set RESEND_API_KEY=re_xxxxxxxxxxxx \
     NOTIFICATION_FROM_EMAIL="Dr. Ali Haidar Portal <notifications@yourdomain>" \
     DOCTOR_EMAIL=doctor@example.com \
     LLM_API_KEY=your-llm-provider-api-key
   ```
   `NOTIFICATION_FROM_EMAIL` must be an address on a domain verified in Resend.
   Optionally set `LLM_MODEL` and `LLM_API_URL` if you use a different OpenAI-compatible provider.
3. `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` belong in **Supabase Dashboard -> Authentication -> Providers -> Google**, not in any `.env` or `VITE_` variable.
4. Never put the service role key, Resend key, Google client secret, or any LLM key in frontend environment variables. Edge Function secrets are never bundled into the browser.

> If `send-notification` is not configured, form submissions are still saved to Supabase; the email notification simply fails gracefully on the server. If `LLM_API_KEY` is not configured, the chat widget shows an unavailable message and points visitors to Contact/Appointment.

### Chat assistant details

- **Grounding:** answers come only from website content plus the attached 298-page Nepal MoHP "Standard Treatment Protocol of Emergency Health Service Package" PDF. The `chat` function retrieves only the top BM25-matched chunks (never the whole PDF) and sends them to the LLM with strict instructions not to diagnose, give personal medical advice, or use outside knowledge. Out-of-scope questions get a fixed reply pointing to Contact/Appointment.
- **PDF extraction:** see `docs/CHATBOT_PDF_REPORT.md` for OCR/vision handling of low-text and image-heavy pages and the list of pages excluded for having no usable content (pages 2, 3, 4, 6, 53, 54, 271, 297, 298).
- **Rate limiting:** requests are limited to 15 per 5 minutes per client IP. The `chat` Edge Function stores only a SHA-256 hash of the IP in `public.chat_rate_limits` (service-role only) via `consume_chat_rate_limit`, with a best-effort in-memory fallback if the database call fails. Re-run `supabase/schema.sql` (Section 12) to create the table/function. For additional protection, you can also add Supabase/Cloudflare gateway limits.
- **History:** chat history is kept in browser memory only for the current page session and is never written to the database. The widget shows its disclaimer each time the panel is opened.

---

## 8. Custom Nepali Domain (`.com.np`) Setup Guide

Nepali individuals and businesses can register `.com.np` domains **100% free of charge** through the official Mercantile Communications registrar.

### Step 1: Register Your Free `.com.np` Domain
1. Visit [register.com.np](https://register.com.np/).
2. Search for your preferred domain matching the doctor's legal name, e.g., `alihaidarrain.com.np`.
3. Create an account and submit the required verification document:
   - A scanned copy of the doctor's Nepali Citizenship Certificate (Nagarikta) or Passport.
   - An application cover letter requesting the domain for personal medical practice.
4. Approval typically takes 1 to 2 business days.

## 8. Cloudflare Pages Deployment & Custom Domain Setup

Deploying via **Cloudflare Pages** provides fast edge delivery and seamless SPA routing.

### Step 1: Connect to Cloudflare Pages
1. Push your repository to GitHub.
2. In Cloudflare Dashboard -> **Workers & Pages** -> **Create application** -> **Pages** -> **Connect to Git**.
3. Select your repository (`dr-ali-haidar-portfolio`) and configure build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`

### Step 2: Configure Environment Variables in Cloudflare Pages
Add the following environment variables in Cloudflare Pages settings:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Step 3: Add Custom Domain (`alihaidarrain.com.np`)
1. In your Cloudflare Pages project, navigate to **Custom domains** -> **Set up a custom domain**.
2. Enter `alihaidarrain.com.np` and follow the prompts to automatically update DNS records and provision SSL certificates.

---

## 10. Single Page Application (SPA) 404 Routing

Because GitHub Pages natively serves static HTML files, refreshing a client-side route like `/about` or `/admin` would ordinarily result in a GitHub 404 error.

This project implements the established redirect technique:
1. When a sub-route is requested, GitHub Pages serves `public/404.html`.
2. `public/404.html` converts the request path into an encoded query string (`/?/about`).
3. `index.html` receives the query, silently restores the URL history via `window.history.replaceState()`, and React Router displays the correct page seamlessly with zero page reload.

---

## 11. Updating Doctor Information & Replacing Placeholders

When official Nepal Medical Council documents or new employment contracts are finalized:

1. **Doctor Photograph:**
   Replace `public/images/doctor-ali.jpg` with any new high-resolution portrait photograph. The application automatically handles aspect-ratio preservation and object positioning via `.doctor-portrait-image`.

2. **Registration Numbers & Hospital Details:**
   Update `src/lib/constants.ts`:
   ```typescript
   export const DOCTOR_INFO: DoctorProfile = {
     name: 'Dr. Ali Haidar Rain',
     qualification: 'MBBS',
     medicalCollege: 'National Medical College, Nepal',
     experienceYears: 'Approximately 1.5 Years',
     profession: 'Medical Doctor',
     country: 'Nepal',
     registrationNumberPlaceholder: 'NMC Reg: 12345', // Replace with official number
     hospitalAffiliationPlaceholder: 'Birgunj Healthcare Hospital', // Replace
     clinicAddressPlaceholder: 'Main Road, Birgunj, Nepal', // Replace
     phonePlaceholder: '+977 9800000000', // Replace
     emailPlaceholder: 'contact@dralirain.com.np',
     consultationHoursPlaceholder: 'Sunday – Friday: 9:00 AM – 5:00 PM (NPT)',
   };
   ```

3. **Experience Timeline:**
   Update the timeline cards in `src/pages/ExperiencePage.tsx`.

---

## 12. Troubleshooting Guide

### 1. Direct page refreshes return 404 on GitHub Pages
- **Solution:** Ensure `public/404.html` is present and that `index.html` contains the SPA history script. Both are pre-configured in this repository.

### 2. Form submission fails with "new row violates row-level security policy"
- **Solution:** Ensure you ran the complete `supabase/schema.sql` script. The script contains the required `INSERT` policy for the `anon` role on `appointments` and `messages`.

### 3. DNS not resolving for the `.com.np` domain
- **Solution:** DNS propagation for `.np` domains can take between 2 to 24 hours. Verify with `nslookup dralirain.com.np` or `dig dralirain.com.np` that the A records point to GitHub's four IP addresses.

### 4. Admin login says "Invalid login credentials"
- **Solution:** In Supabase Auth -> Users, ensure the user email exists and that **Auto Confirm** was enabled. If testing offline, use `admin@dralirain.com.np` (with any password >= 6 characters) or click **Enter Admin Demo Mode**.

---

## 13. License & Copyright

Copyright &copy; 2026 Dr. Ali Haidar Rain. All rights reserved.
Built for professional healthcare consultation and public medical literacy in Nepal.

