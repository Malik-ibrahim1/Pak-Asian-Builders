import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { MapPin } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import projectCommercial from '@/assets/project-commercial.jpg';
import projectResidential from '@/assets/project-residential.jpg';
import projectHealthcare from '@/assets/project-healthcare.jpg';

interface Project {
  id: string;
  title: string;
  description: string | null;
  category: string;
  image_url: string | null;
  location: string | null;
  status: string | null;
  client_name: string | null;
}

const defaultImages: Record<string, string> = {
  commercial: projectCommercial,
  residential: projectResidential,
  healthcare: projectHealthcare,
  industrial: projectCommercial,
  institutional: projectHealthcare,
};

const categories = ['all', 'commercial', 'residential', 'healthcare', 'industrial', 'institutional'];

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (!error && data) {
      setProjects(data);
    }
    setLoading(false);
  };
  
  const filtered = activeCategory === 'all' ? projects : projects.filter(p => p.category === activeCategory);

  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-32 bg-gradient-hero">
        <div className="container-custom">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <h1 className="font-display text-5xl md:text-7xl text-primary-foreground mb-6">
              OUR <span className="text-primary">PROJECTS</span>
            </h1>
            <p className="text-xl text-primary-foreground/80">
              Explore our portfolio of landmark construction projects across Pakistan.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filter & Projects */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-12 justify-center">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-6 py-2 rounded-full font-medium capitalize transition-all ${
                  activeCategory === cat
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Loading */}
          {loading ? (
            <div className="text-center py-12 text-muted-foreground">Loading projects...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No projects found in this category.</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((project, i) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="group overflow-hidden rounded-2xl shadow-card bg-card"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img 
                      src={project.image_url || defaultImages[project.category] || projectCommercial} 
                      alt={project.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                    />
                    <div className="absolute top-4 right-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${project.status === 'completed' ? 'bg-green-500/90 text-white' : 'bg-primary text-primary-foreground'}`}>
                        {project.status === 'completed' ? 'Completed' : 'In Progress'}
                      </span>
                    </div>
                  </div>
                  <div className="p-6">
                    <span className="text-primary text-sm font-medium capitalize">{project.category}</span>
                    <h3 className="font-display text-xl mt-1 mb-2">{project.title}</h3>
                    {project.location && (
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
                        <MapPin className="w-4 h-4" />
                        {project.location}
                      </div>
                    )}
                    {project.description && (
                      <p className="text-muted-foreground text-sm line-clamp-2">{project.description}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
