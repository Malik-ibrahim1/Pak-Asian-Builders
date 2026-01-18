import { useState } from 'react';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Phone, Mail, MapPin, Send, Clock, MessageCircle } from 'lucide-react';
import { z } from 'zod';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100, 'Name must be less than 100 characters'),
  email: z.string().trim().email('Invalid email').max(255, 'Email must be less than 255 characters'),
  phone: z.string().max(30, 'Phone must be less than 30 characters').optional().or(z.literal('')),
  subject: z.string().trim().min(2, 'Subject is required').max(200, 'Subject must be less than 200 characters'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000, 'Message must be less than 5000 characters'),
});

// Simple client-side rate limiting
const RATE_LIMIT_KEY = 'contact_form_submissions';
const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

const checkRateLimit = (): boolean => {
  const stored = localStorage.getItem(RATE_LIMIT_KEY);
  const submissions = stored ? JSON.parse(stored) : [];
  const now = Date.now();
  const recentSubmissions = submissions.filter((ts: number) => now - ts < RATE_LIMIT_WINDOW_MS);
  return recentSubmissions.length < RATE_LIMIT_MAX;
};

const recordSubmission = () => {
  const stored = localStorage.getItem(RATE_LIMIT_KEY);
  const submissions = stored ? JSON.parse(stored) : [];
  const now = Date.now();
  const recentSubmissions = submissions.filter((ts: number) => now - ts < RATE_LIMIT_WINDOW_MS);
  recentSubmissions.push(now);
  localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recentSubmissions));
};

const offices = [
  { city: 'Karachi (Head Office)', address: 'Plot 45, Block 7, Clifton, Karachi', phone: '+92 21 35874590' },
  { city: 'Lahore', address: 'Office 302, Gulberg III, Lahore', phone: '+92 42 35761234' },
  { city: 'Islamabad', address: 'Blue Area, F-6, Islamabad', phone: '+92 51 2345678' },
  { city: 'Faisalabad', address: 'D Ground, Faisalabad', phone: '+92 41 8765432' },
];

export default function Contact() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check rate limit
    if (!checkRateLimit()) {
      toast({ 
        title: 'Rate Limit Exceeded', 
        description: 'Too many submissions. Please try again later.', 
        variant: 'destructive' 
      });
      return;
    }
    
    try {
      contactSchema.parse(formData);
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast({ title: 'Validation Error', description: err.errors[0].message, variant: 'destructive' });
        return;
      }
    }

    setLoading(true);
    try {
      // Sanitize form data before submission
      const sanitizedData = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone?.trim() || null,
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      };
      
      const { error } = await supabase.from('contact_inquiries').insert([sanitizedData]);
      if (error) throw error;
      
      // Record successful submission for rate limiting
      recordSubmission();
      
      toast({ title: 'Message Sent!', description: 'We will get back to you within 24 hours.' });
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err: any) {
      toast({ title: 'Error', description: 'Failed to send message. Please try again.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-32 bg-gradient-hero">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <h1 className="font-display text-5xl md:text-7xl text-primary-foreground mb-6">
              GET IN <span className="text-primary">TOUCH</span>
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Ready to start your construction project? Contact us for a free consultation and quote.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Contact Info */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <h2 className="font-display text-3xl mb-8">CONTACT <span className="text-primary">INFORMATION</span></h2>
              
              <div className="space-y-6 mb-10">
                <div className="flex items-start gap-4 p-6 bg-card rounded-2xl shadow-card">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Phone / WhatsApp</h3>
                    <a href="tel:+923001234567" className="text-muted-foreground hover:text-primary transition-colors">+92 300 1234567</a>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-6 bg-card rounded-2xl shadow-card">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Email</h3>
                    <a href="mailto:info@pakasianbuilders.pk" className="text-muted-foreground hover:text-primary transition-colors">info@pakasianbuilders.pk</a>
                  </div>
                </div>
                <div className="flex items-start gap-4 p-6 bg-card rounded-2xl shadow-card">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <Clock className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Business Hours</h3>
                    <p className="text-muted-foreground">Mon - Sat: 9:00 AM - 6:00 PM</p>
                    <p className="text-muted-foreground text-sm">Sunday: Closed</p>
                  </div>
                </div>
              </div>

              {/* Office Locations */}
              <h3 className="font-display text-2xl mb-4">OUR <span className="text-primary">OFFICES</span></h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {offices.map((office) => (
                  <div key={office.city} className="p-4 bg-muted rounded-xl">
                    <h4 className="font-semibold text-sm mb-1">{office.city}</h4>
                    <p className="text-muted-foreground text-xs mb-1">{office.address}</p>
                    <a href={`tel:${office.phone.replace(/\s/g, '')}`} className="text-primary text-xs hover:underline">{office.phone}</a>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-card p-8 rounded-3xl shadow-card">
              <h2 className="font-display text-3xl mb-8">SEND A <span className="text-primary">MESSAGE</span></h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input id="name" placeholder="Your name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone / WhatsApp</Label>
                    <Input id="phone" placeholder="+92 300 1234567" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject *</Label>
                    <Input id="subject" placeholder="Project inquiry" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message">Message *</Label>
                  <Textarea id="message" rows={5} placeholder="Tell us about your project requirements..." value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading ? 'Sending...' : 'Send Message'}
                  <Send className="w-4 h-4" />
                </Button>
              </form>
              
              <div className="mt-6 p-4 bg-primary/10 rounded-xl flex items-center gap-3">
                <MessageCircle className="w-5 h-5 text-primary" />
                <p className="text-sm text-muted-foreground">
                  Prefer WhatsApp? <a href="https://wa.me/923001234567" target="_blank" rel="noopener" className="text-primary font-medium hover:underline">Chat with us directly</a>
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
