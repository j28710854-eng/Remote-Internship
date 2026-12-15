/*
# InternPath core schema (tables + RLS + grants)

1. New Tables
- profiles: extends auth.users (full_name, role student/admin, guardian fields, consent timestamp).
- enrollments: one per student (track, college, github_username, dob, status, cohort dates).
- offer_letters: unique offer_id, dates, issued_at.
- weeks: week_number 1-8, title, summary, modules jsonb, youtube_url, suggested_by, phase.
- week_completions: per-student module completion.
- quiz_attempts: week, score, total, answers jsonb.
- project_ideas: idea cards (title, description, track, difficulty, tech array).
- projects: student projects (phase own/idea, title, idea_id, repo_url).
- submissions: repo_url, phase, commit_health jsonb, status pending/needs_resubmission/approved.
- reviews: AI score, strengths, improvements, structure notes.
- certificates: unique certificate_id, tier, snapshot fields, revoked flag.
- admin_notes: admin note on a submission (resubmission reason).

2. Security
- RLS enabled on all tables.
- Students see own rows; admins see everything via profiles.role check.
- weeks / week_completions / quiz_attempts / project_ideas readable by all authenticated.
- certificates readable by anon + authenticated (revoked hidden from non-admins).
- service_role granted what edge functions need.
*/

-- profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  guardian_name text,
  guardian_email text,
  consent_given_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT ON public.profiles TO service_role;

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
ON public.profiles FOR SELECT TO authenticated
USING (auth.uid() = id OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- enrollments
CREATE TABLE IF NOT EXISTS public.enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  track text NOT NULL CHECK (track IN ('Web Development', 'AI/ML', 'Data Analytics', 'App Development', 'UI/UX')),
  college text NOT NULL,
  github_username text NOT NULL,
  date_of_birth date NOT NULL,
  guardian_name text,
  guardian_email text,
  status text NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled', 'withdrawn')),
  cohort_start date NOT NULL DEFAULT (CURRENT_DATE + 1),
  cohort_end date NOT NULL DEFAULT (CURRENT_DATE + 57),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.enrollments TO authenticated;
GRANT SELECT ON public.enrollments TO service_role;

DROP POLICY IF EXISTS "enrollments_select_own_or_admin" ON public.enrollments;
CREATE POLICY "enrollments_select_own_or_admin"
ON public.enrollments FOR SELECT TO authenticated
USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

DROP POLICY IF EXISTS "enrollments_insert_own" ON public.enrollments;
CREATE POLICY "enrollments_insert_own"
ON public.enrollments FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "enrollments_update_own" ON public.enrollments;
CREATE POLICY "enrollments_update_own"
ON public.enrollments FOR UPDATE TO authenticated
USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- offer_letters
CREATE TABLE IF NOT EXISTS public.offer_letters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id uuid NOT NULL REFERENCES public.enrollments(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  offer_id text UNIQUE NOT NULL,
  full_name text NOT NULL,
  track text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  issued_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.offer_letters ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.offer_letters TO authenticated;
GRANT SELECT, INSERT ON public.offer_letters TO service_role;

DROP POLICY IF EXISTS "offer_letters_select_own_or_admin" ON public.offer_letters;
CREATE POLICY "offer_letters_select_own_or_admin"
ON public.offer_letters FOR SELECT TO authenticated
USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- weeks
CREATE TABLE IF NOT EXISTS public.weeks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_number int NOT NULL UNIQUE CHECK (week_number BETWEEN 1 AND 8),
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  modules jsonb NOT NULL DEFAULT '[]'::jsonb,
  youtube_url text,
  suggested_by date,
  phase text NOT NULL DEFAULT 'learning' CHECK (phase IN ('learning', 'own-project', 'idea-project')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.weeks ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.weeks TO authenticated;
GRANT SELECT, UPDATE ON public.weeks TO service_role;

DROP POLICY IF EXISTS "weeks_select_authenticated" ON public.weeks;
CREATE POLICY "weeks_select_authenticated"
ON public.weeks FOR SELECT TO authenticated
USING (true);

-- week_completions
CREATE TABLE IF NOT EXISTS public.week_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  week_number int NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, week_number)
);
ALTER TABLE public.week_completions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON public.week_completions TO authenticated;

DROP POLICY IF EXISTS "week_completions_select_authenticated" ON public.week_completions;
CREATE POLICY "week_completions_select_authenticated"
ON public.week_completions FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "week_completions_insert_own" ON public.week_completions;
CREATE POLICY "week_completions_insert_own"
ON public.week_completions FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "week_completions_delete_own" ON public.week_completions;
CREATE POLICY "week_completions_delete_own"
ON public.week_completions FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- quiz_attempts
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  week_number int NOT NULL,
  score int NOT NULL,
  total int NOT NULL,
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON public.quiz_attempts TO authenticated;

DROP POLICY IF EXISTS "quiz_attempts_select_authenticated" ON public.quiz_attempts;
CREATE POLICY "quiz_attempts_select_authenticated"
ON public.quiz_attempts FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "quiz_attempts_insert_own" ON public.quiz_attempts;
CREATE POLICY "quiz_attempts_insert_own"
ON public.quiz_attempts FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

-- project_ideas
CREATE TABLE IF NOT EXISTS public.project_ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  track text NOT NULL,
  difficulty text NOT NULL DEFAULT 'Easy' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  tech text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.project_ideas ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.project_ideas TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_ideas TO service_role;

DROP POLICY IF EXISTS "project_ideas_select_authenticated" ON public.project_ideas;
CREATE POLICY "project_ideas_select_authenticated"
ON public.project_ideas FOR SELECT TO authenticated
USING (true);

-- projects
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  phase text NOT NULL CHECK (phase IN ('own', 'idea')),
  title text NOT NULL,
  idea_id uuid REFERENCES public.project_ideas(id) ON DELETE SET NULL,
  repo_url text,
  chosen_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.projects TO authenticated;
GRANT SELECT ON public.projects TO service_role;

DROP POLICY IF EXISTS "projects_select_own_or_admin" ON public.projects;
CREATE POLICY "projects_select_own_or_admin"
ON public.projects FOR SELECT TO authenticated
USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

DROP POLICY IF EXISTS "projects_insert_own" ON public.projects;
CREATE POLICY "projects_insert_own"
ON public.projects FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "projects_update_own" ON public.projects;
CREATE POLICY "projects_update_own"
ON public.projects FOR UPDATE TO authenticated
USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- submissions
CREATE TABLE IF NOT EXISTS public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL,
  phase text NOT NULL CHECK (phase IN ('own', 'idea')),
  repo_url text NOT NULL,
  commit_health jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'needs_resubmission', 'approved')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.submissions TO authenticated;
