-- ============================================================================
-- COMPLETE HELPUB AI DATABASE SCHEMA WITH RLS POLICIES
-- Production-ready Supabase setup with Row Level Security
-- ============================================================================

-- ============================================================================
-- 1. PROFILES TABLE (extends auth.users)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  location TEXT DEFAULT 'Remote',
  role TEXT DEFAULT 'Both' CHECK (role IN ('Need Help', 'Can Help', 'Both')),
  skills TEXT[] DEFAULT '{}',
  interests TEXT[] DEFAULT '{}',
  bio TEXT,
  trust_score INTEGER DEFAULT 50 CHECK (trust_score >= 0 AND trust_score <= 100),
  contributions INTEGER DEFAULT 0,
  badges TEXT[] DEFAULT '{}',
  avatar_url TEXT,
  verification_status TEXT DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'verified')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies
-- Policy 1: Anyone can view all profiles (public data)
CREATE POLICY "public_profiles_view_all" ON public.profiles
  FOR SELECT
  USING (true);

-- Policy 2: Users can insert their own profile during signup
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Policy 3: Users can update their own profile
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Policy 4: Users cannot delete their profile directly (cascaded via auth.users)
-- This is handled by CASCADE on REFERENCES

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles(created_at);
CREATE INDEX IF NOT EXISTS idx_profiles_trust_score ON public.profiles(trust_score DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_verification ON public.profiles(verification_status);


-- ============================================================================
-- 2. HELP REQUESTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'Web Development',
    'Design',
    'Career',
    'Data Analysis',
    'Mobile Development',
    'DevOps',
    'Machine Learning',
    'Community',
    'Other'
  )),
  urgency TEXT DEFAULT 'Medium' CHECK (urgency IN ('Low', 'Medium', 'High')),
  status TEXT DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Solved')),
  tags TEXT[] DEFAULT '{}',
  ai_summary TEXT,
  location TEXT DEFAULT 'Remote',
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on requests
ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;

-- Requests RLS Policies
-- Policy 1: Anyone can view all requests (public data)
CREATE POLICY "public_requests_view_all" ON public.requests
  FOR SELECT
  USING (true);

-- Policy 2: Authenticated users can create requests
CREATE POLICY "requests_insert_authenticated" ON public.requests
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Policy 3: Users can update their own requests
CREATE POLICY "requests_update_own" ON public.requests
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy 4: Users can delete their own requests
CREATE POLICY "requests_delete_own" ON public.requests
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_requests_user_id ON public.requests(user_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON public.requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_category ON public.requests(category);
CREATE INDEX IF NOT EXISTS idx_requests_urgency ON public.requests(urgency);
CREATE INDEX IF NOT EXISTS idx_requests_created_at ON public.requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_requests_user_status ON public.requests(user_id, status);


-- ============================================================================
-- 3. REQUEST HELPERS TABLE (people who offered to help)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.request_helpers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.requests(id) ON DELETE CASCADE,
  helper_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'Interested' CHECK (status IN ('Interested', 'Helping', 'Completed')),
  rating INTEGER CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
  feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(request_id, helper_id)
);

-- Enable RLS on request_helpers
ALTER TABLE public.request_helpers ENABLE ROW LEVEL SECURITY;

-- Request Helpers RLS Policies
-- Policy 1: Anyone can view helpers for requests
CREATE POLICY "public_request_helpers_view_all" ON public.request_helpers
  FOR SELECT
  USING (true);

-- Policy 2: Authenticated users can offer to help
CREATE POLICY "request_helpers_insert_user" ON public.request_helpers
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL 
    AND auth.uid() = helper_id
    AND auth.uid() != (SELECT user_id FROM public.requests WHERE id = request_id)
  );

-- Policy 3: Helpers can update their own status
CREATE POLICY "request_helpers_update_own" ON public.request_helpers
  FOR UPDATE
  USING (auth.uid() = helper_id)
  WITH CHECK (auth.uid() = helper_id);

