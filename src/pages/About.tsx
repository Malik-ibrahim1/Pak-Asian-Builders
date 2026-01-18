import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Target, Eye, Shield, Award, ArrowRight, CheckCircle } from 'lucide-react';
import aboutTeam from '@/assets/about-team.jpg';

const values = [
  { icon: Target, title: 'Excellence', description: 'We strive for excellence in every project across Pakistan.' },
  { icon: Eye, title: 'Innovation', description: 'Embracing modern construction technologies and methods.' },
  { icon: Shield, title: 'Integrity', description: 'Honest and transparent dealings with all our clients.' },
  { icon: Award, title: 'Quality', description: 'Uncompromising quality meeting international standards.' },
];

const team = [
  { name: 'Muhammad Rashid', role: 'CEO & Founder', initials: 'MR' },
  { name: 'Ayesha Malik', role: 'Chief Operations Officer', initials: 'AM' },
  { name: 'Bilal Ahmed', role: 'Lead Project Manager', initials: 'BA' },
  { name: 'Sana Iqbal', role: 'Head of Design', initials: 'SI' },
];

const achievements = [
  'PEC (Pakistan Engineering Council) Licensed',
  'ISO 9001:2015 Certified',
  'Member Pakistan Builders Association',
  'Green Building Council Member',
  '750+ Projects Completed',
  'PKR 50 Billion+ Projects Delivered',
];

export default function About() {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-32 bg-gradient-hero">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <h1 className="font-display text-5xl md:text-7xl text-primary-foreground mb-6">
              ABOUT <span className="text-primary">PAK ASIAN</span>
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Building Pakistan's future since 1994. From humble beginnings in Karachi to becoming one of Pakistan's most trusted construction companies.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="font-display text-4xl md:text-5xl mb-6">OUR <span className="text-primary">STORY</span></h2>
              <p className="text-muted-foreground mb-4">
                Founded in 1994, Pak Asian Builders began as a small family-owned construction company in Karachi with a vision to transform Pakistan's construction industry. Our founder, Muhammad Rashid, started with a team of dedicated workers and an unwavering commitment to quality.
              </p>
              <p className="text-muted-foreground mb-4">
                Over three decades, we've grown into a leading construction company with offices in Karachi, Lahore, Islamabad, and Faisalabad. We've completed over 750 projects including commercial plazas, residential societies, hospitals, schools, and industrial facilities.
              </p>
              <p className="text-muted-foreground mb-6">
                Today, Pak Asian Builders is synonymous with quality, reliability, and innovation in Pakistan's construction sector. We're proud to be PEC licensed and ISO certified, serving clients across all provinces of Pakistan.
              </p>
              <Button asChild>
                <Link to="/contact">Work With Us <ArrowRight className="w-4 h-4" /></Link>
              </Button>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="rounded-3xl overflow-hidden shadow-hero">
              <img src={aboutTeam} alt="Our team" className="w-full h-full object-cover" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="section-padding bg-secondary">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl md:text-5xl text-secondary-foreground mb-4">OUR <span className="text-primary">ACHIEVEMENTS</span></h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {achievements.map((achievement, i) => (
              <motion.div key={achievement} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="flex items-center gap-3 bg-secondary-foreground/5 p-4 rounded-xl">
                <CheckCircle className="w-5 h-5 text-primary shrink-0" />
                <span className="text-secondary-foreground">{achievement}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-padding bg-muted">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl mb-4">OUR <span className="text-primary">VALUES</span></h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, i) => (
              <motion.div key={value.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-card p-8 rounded-2xl shadow-card text-center">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-6">
                  <value.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-display text-xl mb-3">{value.title}</h3>
                <p className="text-muted-foreground text-sm">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl mb-4">OUR <span className="text-primary">LEADERSHIP</span></h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, i) => (
              <motion.div key={member.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-card p-6 rounded-2xl shadow-card text-center">
                <div className="w-24 h-24 bg-gradient-primary rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="font-display text-3xl text-primary-foreground">{member.initials}</span>
                </div>
                <h3 className="font-semibold text-lg">{member.name}</h3>
                <p className="text-muted-foreground text-sm">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding bg-gradient-hero">
        <div className="container-custom text-center">
          <h2 className="font-display text-4xl md:text-5xl text-primary-foreground mb-6">LET'S BUILD <span className="text-primary">TOGETHER</span></h2>
          <p className="text-primary-foreground/70 mb-8 max-w-xl mx-auto">Ready to start your construction project? Get in touch for a free consultation.</p>
          <Button size="lg" variant="hero" asChild>
            <Link to="/contact">Contact Us <ArrowRight className="w-5 h-5" /></Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
}
