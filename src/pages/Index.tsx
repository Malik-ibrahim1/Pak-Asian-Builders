import { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ArrowRight, Building2, Home, Wrench, Construction, Calendar, Users, HardHat, Star, ChevronRight, Landmark, Factory, Award, Clock, Trophy, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/layout/Layout';
import { supabase } from '@/integrations/supabase/client';
import heroImage from '@/assets/hero-construction.jpg';
import projectCommercial from '@/assets/project-commercial.jpg';
import projectResidential from '@/assets/project-residential.jpg';
import projectHealthcare from '@/assets/project-healthcare.jpg';

interface Testimonial {
  id: string;
  client_name: string;
  client_role: string | null;
  company: string | null;
  content: string;
  rating: number | null;
  featured: boolean | null;
}

interface CompanyStat {
  id: string;
  value: string;
  label: string;
  icon: string | null;
  display_order: number | null;
}

interface Service {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
}

interface Project {
  id: string;
  title: string;
  category: string;
  location: string | null;
  image_url: string | null;
  featured: boolean | null;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Calendar, Building2, Users, HardHat, Award, Clock, Trophy, Target, Star, Home, Wrench, Landmark, Factory, Construction
};

const defaultServices = [
  { icon: Building2, title: 'Commercial Construction', description: 'Modern plazas, shopping centers, and office buildings across Pakistan.' },
  { icon: Home, title: 'Residential Development', description: 'Luxury homes and housing societies in Lahore, Karachi, and Islamabad.' },
  { icon: Landmark, title: 'Industrial Projects', description: 'Factories, warehouses, and industrial estates built to international standards.' },
  { icon: Wrench, title: 'Renovation & Remodeling', description: 'Expert renovation services for homes and commercial properties.' },
];

const defaultStats = [
  { icon: Calendar, value: '30+', label: 'Years Experience' },
  { icon: Building2, value: '750+', label: 'Projects Completed' },
  { icon: Users, value: '500+', label: 'Happy Clients' },
  { icon: HardHat, value: '200+', label: 'Expert Team' },
];

const defaultProjects = [
  { image: projectCommercial, title: 'Bahria Town Tower', category: 'Commercial', location: 'Lahore, Pakistan' },
  { image: projectResidential, title: 'DHA Villas Phase 8', category: 'Residential', location: 'Karachi, Pakistan' },
  { image: projectHealthcare, title: 'Shaukat Khanum Expansion', category: 'Healthcare', location: 'Islamabad, Pakistan' },
];

export default function Index() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [companyStats, setCompanyStats] = useState<CompanyStat[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const [testimonialsRes, statsRes, servicesRes, projectsRes] = await Promise.all([
        supabase.from('testimonials').select('*').eq('featured', true).order('created_at', { ascending: false }).limit(4),
        supabase.from('company_stats').select('*').order('display_order', { ascending: true }),
        supabase.from('services').select('*').limit(4),
        supabase.from('projects').select('*').eq('featured', true).order('created_at', { ascending: false }).limit(3),
      ]);
      if (testimonialsRes.data) setTestimonials(testimonialsRes.data);
      if (statsRes.data) setCompanyStats(statsRes.data);
      if (servicesRes.data) setServices(servicesRes.data);
      if (projectsRes.data) setProjects(projectsRes.data);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (heroRef.current) {
      gsap.fromTo(heroRef.current.querySelectorAll('.hero-animate'),
        { opacity: 0, y: 50 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.2, ease: 'power3.out' }
      );
    }
  }, []);

  return (
    <Layout>
      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Construction site" className="w-full h-full object-cover" />
          <div className="hero-overlay" />
        </div>
        <div className="container-custom relative z-10 py-20">
          <div className="max-w-3xl">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hero-animate inline-flex items-center gap-2 bg-primary/20 backdrop-blur-sm text-primary-foreground px-4 py-2 rounded-full mb-6">
              <HardHat className="w-4 h-4" />
              <span className="text-sm font-medium">30+ Years of Excellence in Pakistan</span>
            </motion.div>
            <h1 className="hero-animate font-display text-5xl md:text-7xl lg:text-8xl text-primary-foreground mb-6 leading-none">
              BUILDING<br />
              <span className="text-primary">PAKISTAN'S</span><br />
              FUTURE
            </h1>
            <p className="hero-animate text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-xl">
              From Karachi to Islamabad, we deliver exceptional construction services with unmatched quality. Your trusted partner for commercial, residential, and industrial projects.
            </p>
            <div className="hero-animate flex flex-wrap gap-4">
              <Button size="lg" variant="hero" asChild>
                <Link to="/projects">View Our Work <ArrowRight className="w-5 h-5" /></Link>
              </Button>
              <Button size="lg" variant="hero-outline" asChild>
                <Link to="/contact">Get Free Quote</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-secondary py-16">
        <div className="container-custom">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {(companyStats.length > 0 ? companyStats : defaultStats).map((stat, index) => {
              const IconComponent = 'icon' in stat && stat.icon ? iconMap[stat.icon] || Building2 : (stat as typeof defaultStats[0]).icon;
              return (
                <motion.div key={'id' in stat ? stat.id : stat.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="text-center">
                  <IconComponent className="w-10 h-10 text-primary mx-auto mb-3" />
                  <div className="font-display text-4xl md:text-5xl text-secondary-foreground mb-1">{stat.value}</div>
                  <div className="text-secondary-foreground/60 text-sm">{stat.label}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-display text-4xl md:text-5xl mb-4">OUR <span className="text-primary">SERVICES</span></h2>
            <p className="text-muted-foreground">Comprehensive construction solutions tailored for Pakistan's growing needs.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {(services.length > 0 ? services : defaultServices).map((service, index) => {
              const IconComponent = 'icon' in service && typeof service.icon === 'string' ? iconMap[service.icon] || Building2 : (service as typeof defaultServices[0]).icon;
              return (
                <motion.div key={'id' in service ? service.id : service.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="bg-card p-8 rounded-2xl shadow-card card-hover group">
                  <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:shadow-glow transition-all">
                    <IconComponent className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors" />
                  </div>
                  <h3 className="font-display text-xl mb-3">{service.title}</h3>
                  <p className="text-muted-foreground text-sm">{service.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="section-padding bg-muted">
        <div className="container-custom">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-display text-4xl md:text-5xl mb-2">FEATURED <span className="text-primary">PROJECTS</span></h2>
              <p className="text-muted-foreground">Our landmark projects across Pakistan.</p>
            </div>
            <Button variant="outline" className="hidden md:flex" asChild>
              <Link to="/projects">View All <ChevronRight className="w-4 h-4" /></Link>
            </Button>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {(projects.length > 0 ? projects : defaultProjects).map((project, index) => {
              const imageUrl = 'image_url' in project ? project.image_url : (project as typeof defaultProjects[0]).image;
              return (
                <motion.div key={'id' in project ? project.id : project.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="group overflow-hidden rounded-2xl shadow-card">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img src={imageUrl || projectCommercial} alt={project.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-secondary/90 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <span className="text-primary text-sm font-medium">{project.category}</span>
                      <h3 className="font-display text-2xl text-secondary-foreground">{project.title}</h3>
                      <p className="text-secondary-foreground/70 text-sm">{project.location}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div className="mt-8 text-center md:hidden">
            <Button asChild><Link to="/projects">View All Projects</Link></Button>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-display text-4xl md:text-5xl mb-6">WHY CHOOSE <span className="text-primary">PAK ASIAN?</span></h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <span className="font-display text-xl text-primary">01</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Quality Materials</h3>
                    <p className="text-muted-foreground text-sm">We use only premium quality materials meeting Pakistani and international standards.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <span className="font-display text-xl text-primary">02</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Experienced Engineers</h3>
                    <p className="text-muted-foreground text-sm">Our team includes PEC-certified engineers with decades of experience.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <span className="font-display text-xl text-primary">03</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">On-Time Delivery</h3>
                    <p className="text-muted-foreground text-sm">We honor our commitments and deliver projects within agreed timelines.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <span className="font-display text-xl text-primary">04</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Competitive Pricing</h3>
                    <p className="text-muted-foreground text-sm">Best value for money without compromising on quality.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <img src={projectResidential} alt="Our work" className="rounded-3xl shadow-hero" />
              <div className="absolute -bottom-6 -left-6 bg-primary text-primary-foreground p-6 rounded-2xl shadow-lg">
                <div className="font-display text-4xl">PKR 50B+</div>
                <div className="text-primary-foreground/80 text-sm">Projects Delivered</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="section-padding bg-muted">
          <div className="container-custom">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="font-display text-4xl md:text-5xl mb-4">CLIENT <span className="text-primary">TESTIMONIALS</span></h2>
              <p className="text-muted-foreground">What our valued clients say about working with us.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {testimonials.map((t, index) => (
                <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="bg-card p-8 rounded-2xl shadow-card">
                  <div className="flex gap-1 mb-4">
                    {[...Array(t.rating || 5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-primary text-primary" />)}
                  </div>
                  <p className="text-foreground/80 mb-6 italic">"{t.content}"</p>
                  <div>
                    <div className="font-semibold">{t.client_name}</div>
                    <div className="text-muted-foreground text-sm">{t.client_role}{t.company ? ` at ${t.company}` : ''}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section-padding bg-gradient-hero">
        <div className="container-custom text-center">
          <h2 className="font-display text-4xl md:text-6xl text-primary-foreground mb-6">READY TO BUILD YOUR <span className="text-primary">DREAM?</span></h2>
          <p className="text-primary-foreground/70 mb-8 max-w-xl mx-auto">Let's discuss your next project. Free consultation and quote for all inquiries across Pakistan.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button size="lg" variant="hero" asChild>
              <Link to="/contact">Get Free Quote <ArrowRight className="w-5 h-5" /></Link>
            </Button>
            <Button size="lg" variant="hero-outline" asChild>
              <a href="tel:+923001234567">Call: +92 300 1234567</a>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
