import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Building2, Home, Factory, Wrench, Ruler, ShieldCheck, HardHat, Truck, ArrowRight, CheckCircle } from 'lucide-react';

const services = [
  {
    icon: Building2,
    title: 'Commercial Construction',
    description: 'Complete commercial building solutions including shopping malls, plazas, office towers, hotels, and showrooms. We handle everything from design to handover.',
    features: ['Shopping Malls & Plazas', 'Office Buildings', 'Hotels & Resorts', 'Showrooms & Retail'],
  },
  {
    icon: Home,
    title: 'Residential Development',
    description: 'Luxury homes, housing societies, and apartment complexes built with attention to quality and modern design standards.',
    features: ['Custom Homes', 'Housing Societies', 'Apartment Complexes', 'Villas & Bungalows'],
  },
  {
    icon: Factory,
    title: 'Industrial Projects',
    description: 'State-of-the-art factories, warehouses, and industrial facilities designed for efficiency and durability.',
    features: ['Factories', 'Warehouses', 'Industrial Estates', 'Cold Storage'],
  },
  {
    icon: Wrench,
    title: 'Renovation & Remodeling',
    description: 'Transform your existing spaces with our expert renovation services. From minor updates to complete overhauls.',
    features: ['Home Renovation', 'Commercial Remodeling', 'Interior Fit-outs', 'Structural Repairs'],
  },
  {
    icon: Ruler,
    title: 'Architectural Design',
    description: 'Modern architectural design services that blend aesthetics with functionality for residential and commercial projects.',
    features: ['3D Visualization', 'Structural Design', 'Interior Design', 'Landscape Design'],
  },
  {
    icon: HardHat,
    title: 'Project Management',
    description: 'End-to-end project management ensuring timely delivery, quality control, and budget optimization.',
    features: ['Timeline Management', 'Quality Control', 'Cost Optimization', 'Vendor Management'],
  },
];

const process = [
  { step: '01', title: 'Consultation', description: 'Free initial consultation to understand your requirements and vision.' },
  { step: '02', title: 'Planning', description: 'Detailed planning including design, budgeting, and timeline.' },
  { step: '03', title: 'Approval', description: 'Final approval of plans, materials, and project scope.' },
  { step: '04', title: 'Construction', description: 'Professional execution with regular progress updates.' },
  { step: '05', title: 'Quality Check', description: 'Rigorous quality inspection at every milestone.' },
  { step: '06', title: 'Handover', description: 'Project completion with warranty and documentation.' },
];

export default function Services() {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-32 bg-gradient-hero">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <h1 className="font-display text-5xl md:text-7xl text-primary-foreground mb-6">
              OUR <span className="text-primary">SERVICES</span>
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Comprehensive construction solutions tailored for Pakistan's growing infrastructure needs.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-card p-8 rounded-2xl shadow-card card-hover group"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:shadow-glow transition-all">
                  <service.icon className="w-8 h-8 text-primary group-hover:text-primary-foreground transition-colors" />
                </div>
                <h3 className="font-display text-2xl mb-3">{service.title}</h3>
                <p className="text-muted-foreground mb-6">{service.description}</p>
                <ul className="space-y-2">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding bg-secondary">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl text-secondary-foreground mb-4">WHY <span className="text-primary">PAK ASIAN?</span></h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: ShieldCheck, title: 'PEC Licensed', desc: 'Fully licensed by Pakistan Engineering Council' },
              { icon: HardHat, title: '200+ Experts', desc: 'Qualified engineers and skilled workers' },
              { icon: Truck, title: 'Quality Materials', desc: 'Premium materials from trusted suppliers' },
              { icon: CheckCircle, title: '30+ Years', desc: 'Three decades of construction excellence' },
            ].map((item, i) => (
              <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center p-6">
                <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-display text-xl text-secondary-foreground mb-2">{item.title}</h3>
                <p className="text-secondary-foreground/70 text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Process */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl mb-4">OUR <span className="text-primary">PROCESS</span></h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">A systematic approach to deliver your project on time and within budget.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {process.map((item, i) => (
              <motion.div key={item.step} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="flex gap-4">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                  <span className="font-display text-xl text-primary">{item.step}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-gradient-hero">
        <div className="container-custom text-center">
          <h2 className="font-display text-4xl md:text-5xl text-primary-foreground mb-6">READY TO START <span className="text-primary">YOUR PROJECT?</span></h2>
          <p className="text-primary-foreground/70 mb-8 max-w-xl mx-auto">Get a free consultation and detailed quote for your construction project.</p>
          <Button size="lg" variant="hero" asChild>
            <Link to="/contact">Get Free Quote <ArrowRight className="w-5 h-5" /></Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
}
