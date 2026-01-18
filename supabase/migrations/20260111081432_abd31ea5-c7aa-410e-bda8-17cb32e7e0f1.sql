-- Fix user_roles RLS policy to explicitly require authentication
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;

CREATE POLICY "Users can view their own roles" 
ON public.user_roles 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Add constraints to contact_inquiries table for server-side validation
ALTER TABLE public.contact_inquiries 
  ADD CONSTRAINT contact_name_length CHECK (char_length(name) >= 2 AND char_length(name) <= 100),
  ADD CONSTRAINT contact_email_length CHECK (char_length(email) >= 5 AND char_length(email) <= 255),
  ADD CONSTRAINT contact_message_length CHECK (char_length(message) >= 10 AND char_length(message) <= 5000),
  ADD CONSTRAINT contact_subject_length CHECK (subject IS NULL OR (char_length(subject) >= 2 AND char_length(subject) <= 200)),
  ADD CONSTRAINT contact_phone_length CHECK (phone IS NULL OR char_length(phone) <= 30),
  ADD CONSTRAINT contact_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');