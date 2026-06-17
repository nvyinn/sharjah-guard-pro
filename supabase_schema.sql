-- ============================================================
-- SharjahGuard Pro — Supabase Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- Community reports table
CREATE TABLE community_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  description TEXT,
  user_id UUID REFERENCES auth.users(id),
  expires_at TIMESTAMPTZ,
  verified BOOLEAN DEFAULT FALSE,
  upvotes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE community_reports ENABLE ROW LEVEL SECURITY;

-- Anyone can read reports
CREATE POLICY "Reports are viewable by everyone"
  ON community_reports FOR SELECT
  USING (true);

-- Authenticated users can insert
CREATE POLICY "Authenticated users can report"
  ON community_reports FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Users can update their own reports
CREATE POLICY "Users can update own reports"
  ON community_reports FOR UPDATE
  USING (auth.uid() = user_id);

-- Enable real-time
ALTER TABLE community_reports REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE community_reports;

-- User profiles table
CREATE TABLE user_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) UNIQUE,
  is_premium BOOLEAN DEFAULT FALSE,
  language TEXT DEFAULT 'en',
  avoid_salik BOOLEAN DEFAULT TRUE,
  fuel_type TEXT DEFAULT 'special_95',
  tank_size_liters FLOAT DEFAULT 70,
  car_type TEXT DEFAULT 'suv',
  salik_balance FLOAT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Upvote function
CREATE OR REPLACE FUNCTION increment_upvotes(report_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE community_reports SET upvotes = upvotes + 1 WHERE id = report_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Auto-expire old reports (run as cron or manually)
CREATE OR REPLACE FUNCTION cleanup_expired_reports()
RETURNS VOID AS $$
BEGIN
  DELETE FROM community_reports
  WHERE expires_at IS NOT NULL AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- DONE — copy your project URL and anon key from:
-- Supabase Dashboard → Settings → API
-- ============================================================
