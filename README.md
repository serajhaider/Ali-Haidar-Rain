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
- **Target Custom Nepali Domain:** `dralirain.com.np`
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
- **Authentication:** Supabase Auth (Email & Password, public registration disabled)
- **Email Notifications:** EmailJS Browser SDK (Optional, with graceful fallback)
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
│   ├── 404.html                # GitHub Pages SPA redirect fallback script
│   ├── CNAME                   # Custom domain pointer (dralirain.com.np)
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
│   │   ├── emailService.ts               # EmailJS notification integration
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
VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
VITE_DOCTOR_EMAIL=contact@dralirain.com.np
VITE_SITE_URL=https://dralirain.com.np
```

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

### Step 3: Create the Doctor Admin Account
1. In the Supabase Dashboard, navigate to **Authentication** -> **Users**.
2. Click **Add User** -> **Create User**.
3. Enter the doctor's administrative email (e.g., `admin@dralirain.com.np`) and a strong password.
4. Toggle **Auto Confirm User?** to `ON` so no email confirmation is required.
5. In **Authentication** -> **Providers** -> **Email**, ensure that **"Allow new users to sign up"** is **DISABLED** to prevent unauthorized registration.

### Step 4: Retrieve API Keys
1. Navigate to **Project Settings** -> **API**.
2. Copy the **Project URL** -> paste as `VITE_SUPABASE_URL`.
3. Copy the **anon / public** key -> paste as `VITE_SUPABASE_ANON_KEY`.
> ⚠️ **Security Warning:** Never expose the `service_role` secret key on the frontend. The application uses only the `anon` public key protected by Supabase Row Level Security.

---

## 7. EmailJS Configuration (Optional)

EmailJS delivers instant email notifications to the doctor whenever an appointment enquiry or contact form is submitted.

1. Sign up for a free account at [EmailJS](https://www.emailjs.com/).
2. In **Email Services**, connect your personal or clinic email provider (e.g. Gmail). Copy the **Service ID**.
3. In **Email Templates**, create a new template with variables:
   - `{{patient_name}}`, `{{patient_email}}`, `{{patient_phone}}`, `{{preferred_date}}`, `{{preferred_time}}`, `{{reason}}`, `{{patient_message}}`, `{{submission_time}}`.
4. Copy the **Template ID**.
5. Go to **Account** -> **API Keys** and copy your **Public Key**.
6. Add these to your `.env` or GitHub Secrets:
   ```env
   VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
   VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxx
   VITE_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxxx
   ```
> If EmailJS is not configured, the website gracefully continues to function, persisting submissions safely to Supabase without errors.

---

## 8. Custom Nepali Domain (`.com.np`) Setup Guide

Nepali individuals and businesses can register `.com.np` domains **100% free of charge** through the official Mercantile Communications registrar.

### Step 1: Register Your Free `.com.np` Domain
1. Visit [register.com.np](https://register.com.np/).
2. Search for your preferred domain matching the doctor's legal name, e.g., `dralirain.com.np` or `alihajdarrain.com.np`.
3. Create an account and submit the required verification document:
   - A scanned copy of the doctor's Nepali Citizenship Certificate (Nagarikta) or Passport.
   - An application cover letter requesting the domain for personal medical practice.
4. Approval typically takes 1 to 2 business days.

### Step 2: Configure DNS Records for GitHub Pages
In your DNS management dashboard (e.g., via Cloudflare, FreeDNS, or your DNS provider's nameservers):

1. **Apex Domain (`dralirain.com.np`):**
   Add four `A` records pointing to GitHub Pages IP addresses:
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`

2. **Subdomain (`www.dralirain.com.np`):**
   Add a `CNAME` record:
   - Name: `www`
   - Target: `<your-github-username>.github.io`

### Step 3: CNAME File
The file `public/CNAME` in this repository already contains:
```
dralirain.com.np
```
*(If your approved domain differs, update this single line to match your exact domain).*

---

## 9. GitHub Actions & GitHub Pages Deployment

### Step 1: Initialize Git and Push to GitHub
1. Create a new empty repository on [GitHub](https://github.com/new), for example: `dr-ali-haidar-portfolio`.
2. Push this codebase to your GitHub repository:
   ```bash
   git add .
   git commit -m "Initial commit: Production Doctor Portfolio for Dr. Ali Haidar Rain"
   git branch -M main
   git remote add origin https://github.com/<your-username>/dr-ali-haidar-portfolio.git
   git push -u origin main
   ```

### Step 2: Configure GitHub Repository Secrets
1. In your GitHub repository, navigate to **Settings** -> **Secrets and variables** -> **Actions**.
2. Click **New repository secret** and add the following keys:
   - `VITE_SUPABASE_URL`: Your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase Anon Public Key
   - `VITE_EMAILJS_SERVICE_ID`: (Optional) Your EmailJS Service ID
   - `VITE_EMAILJS_TEMPLATE_ID`: (Optional) Your EmailJS Template ID
   - `VITE_EMAILJS_PUBLIC_KEY`: (Optional) Your EmailJS Public Key
   - `VITE_DOCTOR_EMAIL`: `contact@dralirain.com.np`
   - `VITE_SITE_URL`: `https://dralirain.com.np`

### Step 3: Enable GitHub Pages
1. Go to **Settings** -> **Pages**.
2. Under **Build and deployment** -> **Source**, select **GitHub Actions**.
3. Under **Custom domain**, enter `dralirain.com.np` and click **Save**.
4. Check **Enforce HTTPS** (this becomes available once DNS records have propagated and GitHub provisions the free Let's Encrypt SSL certificate).

### Step 4: Automatic Deployment
Every time you push changes to the `main` branch, the GitHub Actions workflow (`.github/workflows/deploy.yml`) will automatically:
1. Checkout the repository
2. Install dependencies with `npm ci`
3. Inject the production secrets
4. Run `npm run build`
5. Deploy the bundle directly to GitHub Pages.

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