GRANT SELECT, UPDATE ON public.submissions TO service_role;

DROP POLICY IF EXISTS "submissions_select_own_or_admin" ON public.submissions;
CREATE POLICY "submissions_select_own_or_admin"
ON public.submissions FOR SELECT TO authenticated
USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

DROP POLICY IF EXISTS "submissions_insert_own" ON public.submissions;
CREATE POLICY "submissions_insert_own"
ON public.submissions FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "submissions_update_own" ON public.submissions;
CREATE POLICY "submissions_update_own"
ON public.submissions FOR UPDATE TO authenticated
USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  score int NOT NULL,
  strengths text[] NOT NULL DEFAULT '{}',
  improvements text[] NOT NULL DEFAULT '{}',
  structure_notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.reviews TO authenticated;
GRANT SELECT, INSERT ON public.reviews TO service_role;

DROP POLICY IF EXISTS "reviews_select_visible_submissions" ON public.reviews;
CREATE POLICY "reviews_select_visible_submissions"
ON public.reviews FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.submissions s
    WHERE s.id = reviews.submission_id
      AND (s.user_id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'))
  )
);

-- certificates
CREATE TABLE IF NOT EXISTS public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id text UNIQUE NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  track text NOT NULL,
  tier text NOT NULL CHECK (tier IN ('Completion', 'Merit', 'Excellence')),
  completion_date date NOT NULL DEFAULT CURRENT_DATE,
  revoked boolean NOT NULL DEFAULT false,
  issued_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.certificates TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.certificates TO service_role;

DROP POLICY IF EXISTS "certificates_public_read_active" ON public.certificates;
CREATE POLICY "certificates_public_read_active"
ON public.certificates FOR SELECT TO anon, authenticated
USING (
  revoked = false
  OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- admin_notes
CREATE TABLE IF NOT EXISTS public.admin_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_notes ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.admin_notes TO authenticated;
GRANT SELECT, INSERT ON public.admin_notes TO service_role;

DROP POLICY IF EXISTS "admin_notes_select_authenticated" ON public.admin_notes;
CREATE POLICY "admin_notes_select_authenticated"
ON public.admin_notes FOR SELECT TO authenticated
USING (true);
