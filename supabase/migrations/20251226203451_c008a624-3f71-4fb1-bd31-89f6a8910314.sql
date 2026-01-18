-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user roles enum and table
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  UNIQUE (user_id, role)
);

-- Create projects table for construction projects
CREATE TABLE public.projects (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'commercial',
  image_url TEXT,
  location TEXT,
  completion_date DATE,
  client_name TEXT,
  featured BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create services table
CREATE TABLE public.services (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create testimonials table
CREATE TABLE public.testimonials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_name TEXT NOT NULL,
  client_role TEXT,
  company TEXT,
  content TEXT NOT NULL,
  rating INTEGER DEFAULT 5,
  avatar_url TEXT,
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create contact_inquiries table
CREATE TABLE public.contact_inquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create team_members table
CREATE TABLE public.team_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  bio TEXT,
  image_url TEXT,
  linkedin_url TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create company_stats table
CREATE TABLE public.company_stats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  icon TEXT,
  display_order INTEGER DEFAULT 0
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_stats ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User roles policies
CREATE POLICY "Users can view their own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);

-- Projects policies (public read, admin write)
CREATE POLICY "Projects are publicly viewable" ON public.projects
  FOR SELECT USING (true);

CREATE POLICY "Admins can insert projects" ON public.projects
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update projects" ON public.projects
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete projects" ON public.projects
  FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

-- Services policies (public read, admin write)
CREATE POLICY "Services are publicly viewable" ON public.services
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage services" ON public.services
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Testimonials policies (public read, admin write)
CREATE POLICY "Testimonials are publicly viewable" ON public.testimonials
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage testimonials" ON public.testimonials
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Contact inquiries policies
CREATE POLICY "Anyone can submit inquiries" ON public.contact_inquiries
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all inquiries" ON public.contact_inquiries
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update inquiries" ON public.contact_inquiries
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete inquiries" ON public.contact_inquiries
  FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

-- Team members policies (public read, admin write)
CREATE POLICY "Team members are publicly viewable" ON public.team_members
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage team members" ON public.team_members
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Company stats policies (public read, admin write)
CREATE POLICY "Company stats are publicly viewable" ON public.company_stats
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage company stats" ON public.company_stats
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (new.id, new.raw_user_meta_data ->> 'full_name');
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, 'user');
  
  RETURN new;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update timestamp function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample data
INSERT INTO public.services (title, description, icon) VALUES
  ('Commercial Construction', 'Full-scale commercial building projects from ground up, including office complexes, retail spaces, and industrial facilities.', 'Building2'),
  ('Residential Development', 'Custom home building and residential community development with attention to quality and modern design.', 'Home'),
  ('Renovation & Remodeling', 'Transform existing spaces with our expert renovation services, from minor updates to complete overhauls.', 'Wrench'),
  ('Infrastructure', 'Roads, bridges, utilities, and public works projects built to last for generations.', 'Construction');

INSERT INTO public.company_stats (label, value, icon, display_order) VALUES
  ('Years Experience', '25+', 'Calendar', 1),
  ('Projects Completed', '500+', 'Building2', 2),
  ('Happy Clients', '350+', 'Users', 3),
  ('Expert Team', '120+', 'HardHat', 4);

INSERT INTO public.team_members (name, role, bio, display_order) VALUES
  ('James Mitchell', 'CEO & Founder', 'With over 30 years in construction, James founded BuildCraft with a vision of quality and innovation.', 1),
  ('Sarah Chen', 'Chief Operations Officer', 'Sarah oversees all project operations ensuring timely delivery and exceptional quality.', 2),
  ('Michael Torres', 'Lead Project Manager', 'Michael brings 15 years of experience in managing complex construction projects.', 3),
  ('Emily Rodriguez', 'Head of Design', 'Emily leads our architectural design team with creative vision and technical expertise.', 4);

INSERT INTO public.testimonials (client_name, client_role, company, content, rating, featured) VALUES
  ('Robert Anderson', 'CEO', 'Anderson Properties', 'BuildCraft delivered our office complex ahead of schedule and under budget. Their attention to detail is unmatched.', 5, true),
  ('Jennifer Walsh', 'Director', 'Metro Hospital', 'The hospital expansion project was handled with professionalism and care. Highly recommend their services.', 5, true),
  ('David Kim', 'Owner', 'Kim Industries', 'Our warehouse facility exceeded expectations. The team at BuildCraft truly understands industrial construction.', 5, true);

INSERT INTO public.projects (title, description, category, location, client_name, featured, status) VALUES
  ('Metro Business Tower', 'A 35-story modern office complex featuring sustainable design and smart building technology.', 'commercial', 'Downtown Metro City', 'Metro Development Corp', true, 'completed'),
  ('Riverside Residences', 'Luxury residential community with 200 units, featuring modern amenities and waterfront views.', 'residential', 'Riverside District', 'Private Developer', true, 'completed'),
  ('Central Hospital Expansion', 'Major hospital expansion adding 150 beds and state-of-the-art medical facilities.', 'healthcare', 'Medical District', 'Central Health System', true, 'completed'),
  ('Industrial Park Phase II', 'Expansion of industrial facilities including warehouses and manufacturing plants.', 'industrial', 'Industrial Zone', 'Kim Industries', false, 'in-progress'),
  ('Green Valley Mall', 'Eco-friendly shopping center with sustainable features and modern retail spaces.', 'commercial', 'Green Valley', 'Valley Retail Group', false, 'completed'),
  ('Heritage School Complex', 'New school campus with modern educational facilities and sports amenities.', 'institutional', 'Heritage District', 'City Education Board', false, 'completed');