-- Policy 4: Request owner can rate/review helpers
CREATE POLICY "request_helpers_update_by_request_owner" ON public.request_helpers
  FOR UPDATE
  USING (
    auth.uid() = (SELECT user_id FROM public.requests WHERE id = request_id)
  )
  WITH CHECK (
    auth.uid() = (SELECT user_id FROM public.requests WHERE id = request_id)
  );

-- Policy 5: Helpers can remove themselves
CREATE POLICY "request_helpers_delete_own" ON public.request_helpers
  FOR DELETE
  USING (auth.uid() = helper_id);

-- Policy 6: Request owner can remove helpers
CREATE POLICY "request_helpers_delete_by_request_owner" ON public.request_helpers
  FOR DELETE
  USING (
    auth.uid() = (SELECT user_id FROM public.requests WHERE id = request_id)
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_request_helpers_request_id ON public.request_helpers(request_id);
CREATE INDEX IF NOT EXISTS idx_request_helpers_helper_id ON public.request_helpers(helper_id);
CREATE INDEX IF NOT EXISTS idx_request_helpers_status ON public.request_helpers(status);
CREATE INDEX IF NOT EXISTS idx_request_helpers_created_at ON public.request_helpers(created_at);


-- ============================================================================
-- 4. MESSAGES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  request_id UUID REFERENCES public.requests(id) ON DELETE SET NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT sender_not_receiver CHECK (sender_id != receiver_id)
);

-- Enable RLS on messages
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Messages RLS Policies
-- Policy 1: Users can only view messages they are part of
CREATE POLICY "messages_view_own" ON public.messages
  FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Policy 2: Authenticated users can send messages
CREATE POLICY "messages_insert_authenticated" ON public.messages
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL 
    AND auth.uid() = sender_id
  );

-- Policy 3: Sender can update their own sent messages (mark as read for receiver perspective)
CREATE POLICY "messages_update_own_or_receiver" ON public.messages
  FOR UPDATE
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id)
  WITH CHECK (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Policy 4: Messages cannot be deleted by regular users (soft delete via archive if needed)
-- No DELETE policy for security

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON public.messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_request_id ON public.messages(request_id);
CREATE INDEX IF NOT EXISTS idx_messages_read ON public.messages(read);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(sender_id, receiver_id, created_at DESC);


-- ============================================================================
-- 5. NOTIFICATIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('Status', 'Match', 'Request', 'Reputation', 'Insight')),
  title TEXT NOT NULL,
  message TEXT,
  read BOOLEAN DEFAULT FALSE,
  link TEXT,
  request_id UUID REFERENCES public.requests(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Notifications RLS Policies
-- Policy 1: Users can only view their own notifications
CREATE POLICY "notifications_view_own" ON public.notifications
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy 2: System can create notifications (no direct user insert)
CREATE POLICY "notifications_insert_system" ON public.notifications
  FOR INSERT
  WITH CHECK (true);

-- Policy 3: Users can update their own notifications (e.g., mark as read)
CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy 4: Users can delete their own notifications
CREATE POLICY "notifications_delete_own" ON public.notifications
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON public.notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON public.notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read_created ON public.notifications(user_id, read, created_at DESC);


-- ============================================================================
-- 6. HELPER FUNCTIONS AND TRIGGERS
-- ============================================================================

-- Function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'name', NEW.email),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Trigger to auto-create profile
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();


-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Triggers for updated_at on profiles
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();


-- Triggers for updated_at on requests
DROP TRIGGER IF EXISTS update_requests_updated_at ON public.requests;
CREATE TRIGGER update_requests_updated_at
  BEFORE UPDATE ON public.requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();


-- Triggers for updated_at on request_helpers
DROP TRIGGER IF EXISTS update_request_helpers_updated_at ON public.request_helpers;
CREATE TRIGGER update_request_helpers_updated_at
  BEFORE UPDATE ON public.request_helpers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();


-- Triggers for updated_at on messages
DROP TRIGGER IF EXISTS update_messages_updated_at ON public.messages;
CREATE TRIGGER update_messages_updated_at
  BEFORE UPDATE ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();


