-- ==============================================================================
-- DR. ALI HAIDAR RAIN (MBBS) - PORTFOLIO DATABASE SCHEMA
-- Supabase PostgreSQL Schema with Row Level Security (RLS)
-- ==============================================================================
-- SECURITY NOTES
-- 1. Admin authorization is checked ONLY through public.is_admin(), which reads
--    profiles.role = 'admin' for auth.uid(). The frontend never hardcodes an
--    administrator email address.
-- 2. Public users can INSERT appointment enquiries and contact messages, but
--    cannot read, update, or delete them. Only administrators can read/modify
--    patient records.
-- 3. Users can read/update/insert only their own profile. The role column is
--    protected by BOTH an INSERT WITH CHECK and a BEFORE UPDATE trigger.
-- 4. Email OTP sign-in uses Supabase Auth's native email OTP (auth.users +
--    auth.sessions). The former custom public.otp_codes table is removed
--    because its anon SELECT/UPDATE policies exposed live login codes.
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TRIGGER FUNCTION FOR UPDATED_AT
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- ==============================================================================
-- 3. PROFILES TABLE (created first so is_admin() can safely reference it)
-- Stores user profile data for authenticated users.
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name VARCHAR(150),
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    date_of_birth DATE,
    gender VARCHAR(30),
    city VARCHAR(100),
    bio TEXT,
    avatar_url TEXT,
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ------------------------------------------------------------------------------
-- 3a. is_admin() SECURITY DEFINER helper
-- Reads profiles.role = 'admin' for the current JWT user. Because this runs as
-- the function owner (postgres) it bypasses RLS and avoids infinite recursion
-- when profiles policies call it.
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE user_id = auth.uid()
          AND role = 'admin'
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- ------------------------------------------------------------------------------
-- 3b. Protect immutable/privileged profile columns from self-service updates.
-- Any authenticated non-admin who tries to change role, user_id, or email has
-- the attempted change silently reset to the previous value. Service-role and
-- SQL-editor sessions have auth.uid() = NULL and are allowed through.
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.protect_profile_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
        NEW.user_id := OLD.user_id;
        NEW.email := OLD.email;
        IF NEW.role IS DISTINCT FROM OLD.role THEN
            NEW.role := OLD.role;
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_columns ON public.profiles;
CREATE TRIGGER protect_profile_columns
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_profile_columns();

-- Defense-in-depth: replace the table-level UPDATE grant with an explicit column
-- whitelist so role, email, user_id, and timestamps cannot be written by users.
-- The trigger above remains the authoritative guard for any privileged role.
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (full_name, phone, date_of_birth, gender, city, bio, avatar_url, updated_at)
    ON public.profiles TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile; administrators can read all profiles.
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile or admin views all" ON public.profiles;
CREATE POLICY "Users can view own profile or admin views all"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id OR public.is_admin());

-- Users can insert only their own profile and only with role = 'user' (or NULL,
-- which falls back to the column default 'user'). Prevents role self-escalation.
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT
    TO authenticated
    WITH CHECK (
        auth.uid() = user_id
        AND (role = 'user' OR role IS NULL)
    );

-- Users can update only their own profile. Role changes are blocked by the
-- protect_profile_columns trigger above.
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Auto-create profile on new user signup (works for email OTP and Google OAuth)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, email, full_name, avatar_url, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture', NULL),
        'user'
    )
    ON CONFLICT (user_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- 4. APPOINTMENTS TABLE
-- Stores patient appointment enquiry requests.
-- Note: An enquiry does not automatically book an appointment.
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    preferred_date DATE NOT NULL,
    preferred_time VARCHAR(50) NOT NULL,
    reason VARCHAR(255),
    message TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Indexing for appointments
CREATE INDEX IF NOT EXISTS idx_appointments_status ON public.appointments(status);
CREATE INDEX IF NOT EXISTS idx_appointments_preferred_date ON public.appointments(preferred_date);
CREATE INDEX IF NOT EXISTS idx_appointments_created_at ON public.appointments(created_at DESC);

-- Trigger for appointments updated_at
DROP TRIGGER IF EXISTS set_appointments_updated_at ON public.appointments;
CREATE TRIGGER set_appointments_updated_at
    BEFORE UPDATE ON public.appointments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ==============================================================================
-- 5. MESSAGES TABLE
-- Stores contact enquiries from the website contact page.
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Indexing for messages
CREATE INDEX IF NOT EXISTS idx_messages_is_read ON public.messages(is_read);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);

-- Trigger for messages updated_at
DROP TRIGGER IF EXISTS set_messages_updated_at ON public.messages;
CREATE TRIGGER set_messages_updated_at
    BEFORE UPDATE ON public.messages
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ==============================================================================
-- 6. ARTICLES TABLE
-- Medical health education articles published by Dr. Ali Haidar Rain.
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    read_time VARCHAR(50) NOT NULL DEFAULT '4 min read',
    author_name VARCHAR(100) NOT NULL DEFAULT 'Dr. Ali Haidar Rain, MBBS',
    cover_image TEXT,
    is_published BOOLEAN NOT NULL DEFAULT true,
    published_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Indexing for articles
CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_category ON public.articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_is_published ON public.articles(is_published);
CREATE INDEX IF NOT EXISTS idx_articles_published_at ON public.articles(published_at DESC);

-- Trigger for articles updated_at
DROP TRIGGER IF EXISTS set_articles_updated_at ON public.articles;
CREATE TRIGGER set_articles_updated_at
    BEFORE UPDATE ON public.articles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ==============================================================================
-- 7. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- Appointments RLS:
-- 1. Anyone (public anonymous) can insert a pending appointment enquiry.
-- 2. Only administrators (public.is_admin()) can view, update, or delete.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can submit appointment enquiries" ON public.appointments;
CREATE POLICY "Public can submit appointment enquiries"
    ON public.appointments
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (status = 'pending' AND admin_notes IS NULL);

DROP POLICY IF EXISTS "Authenticated admin can view appointments" ON public.appointments;
CREATE POLICY "Authenticated admin can view appointments"
    ON public.appointments
    FOR SELECT
    TO authenticated
    USING (public.is_admin());

DROP POLICY IF EXISTS "Authenticated admin can update appointments" ON public.appointments;
CREATE POLICY "Authenticated admin can update appointments"
    ON public.appointments
    FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Authenticated admin can delete appointments" ON public.appointments;
CREATE POLICY "Authenticated admin can delete appointments"
    ON public.appointments
    FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- Messages RLS:
-- 1. Anyone (public anonymous) can submit a contact message (unread by default).
-- 2. Only administrators can view, mark read, or delete messages.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can submit contact messages" ON public.messages;
CREATE POLICY "Public can submit contact messages"
    ON public.messages
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (is_read = false);

DROP POLICY IF EXISTS "Authenticated admin can view messages" ON public.messages;
CREATE POLICY "Authenticated admin can view messages"
    ON public.messages
    FOR SELECT
    TO authenticated
    USING (public.is_admin());

DROP POLICY IF EXISTS "Authenticated admin can update messages" ON public.messages;
CREATE POLICY "Authenticated admin can update messages"
    ON public.messages
    FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Authenticated admin can delete messages" ON public.messages;
CREATE POLICY "Authenticated admin can delete messages"
    ON public.messages
    FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- Articles RLS:
-- 1. Public can read articles that are marked published.
-- 2. Only administrators can read drafts, create, update, or delete articles.
-- ------------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can read published articles" ON public.articles;
CREATE POLICY "Public can read published articles"
    ON public.articles
    FOR SELECT
    TO anon, authenticated
    USING (is_published = true);

DROP POLICY IF EXISTS "Authenticated admin full access to articles" ON public.articles;
CREATE POLICY "Authenticated admin full access to articles"
    ON public.articles
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ==============================================================================
-- 8. INITIAL SAMPLE ARTICLES (SEED DATA)
-- Evidence-based preventive health education articles relevant to Nepal.
-- ==============================================================================
INSERT INTO public.articles (title, slug, excerpt, content, category, read_time, author_name, is_published)
VALUES
(
    'Understanding Hypertension: Practical Preventive Measures in Daily Life',
    'understanding-hypertension-preventive-measures',
    'High blood pressure is often called a silent condition. Learn evidence-based lifestyle habits and early screening essentials to safeguard cardiovascular wellness.',
    '### What is Hypertension?\n\nHypertension, commonly referred to as high blood pressure, occurs when the force of blood pushing against the walls of blood vessels is consistently too high. In many cases, it exhibits no early warning symptoms, which is why regular health check-ups and routine blood pressure screening are essential.\n\n### Key Preventive Measures\n\n1. **Balanced Nutrition:** Minimize high sodium intake, avoid excessive processed foods, and incorporate fresh green vegetables, whole grains, and potassium-rich fruits into your daily meals.\n2. **Daily Physical Activity:** Aim for at least 30 minutes of moderate aerobic exercise (such as brisk walking) five days a week.\n3. **Stress Management:** Chronic stress elevates adrenaline and cortisol. Regular rest, mindfulness, and healthy sleep schedules foster cardiovascular resilience.\n4. **Routine Screening:** Check your blood pressure regularly, particularly if you have a family history of cardiovascular disease or are above the age of 30.\n\n> **Important Medical Disclaimer:** This article provides general educational information and should never replace formal clinical consultation, diagnostic testing, or prescribed medication regimens from your attending physician.',
    'Preventive Health',
    '4 min read',
    'Dr. Ali Haidar Rain, MBBS',
    true
),
(
    'Seasonal Flu and Viral Illnesses in Nepal: When to Seek Medical Care',
    'seasonal-flu-and-viral-illness-guide',
    'A clinical guide on distinguishing mild seasonal upper respiratory infections from warning signs that require immediate medical attention.',
    '### Seasonal Flu Overview\n\nDuring seasonal transitions and winter months across Nepal, viral upper respiratory infections become frequent. While most viral illnesses resolve with adequate rest, hydration, and symptomatic care, it is crucial to recognize red-flag symptoms.\n\n### Self-Care Basics for Mild Flu\n\n- **Adequate Hydration:** Warm water, clear soups, and oral fluids maintain mucous membrane integrity and prevent dehydration.\n- **Rest:** Physical rest allows the immune system to recover effectively.\n- **Avoid Unprescribed Antibiotics:** Antibiotics target bacterial infections, not viruses. Self-medicating with antibiotics contributes to antibiotic resistance.\n\n### Red-Flag Signs Requiring Medical Care\n\n- High fever persisting for more than 3 to 4 consecutive days.\n- Shortness of breath, chest pain, or wheezing.\n- Severe persistent throat pain or inability to swallow liquids.\n- Lethargy, confusion, or severe dizziness.\n\n> **Medical Disclaimer:** Educational only. Always consult a qualified physician for accurate diagnosis and prescription.',
    'General Medicine',
    '5 min read',
    'Dr. Ali Haidar Rain, MBBS',
    true
),
(
    'Essential Hydration and Electrolyte Balance in Warm Climates',
    'hydration-and-electrolyte-balance-guide',
    'How adequate water intake and electrolyte maintenance support renal health and energy levels, especially in warmer lowland and Terai regions.',
    '### Why Electrolytes Matter\n\nWater makes up roughly 60% of an adult human body. Electrolytes—including sodium, potassium, calcium, and magnesium—facilitate electrical impulses in heart tissue, nerves, and skeletal muscles.\n\n### Practical Hydration Tips\n\n- Do not wait until severe thirst sets in; drink clean water consistently throughout your day.\n- In hot weather or when engaging in active labor, ensure safe mineral and oral rehydration solution (ORS) intake if excessive sweating or fluid loss occurs.\n- Observe urine color: pale straw yellow indicates healthy hydration.\n\n> **Medical Disclaimer:** This article is strictly informational and does not constitute a doctor-patient relationship.',
    'Lifestyle & Wellness',
    '3 min read',
    'Dr. Ali Haidar Rain, MBBS',
    true
)
ON CONFLICT (slug) DO NOTHING;

