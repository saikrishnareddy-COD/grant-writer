-- Function to increment applications_used
CREATE OR REPLACE FUNCTION public.increment_applications_used(user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.users
  SET applications_used = applications_used + 1,
      updated_at = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.increment_applications_used(UUID) TO authenticated;