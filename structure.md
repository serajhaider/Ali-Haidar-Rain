# Project Structure

dr-ali-haidar-portfolio
├── docs
│   ├── CHATBOT_PDF_REPORT.md
│   └── chatbot-page-manifest.json
├── public
│   ├── images
│   │   ├── chatbot
│   │   │   └── Ali-Assistant.svg
│   │   ├── ali.png
│   │   ├── doctor-ali.jpg
│   │   └── doctor-avatar-pointing.png
│   ├── _redirects
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── scripts
│   └── chat
│       ├── eval
│       │   ├── eval-results-1797956816029.json
│       │   ├── eval-results-1797956856769.json
│       │   ├── eval-results-1797956930133.json
│       │   ├── eval-results-1797956966770.json
│       │   ├── eval-results-1797956992131.json
│       │   ├── eval-results-1797957183208.json
│       │   ├── eval-results-1797996985449.json
│       │   ├── eval-results-1798001427027.json
│       │   ├── eval-results-1798002412823.json
│       │   └── evaluate.mjs
│       ├── tests
│       │   ├── debug-lang.mjs
│       │   ├── debug-lang2.mjs
│       │   └── pipeline.test.mjs
│       ├── index-pdf.mjs
│       ├── ocr-cache.json
│       ├── package.json
│       ├── review-overrides.json
│       └── validate-index.mjs
├── src
│   ├── components
│   │   ├── chat
│   │   │   ├── AssistantMascot.tsx
│   │   │   ├── chatSafety.ts
│   │   │   ├── chatTranslations.ts
│   │   │   └── ChatWidget.tsx
│   │   ├── common
│   │   │   ├── DoctorPhoto.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── MedicalDisclaimer.tsx
│   │   │   └── Navbar.tsx
│   │   ├── home
│   │   │   ├── AboutPreview.tsx
│   │   │   ├── AppointmentCTA.tsx
│   │   │   ├── ArticlePreview.tsx
│   │   │   ├── ExperiencePreview.tsx
│   │   │   ├── HeroSection.tsx
│   │   │   ├── HeroVisual.tsx
│   │   │   └── QuickStats.tsx
│   │   └── motion
│   │       ├── Reveal.tsx
│   │       └── TiltCard.tsx
│   ├── context
│   │   └── AuthContext.tsx
│   ├── hooks
│   │   └── useAuth.ts
│   ├── layouts
│   │   ├── AdminLayout.tsx
│   │   └── RootLayout.tsx
│   ├── lib
│   │   ├── constants.ts
│   │   └── supabase.ts
│   ├── pages
│   │   ├── admin
│   │   │   ├── AdminAppointmentsPage.tsx
│   │   │   ├── AdminArticlesPage.tsx
│   │   │   ├── AdminDashboardPage.tsx
│   │   │   ├── AdminLoginPage.tsx
│   │   │   └── AdminMessagesPage.tsx
│   │   ├── auth
│   │   │   ├── AuthCallbackPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   └── OtpPage.tsx
│   │   ├── profile
│   │   │   ├── CreateProfilePage.tsx
│   │   │   └── ProfilePage.tsx
│   │   ├── AboutPage.tsx
│   │   ├── AppointmentPage.tsx
│   │   ├── ArticleDetailPage.tsx
│   │   ├── ArticlesPage.tsx
│   │   ├── ContactPage.tsx
│   │   ├── ExperiencePage.tsx
│   │   ├── HomePage.tsx
│   │   ├── NotFoundPage.tsx
│   │   └── PrivacyPage.tsx
│   ├── services
│   │   ├── appointmentService.ts
│   │   ├── articleService.ts
│   │   ├── authService.ts
│   │   ├── chatService.ts
│   │   ├── emailService.ts
│   │   └── messageService.ts
│   ├── styles
│   │   ├── index.css
│   │   └── variables.css
│   ├── types
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── supabase
│   ├── .temp
│   │   ├── cli-latest
│   │   ├── gotrue-version
│   │   ├── linked-project.json
│   │   ├── pooler-url
│   │   ├── postgres-version
│   │   ├── project-ref
│   │   ├── rest-version
│   │   ├── storage-migration
│   │   └── storage-version
│   ├── functions
│   │   ├── chat
│   │   │   ├── corpus.ts
│   │   │   ├── i18n.ts
│   │   │   ├── index.ts
│   │   │   ├── pipeline.ts
│   │   │   ├── retrieval.ts
│   │   │   ├── safety.ts
│   │   │   └── site-corpus.ts
│   │   ├── check-email
│   │   │   └── index.ts
│   │   └── send-notification
│   │       └── index.ts
│   └── schema.sql
├── .env
├── .env.example
├── .env.local
├── .gitignore
├── ali.png
├── IMG_7225.JPG.jpeg
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── standard-treatment-protocol-of-emergency-health-service-package (1).pdf
├── tsconfig.json
├── tsconfig.node.json
├── tsconfig.tsbuildinfo
└── vite.config.ts