-- ==============================================================================
-- 9. DEPRECATED CUSTOM OTP TABLE — REMOVED
-- ==============================================================================
-- The app now uses Supabase Auth's native email OTP (signInWithOtp / verifyOtp).
-- Supabase stores and verifies OTPs inside auth.users / auth.one_time_tokens
-- server-side; no public application table is needed.
--
-- The old public.otp_codes table had anon SELECT and UPDATE policies with
-- USING (true), which allowed anyone to read live login codes or reset attempts.
-- Applying this section removes that exposure. OTPs are short-lived and safe
-- to discard; no persistent user data lives in this table.
DROP TABLE IF EXISTS public.otp_codes;

-- ==============================================================================
-- 10. STORAGE BUCKET (run in Supabase Dashboard > Storage, or via CLI)
-- ==============================================================================
-- Create a public bucket named 'avatars' for profile photos.
-- In Supabase Dashboard: Storage > New Bucket > Name: avatars, Public: true
-- Or via SQL:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true) ON CONFLICT DO NOTHING;

-- ==============================================================================
-- 11. ADMIN USER ELEVATION & PERMISSIONS
-- ==============================================================================
-- To promote Dr. Ali Haidar Rain to administrator, run this as the database
-- owner / SQL editor (NOT from the browser client):
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'alihaidarrain98@gmail.com';
--
-- Admin checks elsewhere use public.is_admin(), which reads this role column.
-- The protect_profile_columns trigger allows this SQL-editor update because
-- auth.uid() is NULL in the SQL editor.

-- ==============================================================================
-- 12. CHAT RATE LIMITING
-- ==============================================================================
-- Durable, service-role-only rate limiting for the public `chat` Edge Function.
-- Stores only a SHA-256 hash of the client IP, never the raw IP address.
CREATE TABLE IF NOT EXISTS public.chat_rate_limits (
    key_hash TEXT PRIMARY KEY,
    request_count INTEGER NOT NULL DEFAULT 0,
    window_start TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.chat_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.chat_rate_limits FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.chat_rate_limits TO service_role;

CREATE OR REPLACE FUNCTION public.consume_chat_rate_limit(
    p_key TEXT,
    p_limit INTEGER DEFAULT 15,
    p_window_seconds INTEGER DEFAULT 300
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_now TIMESTAMPTZ := now();
    v_count INTEGER;
BEGIN
    INSERT INTO public.chat_rate_limits (key_hash, request_count, window_start)
    VALUES (left(coalesce(p_key, 'unknown'), 128), 1, v_now)
    ON CONFLICT (key_hash) DO UPDATE
    SET request_count = CASE
            WHEN public.chat_rate_limits.window_start < v_now - make_interval(secs => p_window_seconds) THEN 1
            ELSE public.chat_rate_limits.request_count + 1
        END,
        window_start = CASE
            WHEN public.chat_rate_limits.window_start < v_now - make_interval(secs => p_window_seconds) THEN v_now
            ELSE public.chat_rate_limits.window_start
        END
    RETURNING request_count INTO v_count;

    RETURN v_count <= p_limit;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_chat_rate_limit(TEXT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_chat_rate_limit(TEXT, INTEGER, INTEGER) TO service_role;
