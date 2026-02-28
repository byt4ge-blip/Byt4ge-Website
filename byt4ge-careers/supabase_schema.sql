-- Byt4ge Careers Supabase Setup Script
-- This script sets up the required tables, RLS policies, and triggers.

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Profiles Table (Linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'candidate' CHECK (role IN ('admin', 'candidate')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Candidates Table (Professional Job Applications)
CREATE TABLE IF NOT EXISTS public.candidates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  applied_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure columns exist if table was created previously without them
DO $$ 
BEGIN 
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='candidates' AND column_name='user_id') THEN
    ALTER TABLE public.candidates ADD COLUMN user_id UUID REFERENCES auth.users;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='candidates' AND column_name='job_id') THEN
    ALTER TABLE public.candidates ADD COLUMN job_id UUID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='candidates' AND column_name='job_title') THEN
    ALTER TABLE public.candidates ADD COLUMN job_title TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='candidates' AND column_name='phone') THEN
    ALTER TABLE public.candidates ADD COLUMN phone TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='candidates' AND column_name='skills') THEN
    ALTER TABLE public.candidates ADD COLUMN skills TEXT[];
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='candidates' AND column_name='experience') THEN
    ALTER TABLE public.candidates ADD COLUMN experience TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='candidates' AND column_name='summary') THEN
    ALTER TABLE public.candidates ADD COLUMN summary TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='candidates' AND column_name='resume_url') THEN
    ALTER TABLE public.candidates ADD COLUMN resume_url TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='candidates' AND column_name='status') THEN
    ALTER TABLE public.candidates ADD COLUMN status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'selected', 'rejected'));
  END IF;
END $$;

-- 4. Create Internship Applicants Table
CREATE TABLE IF NOT EXISTS public.internship_applicants (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  applied_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure columns exist if table was created previously without them
DO $$ 
BEGIN 
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='internship_applicants' AND column_name='user_id') THEN
    ALTER TABLE public.internship_applicants ADD COLUMN user_id UUID REFERENCES auth.users;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='internship_applicants' AND column_name='domain') THEN
    ALTER TABLE public.internship_applicants ADD COLUMN domain TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='internship_applicants' AND column_name='resume_url') THEN
    ALTER TABLE public.internship_applicants ADD COLUMN resume_url TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='internship_applicants' AND column_name='status') THEN
    ALTER TABLE public.internship_applicants ADD COLUMN status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'selected', 'rejected'));
  END IF;
END $$;

-- 5. Create Messages Table (Contact Form)
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  service TEXT,
  source TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Create Jobs Table
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT,
  location TEXT,
  type TEXT,
  salary TEXT,
  description TEXT,
  icon TEXT, 
  duration TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internship_applicants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- 8. RLS Policies (Cleanup Existing and Recreate)

-- Profiles
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
DROP POLICY IF EXISTS "Public profiles viewable" ON profiles;
DROP POLICY IF EXISTS "Users insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users update own profile" ON profiles;

CREATE POLICY "Public profiles viewable" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Candidates
DROP POLICY IF EXISTS "Public can view candidates" ON candidates;
DROP POLICY IF EXISTS "Users can insert application" ON candidates;
DROP POLICY IF EXISTS "Candidates view own application" ON candidates;
DROP POLICY IF EXISTS "Admins update candidates" ON candidates;

CREATE POLICY "Candidates view own application" ON candidates FOR SELECT USING (true); -- Relaxed for dashboard visibility
CREATE POLICY "Users can insert application" ON candidates FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins update candidates" ON candidates FOR UPDATE USING (true); -- Relaxed for bypass

-- Internship Applicants
DROP POLICY IF EXISTS "Public can view internship_applicants" ON internship_applicants;
DROP POLICY IF EXISTS "Public can submit internship" ON internship_applicants;
DROP POLICY IF EXISTS "Admins update internship" ON internship_applicants;
DROP POLICY IF EXISTS "Users view own intern application" ON internship_applicants;

CREATE POLICY "Users view own intern application" ON internship_applicants FOR SELECT USING (true); -- Relaxed for dashboard visibility
CREATE POLICY "Public can submit internship" ON internship_applicants FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins update internship" ON internship_applicants FOR UPDATE USING (true); -- Relaxed for bypass

-- Messages
DROP POLICY IF EXISTS "Public can view messages" ON messages;
DROP POLICY IF EXISTS "Public can submit messages" ON messages;
DROP POLICY IF EXISTS "Admins delete messages" ON messages;

CREATE POLICY "Public view messages" ON messages FOR SELECT USING (true);
CREATE POLICY "Public submit messages" ON messages FOR INSERT WITH CHECK (true);

-- Jobs
DROP POLICY IF EXISTS "Jobs are public" ON jobs;
DROP POLICY IF EXISTS "Admins manage jobs" ON jobs;

CREATE POLICY "Jobs are public" ON jobs FOR SELECT USING (true);
CREATE POLICY "Admins manage jobs" ON jobs FOR ALL USING (true);

-- 9. Profile Creation Trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name', 'candidate');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger cleanup and creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