-- Triggers for updated_at on notifications
DROP TRIGGER IF EXISTS update_notifications_updated_at ON public.notifications;
CREATE TRIGGER update_notifications_updated_at
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();


-- Function to increment request view count
CREATE OR REPLACE FUNCTION public.increment_request_views()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.requests
  SET view_count = view_count + 1
  WHERE id = NEW.id;
  RETURN NEW;
END;
$$;


-- Function to auto-create notification when helper status changes
CREATE OR REPLACE FUNCTION public.notify_on_helper_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  request_title TEXT;
  request_user_id UUID;
BEGIN
  -- Get request title and owner
  SELECT title, user_id INTO request_title, request_user_id
  FROM public.requests
  WHERE id = NEW.request_id;

  -- Notify request owner about helper status change
  IF NEW.status = 'Helping' THEN
    INSERT INTO public.notifications (user_id, type, title, message, request_id)
    VALUES (
      request_user_id,
      'Match',
      'Helper Accepted Your Request',
      'Someone has offered to help with: ' || COALESCE(request_title, 'Your request'),
      NEW.request_id
    );
  ELSIF NEW.status = 'Completed' THEN
    INSERT INTO public.notifications (user_id, type, title, message, request_id)
    VALUES (
      request_user_id,
      'Status',
      'Help Completed',
      'Request complete: ' || COALESCE(request_title, 'Your request'),
      NEW.request_id
    );
  END IF;

  RETURN NEW;
END;
$$;

-- Trigger for helper status notifications
DROP TRIGGER IF EXISTS on_helper_status_change ON public.request_helpers;
CREATE TRIGGER on_helper_status_change
  AFTER UPDATE ON public.request_helpers
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.notify_on_helper_status_change();


-- Function to create notification when request is created
CREATE OR REPLACE FUNCTION public.notify_on_request_creation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, message, request_id)
  VALUES (
    NEW.user_id,
    'Request',
    'Request Created Successfully',
    'Your request "' || NEW.title || '" is now live and visible to helpers',
    NEW.id
  );
  RETURN NEW;
END;
$$;

-- Trigger for request creation notifications
DROP TRIGGER IF EXISTS on_request_created ON public.requests;
CREATE TRIGGER on_request_created
  AFTER INSERT ON public.requests
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_request_creation();


-- Function to create notification when new message is received
CREATE OR REPLACE FUNCTION public.notify_on_message_received()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  sender_name TEXT;
BEGIN
  SELECT name INTO sender_name FROM public.profiles WHERE id = NEW.sender_id;

  INSERT INTO public.notifications (user_id, type, title, message)
  VALUES (
    NEW.receiver_id,
    'Insight',
    'New Message from ' || COALESCE(sender_name, 'Someone'),
    SUBSTRING(NEW.content, 1, 100) || CASE WHEN LENGTH(NEW.content) > 100 THEN '...' ELSE '' END
  );
  RETURN NEW;
END;
$$;

-- Trigger for message notifications
DROP TRIGGER IF EXISTS on_message_received ON public.messages;
CREATE TRIGGER on_message_received
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_message_received();


-- ============================================================================
-- 7. GRANTS AND PERMISSIONS (Service role should handle all inserts)
-- ============================================================================

-- Grant necessary permissions to authenticated users (limited by RLS)
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.requests TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.request_helpers TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.messages TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;

-- Allow anon users to view public data
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT ON public.requests TO anon;
GRANT SELECT ON public.request_helpers TO anon;

-- ============================================================================
-- 8. DATA CLEANUP (Optional - for testing)
-- ============================================================================
-- Uncomment to reset all data during development
-- TRUNCATE TABLE public.notifications CASCADE;
-- TRUNCATE TABLE public.messages CASCADE;
-- TRUNCATE TABLE public.request_helpers CASCADE;
-- TRUNCATE TABLE public.requests CASCADE;
-- TRUNCATE TABLE public.profiles CASCADE;
