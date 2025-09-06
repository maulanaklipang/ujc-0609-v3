-- Ensure the superadmin user exists and has a proper role
-- This migration ensures authentication works by creating a default admin user with role

-- Check if user roles table is properly set up
-- If the superadmin user doesn't have a role, add one
DO $$
BEGIN
  -- Check if the superadmin user exists and add admin role if missing
  IF EXISTS (
    SELECT 1 FROM auth.users WHERE email = 'superadmin@lpkujc.com'
  ) THEN
    -- Get the user ID
    WITH user_data AS (
      SELECT id FROM auth.users WHERE email = 'superadmin@lpkujc.com'
    )
    -- Insert or update the user role
    INSERT INTO public.user_roles (user_id, role)
    SELECT user_data.id, 'admin'::app_role
    FROM user_data
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RAISE NOTICE 'Admin role ensured for superadmin@lpkujc.com';
  ELSE
    RAISE NOTICE 'superadmin@lpkujc.com user not found in auth.users table';
  END IF;
END $$;

-- Also ensure there's a profile for the superadmin user
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM auth.users WHERE email = 'superadmin@lpkujc.com'
  ) THEN
    -- Get the user ID and create/update profile
    WITH user_data AS (
      SELECT id, email FROM auth.users WHERE email = 'superadmin@lpkujc.com'
    )
    INSERT INTO public.profiles (id, email, full_name, is_active)
    SELECT user_data.id, user_data.email, 'Super Admin', true
    FROM user_data
    ON CONFLICT (id) DO UPDATE SET
      email = EXCLUDED.email,
      full_name = COALESCE(profiles.full_name, 'Super Admin'),
      is_active = true,
      updated_at = now();
    
    RAISE NOTICE 'Profile ensured for superadmin@lpkujc.com';
  END IF;
END $$;