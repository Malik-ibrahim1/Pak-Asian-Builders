import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Building2, MessageSquare, Plus, Pencil, Trash2, Star, Wrench, Users, BarChart3 } from 'lucide-react';

interface Project {
  id: string;
  title: string;
  description: string | null;
  category: string;
  location: string | null;
  status: string | null;
  featured: boolean | null;
  client_name: string | null;
}

interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: string | null;
  created_at: string;
}

interface Testimonial {
  id: string;
  client_name: string;
  client_role: string | null;
  company: string | null;
  content: string;
  rating: number | null;
  featured: boolean | null;
}

interface Service {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  image_url: string | null;
  linkedin_url: string | null;
  display_order: number | null;
}

interface CompanyStat {
  id: string;
  value: string;
  label: string;
  icon: string | null;
  display_order: number | null;
}

export default function Admin() {
  const { user, isAdmin, loading } = useAuth();
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [companyStats, setCompanyStats] = useState<CompanyStat[]>([]);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [isTestimonialDialogOpen, setIsTestimonialDialogOpen] = useState(false);
  const [isServiceDialogOpen, setIsServiceDialogOpen] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  const [isStatDialogOpen, setIsStatDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editingTeamMember, setEditingTeamMember] = useState<TeamMember | null>(null);
  const [editingStat, setEditingStat] = useState<CompanyStat | null>(null);
  const [projectForm, setProjectForm] = useState({ title: '', description: '', category: 'commercial', location: '', status: 'in-progress', client_name: '', featured: false });
  const [testimonialForm, setTestimonialForm] = useState({ client_name: '', client_role: '', company: '', content: '', rating: 5, featured: false });
  const [serviceForm, setServiceForm] = useState({ title: '', description: '', icon: '' });
  const [teamForm, setTeamForm] = useState({ name: '', role: '', bio: '', image_url: '', linkedin_url: '', display_order: 0 });
  const [statForm, setStatForm] = useState({ value: '', label: '', icon: '', display_order: 0 });

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin]);

  const fetchData = async () => {
    const [projectsRes, inquiriesRes, testimonialsRes, servicesRes, teamRes, statsRes] = await Promise.all([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('contact_inquiries').select('*').order('created_at', { ascending: false }),
      supabase.from('testimonials').select('*').order('created_at', { ascending: false }),
      supabase.from('services').select('*').order('created_at', { ascending: false }),
      supabase.from('team_members').select('*').order('display_order', { ascending: true }),
      supabase.from('company_stats').select('*').order('display_order', { ascending: true }),
    ]);
    if (projectsRes.data) setProjects(projectsRes.data);
    if (inquiriesRes.data) setInquiries(inquiriesRes.data);
    if (testimonialsRes.data) setTestimonials(testimonialsRes.data);
    if (servicesRes.data) setServices(servicesRes.data);
    if (teamRes.data) setTeamMembers(teamRes.data);
    if (statsRes.data) setCompanyStats(statsRes.data);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user || !isAdmin) return <Navigate to="/auth" replace />;

  const handleSaveProject = async () => {
    if (!projectForm.title) { toast({ title: 'Error', description: 'Title is required', variant: 'destructive' }); return; }
    
    if (editingProject) {
      const { error } = await supabase.from('projects').update(projectForm).eq('id', editingProject.id);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Project updated!' });
    } else {
      const { error } = await supabase.from('projects').insert([projectForm]);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Project created!' });
    }
    setIsProjectDialogOpen(false);
    setEditingProject(null);
    setProjectForm({ title: '', description: '', category: 'commercial', location: '', status: 'in-progress', client_name: '', featured: false });
    fetchData();
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Project deleted!' });
    fetchData();
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setProjectForm({
      title: project.title,
      description: project.description || '',
      category: project.category,
      location: project.location || '',
      status: project.status || 'in-progress',
      client_name: project.client_name || '',
      featured: project.featured || false,
    });
    setIsProjectDialogOpen(true);
  };

  const handleSaveTestimonial = async () => {
    if (!testimonialForm.client_name || !testimonialForm.content) { toast({ title: 'Error', description: 'Name and content are required', variant: 'destructive' }); return; }
    
    if (editingTestimonial) {
      const { error } = await supabase.from('testimonials').update(testimonialForm).eq('id', editingTestimonial.id);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Testimonial updated!' });
    } else {
      const { error } = await supabase.from('testimonials').insert([testimonialForm]);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Testimonial created!' });
    }
    setIsTestimonialDialogOpen(false);
    setEditingTestimonial(null);
    setTestimonialForm({ client_name: '', client_role: '', company: '', content: '', rating: 5, featured: false });
    fetchData();
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm('Are you sure you want to delete this testimonial?')) return;
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Testimonial deleted!' });
    fetchData();
  };

  const handleEditTestimonial = (testimonial: Testimonial) => {
    setEditingTestimonial(testimonial);
    setTestimonialForm({
      client_name: testimonial.client_name,
      client_role: testimonial.client_role || '',
      company: testimonial.company || '',
      content: testimonial.content,
      rating: testimonial.rating || 5,
      featured: testimonial.featured || false,
    });
    setIsTestimonialDialogOpen(true);
  };

  const handleUpdateInquiryStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('contact_inquiries').update({ status }).eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Status updated!' });
    fetchData();
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!confirm('Are you sure you want to delete this inquiry?')) return;
    const { error } = await supabase.from('contact_inquiries').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Inquiry deleted!' });
    fetchData();
  };

  const handleSaveService = async () => {
    if (!serviceForm.title) { toast({ title: 'Error', description: 'Title is required', variant: 'destructive' }); return; }
    
    if (editingService) {
      const { error } = await supabase.from('services').update(serviceForm).eq('id', editingService.id);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Service updated!' });
    } else {
      const { error } = await supabase.from('services').insert([serviceForm]);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Service created!' });
    }
    setIsServiceDialogOpen(false);
    setEditingService(null);
    setServiceForm({ title: '', description: '', icon: '' });
    fetchData();
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    const { error } = await supabase.from('services').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Service deleted!' });
    fetchData();
  };

  const handleEditService = (service: Service) => {
    setEditingService(service);
    setServiceForm({
      title: service.title,
      description: service.description || '',
      icon: service.icon || '',
    });
    setIsServiceDialogOpen(true);
  };

  const handleSaveTeamMember = async () => {
    if (!teamForm.name || !teamForm.role) { toast({ title: 'Error', description: 'Name and role are required', variant: 'destructive' }); return; }
    
    if (editingTeamMember) {
      const { error } = await supabase.from('team_members').update(teamForm).eq('id', editingTeamMember.id);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Team member updated!' });
    } else {
      const { error } = await supabase.from('team_members').insert([teamForm]);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Team member added!' });
    }
    setIsTeamDialogOpen(false);
    setEditingTeamMember(null);
    setTeamForm({ name: '', role: '', bio: '', image_url: '', linkedin_url: '', display_order: 0 });
    fetchData();
  };

  const handleDeleteTeamMember = async (id: string) => {
    if (!confirm('Are you sure you want to delete this team member?')) return;
    const { error } = await supabase.from('team_members').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Team member deleted!' });
    fetchData();
  };

  const handleEditTeamMember = (member: TeamMember) => {
    setEditingTeamMember(member);
    setTeamForm({
      name: member.name,
      role: member.role,
      bio: member.bio || '',
      image_url: member.image_url || '',
      linkedin_url: member.linkedin_url || '',
      display_order: member.display_order || 0,
    });
    setIsTeamDialogOpen(true);
  };

  const handleSaveStat = async () => {
    if (!statForm.value || !statForm.label) { toast({ title: 'Error', description: 'Value and label are required', variant: 'destructive' }); return; }
    
    if (editingStat) {
      const { error } = await supabase.from('company_stats').update(statForm).eq('id', editingStat.id);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Stat updated!' });
    } else {
      const { error } = await supabase.from('company_stats').insert([statForm]);
      if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
      toast({ title: 'Stat created!' });
    }
    setIsStatDialogOpen(false);
    setEditingStat(null);
    setStatForm({ value: '', label: '', icon: '', display_order: 0 });
    fetchData();
  };

  const handleDeleteStat = async (id: string) => {
    if (!confirm('Are you sure you want to delete this stat?')) return;
    const { error } = await supabase.from('company_stats').delete().eq('id', id);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Stat deleted!' });
    fetchData();
  };

  const handleEditStat = (stat: CompanyStat) => {
    setEditingStat(stat);
    setStatForm({
      value: stat.value,
      label: stat.label,
      icon: stat.icon || '',
      display_order: stat.display_order || 0,
    });
    setIsStatDialogOpen(true);
  };

  return (
    <Layout showFooter={false}>
      <div className="section-padding bg-muted min-h-screen">
        <div className="container-custom">
          <div className="mb-8">
            <h1 className="font-display text-4xl md:text-5xl mb-2">ADMIN <span className="text-primary">DASHBOARD</span></h1>
            <p className="text-muted-foreground">Manage your Pak Asian Builders website content.</p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-6 gap-6 mb-8">
            <div className="bg-card p-6 rounded-2xl shadow-card">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
                <span className="font-display text-3xl text-primary">{projects.length}</span>
              </div>
              <h3 className="font-semibold text-lg mt-4">Projects</h3>
            </div>
            <div className="bg-card p-6 rounded-2xl shadow-card">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Wrench className="w-6 h-6 text-primary" />
                </div>
                <span className="font-display text-3xl text-primary">{services.length}</span>
              </div>
              <h3 className="font-semibold text-lg mt-4">Services</h3>
            </div>
            <div className="bg-card p-6 rounded-2xl shadow-card">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <span className="font-display text-3xl text-primary">{teamMembers.length}</span>
              </div>
              <h3 className="font-semibold text-lg mt-4">Team</h3>
            </div>
            <div className="bg-card p-6 rounded-2xl shadow-card">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
                <span className="font-display text-3xl text-primary">{companyStats.length}</span>
              </div>
              <h3 className="font-semibold text-lg mt-4">Stats</h3>
            </div>
            <div className="bg-card p-6 rounded-2xl shadow-card">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-primary" />
                </div>
                <span className="font-display text-3xl text-primary">{inquiries.length}</span>
              </div>
              <h3 className="font-semibold text-lg mt-4">Inquiries</h3>
            </div>
            <div className="bg-card p-6 rounded-2xl shadow-card">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Star className="w-6 h-6 text-primary" />
                </div>
                <span className="font-display text-3xl text-primary">{testimonials.length}</span>
              </div>
              <h3 className="font-semibold text-lg mt-4">Testimonials</h3>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="projects" className="space-y-6">
            <TabsList className="grid w-full max-w-3xl grid-cols-6">
              <TabsTrigger value="projects">Projects</TabsTrigger>
              <TabsTrigger value="services">Services</TabsTrigger>
              <TabsTrigger value="team">Team</TabsTrigger>
              <TabsTrigger value="stats">Stats</TabsTrigger>
              <TabsTrigger value="inquiries">Inquiries</TabsTrigger>
              <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
            </TabsList>

            {/* Projects Tab */}
            <TabsContent value="projects">
              <div className="bg-card p-6 rounded-2xl shadow-card">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="font-display text-2xl">MANAGE <span className="text-primary">PROJECTS</span></h2>
                  <Dialog open={isProjectDialogOpen} onOpenChange={(open) => { setIsProjectDialogOpen(open); if (!open) { setEditingProject(null); setProjectForm({ title: '', description: '', category: 'commercial', location: '', status: 'in-progress', client_name: '', featured: false }); } }}>
                    <DialogTrigger asChild>
                      <Button><Plus className="w-4 h-4 mr-2" />Add Project</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="font-display text-2xl">{editingProject ? 'Edit' : 'Add'} Project</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div><Label>Title *</Label><Input value={projectForm.title} onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })} /></div>
                        <div><Label>Description</Label><Textarea value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} /></div>
                        <div className="grid grid-cols-2 gap-4">
                          <div><Label>Category</Label>
                            <Select value={projectForm.category} onValueChange={(v) => setProjectForm({ ...projectForm, category: v })}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="commercial">Commercial</SelectItem>
                                <SelectItem value="residential">Residential</SelectItem>
                                <SelectItem value="industrial">Industrial</SelectItem>
                                <SelectItem value="healthcare">Healthcare</SelectItem>
                                <SelectItem value="institutional">Institutional</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div><Label>Status</Label>
                            <Select value={projectForm.status} onValueChange={(v) => setProjectForm({ ...projectForm, status: v })}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="in-progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div><Label>Location</Label><Input value={projectForm.location} onChange={(e) => setProjectForm({ ...projectForm, location: e.target.value })} placeholder="Karachi, Pakistan" /></div>
                        <div><Label>Client Name</Label><Input value={projectForm.client_name} onChange={(e) => setProjectForm({ ...projectForm, client_name: e.target.value })} /></div>
                        <div className="flex items-center gap-2">
                          <input type="checkbox" id="featured" checked={projectForm.featured} onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.checked })} className="w-4 h-4" />
                          <Label htmlFor="featured">Featured Project</Label>
                        </div>
                        <Button onClick={handleSaveProject} className="w-full">{editingProject ? 'Update' : 'Create'} Project</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="space-y-4">
                  {projects.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No projects yet. Add your first project!</p>
                  ) : projects.map((project) => (
                    <div key={project.id} className="flex items-center justify-between p-4 bg-muted rounded-xl">
                      <div>
                        <h3 className="font-semibold">{project.title} {project.featured && <span className="text-primary text-xs">★ Featured</span>}</h3>
                        <p className="text-muted-foreground text-sm">{project.category} • {project.location || 'No location'} • {project.status}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEditProject(project)}><Pencil className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteProject(project.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Services Tab */}
            <TabsContent value="services">
              <div className="bg-card p-6 rounded-2xl shadow-card">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="font-display text-2xl">MANAGE <span className="text-primary">SERVICES</span></h2>
                  <Dialog open={isServiceDialogOpen} onOpenChange={(open) => { setIsServiceDialogOpen(open); if (!open) { setEditingService(null); setServiceForm({ title: '', description: '', icon: '' }); } }}>
                    <DialogTrigger asChild>
                      <Button><Plus className="w-4 h-4 mr-2" />Add Service</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="font-display text-2xl">{editingService ? 'Edit' : 'Add'} Service</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div><Label>Title *</Label><Input value={serviceForm.title} onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })} placeholder="Commercial Construction" /></div>
                        <div><Label>Description</Label><Textarea rows={4} value={serviceForm.description} onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} placeholder="Describe the service..." /></div>
                        <div><Label>Icon (Lucide icon name)</Label><Input value={serviceForm.icon} onChange={(e) => setServiceForm({ ...serviceForm, icon: e.target.value })} placeholder="Building2, Hammer, HardHat, etc." /></div>
                        <Button onClick={handleSaveService} className="w-full">{editingService ? 'Update' : 'Create'} Service</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="space-y-4">
                  {services.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No services yet. Add your first service!</p>
                  ) : services.map((service) => (
                    <div key={service.id} className="flex items-center justify-between p-4 bg-muted rounded-xl">
                      <div>
                        <h3 className="font-semibold">{service.title}</h3>
                        <p className="text-muted-foreground text-sm line-clamp-2">{service.description || 'No description'}</p>
                        {service.icon && <p className="text-xs text-primary mt-1">Icon: {service.icon}</p>}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEditService(service)}><Pencil className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteService(service.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Team Tab */}
            <TabsContent value="team">
              <div className="bg-card p-6 rounded-2xl shadow-card">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="font-display text-2xl">MANAGE <span className="text-primary">TEAM</span></h2>
                  <Dialog open={isTeamDialogOpen} onOpenChange={(open) => { setIsTeamDialogOpen(open); if (!open) { setEditingTeamMember(null); setTeamForm({ name: '', role: '', bio: '', image_url: '', linkedin_url: '', display_order: 0 }); } }}>
                    <DialogTrigger asChild>
                      <Button><Plus className="w-4 h-4 mr-2" />Add Member</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="font-display text-2xl">{editingTeamMember ? 'Edit' : 'Add'} Team Member</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div><Label>Name *</Label><Input value={teamForm.name} onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })} placeholder="John Smith" /></div>
                        <div><Label>Role *</Label><Input value={teamForm.role} onChange={(e) => setTeamForm({ ...teamForm, role: e.target.value })} placeholder="Project Manager" /></div>
                        <div><Label>Bio</Label><Textarea rows={3} value={teamForm.bio} onChange={(e) => setTeamForm({ ...teamForm, bio: e.target.value })} placeholder="Brief description..." /></div>
                        <div><Label>Image URL</Label><Input value={teamForm.image_url} onChange={(e) => setTeamForm({ ...teamForm, image_url: e.target.value })} placeholder="https://..." /></div>
                        <div><Label>LinkedIn URL</Label><Input value={teamForm.linkedin_url} onChange={(e) => setTeamForm({ ...teamForm, linkedin_url: e.target.value })} placeholder="https://linkedin.com/in/..." /></div>
                        <div><Label>Display Order</Label><Input type="number" value={teamForm.display_order} onChange={(e) => setTeamForm({ ...teamForm, display_order: parseInt(e.target.value) || 0 })} /></div>
                        <Button onClick={handleSaveTeamMember} className="w-full">{editingTeamMember ? 'Update' : 'Add'} Member</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="space-y-4">
                  {teamMembers.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No team members yet. Add your first team member!</p>
                  ) : teamMembers.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-4 bg-muted rounded-xl">
                      <div className="flex items-center gap-4">
                        {member.image_url && <img src={member.image_url} alt={member.name} className="w-12 h-12 rounded-full object-cover" />}
                        <div>
                          <h3 className="font-semibold">{member.name}</h3>
                          <p className="text-muted-foreground text-sm">{member.role}</p>
                          {member.bio && <p className="text-sm mt-1 line-clamp-1">{member.bio}</p>}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEditTeamMember(member)}><Pencil className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteTeamMember(member.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Stats Tab */}
            <TabsContent value="stats">
              <div className="bg-card p-6 rounded-2xl shadow-card">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="font-display text-2xl">MANAGE <span className="text-primary">STATS</span></h2>
                  <Dialog open={isStatDialogOpen} onOpenChange={(open) => { setIsStatDialogOpen(open); if (!open) { setEditingStat(null); setStatForm({ value: '', label: '', icon: '', display_order: 0 }); } }}>
                    <DialogTrigger asChild>
                      <Button><Plus className="w-4 h-4 mr-2" />Add Stat</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="font-display text-2xl">{editingStat ? 'Edit' : 'Add'} Stat</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div><Label>Value *</Label><Input value={statForm.value} onChange={(e) => setStatForm({ ...statForm, value: e.target.value })} placeholder="500+" /></div>
                        <div><Label>Label *</Label><Input value={statForm.label} onChange={(e) => setStatForm({ ...statForm, label: e.target.value })} placeholder="Projects Completed" /></div>
                        <div><Label>Icon (Lucide icon name)</Label><Input value={statForm.icon} onChange={(e) => setStatForm({ ...statForm, icon: e.target.value })} placeholder="Building2, Award, Users, etc." /></div>
                        <div><Label>Display Order</Label><Input type="number" value={statForm.display_order} onChange={(e) => setStatForm({ ...statForm, display_order: parseInt(e.target.value) || 0 })} /></div>
                        <Button onClick={handleSaveStat} className="w-full">{editingStat ? 'Update' : 'Create'} Stat</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="space-y-4">
                  {companyStats.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No stats yet. Add your first stat!</p>
                  ) : companyStats.map((stat) => (
                    <div key={stat.id} className="flex items-center justify-between p-4 bg-muted rounded-xl">
                      <div>
                        <h3 className="font-semibold text-lg">{stat.value}</h3>
                        <p className="text-muted-foreground text-sm">{stat.label}</p>
                        {stat.icon && <p className="text-xs text-primary mt-1">Icon: {stat.icon}</p>}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEditStat(stat)}><Pencil className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteStat(stat.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Inquiries Tab */}
            <TabsContent value="inquiries">
              <div className="bg-card p-6 rounded-2xl shadow-card">
                <h2 className="font-display text-2xl mb-6">CONTACT <span className="text-primary">INQUIRIES</span></h2>
                <div className="space-y-4">
                  {inquiries.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No inquiries yet.</p>
                  ) : inquiries.map((inquiry) => (
                    <div key={inquiry.id} className="p-4 bg-muted rounded-xl">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold">{inquiry.name}</h3>
                          <p className="text-muted-foreground text-sm">{inquiry.email} • {inquiry.phone || 'No phone'}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Select value={inquiry.status || 'pending'} onValueChange={(v) => handleUpdateInquiryStatus(inquiry.id, v)}>
                            <SelectTrigger className="w-32 h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="contacted">Contacted</SelectItem>
                              <SelectItem value="resolved">Resolved</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteInquiry(inquiry.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                        </div>
                      </div>
                      {inquiry.subject && <p className="text-sm font-medium mb-1">Subject: {inquiry.subject}</p>}
                      <p className="text-sm text-muted-foreground">{inquiry.message}</p>
                      <p className="text-xs text-muted-foreground mt-2">{new Date(inquiry.created_at).toLocaleDateString('en-PK', { dateStyle: 'medium' })}</p>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Testimonials Tab */}
            <TabsContent value="testimonials">
              <div className="bg-card p-6 rounded-2xl shadow-card">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="font-display text-2xl">MANAGE <span className="text-primary">TESTIMONIALS</span></h2>
                  <Dialog open={isTestimonialDialogOpen} onOpenChange={(open) => { setIsTestimonialDialogOpen(open); if (!open) { setEditingTestimonial(null); setTestimonialForm({ client_name: '', client_role: '', company: '', content: '', rating: 5, featured: false }); } }}>
                    <DialogTrigger asChild>
                      <Button><Plus className="w-4 h-4 mr-2" />Add Testimonial</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="font-display text-2xl">{editingTestimonial ? 'Edit' : 'Add'} Testimonial</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div><Label>Client Name *</Label><Input value={testimonialForm.client_name} onChange={(e) => setTestimonialForm({ ...testimonialForm, client_name: e.target.value })} /></div>
                        <div className="grid grid-cols-2 gap-4">
                          <div><Label>Role</Label><Input value={testimonialForm.client_role} onChange={(e) => setTestimonialForm({ ...testimonialForm, client_role: e.target.value })} placeholder="CEO" /></div>
                          <div><Label>Company</Label><Input value={testimonialForm.company} onChange={(e) => setTestimonialForm({ ...testimonialForm, company: e.target.value })} /></div>
                        </div>
                        <div><Label>Content *</Label><Textarea rows={4} value={testimonialForm.content} onChange={(e) => setTestimonialForm({ ...testimonialForm, content: e.target.value })} /></div>
                        <div><Label>Rating (1-5)</Label><Input type="number" min={1} max={5} value={testimonialForm.rating} onChange={(e) => setTestimonialForm({ ...testimonialForm, rating: parseInt(e.target.value) || 5 })} /></div>
                        <div className="flex items-center gap-2">
                          <input type="checkbox" id="featuredT" checked={testimonialForm.featured} onChange={(e) => setTestimonialForm({ ...testimonialForm, featured: e.target.checked })} className="w-4 h-4" />
                          <Label htmlFor="featuredT">Featured Testimonial</Label>
                        </div>
                        <Button onClick={handleSaveTestimonial} className="w-full">{editingTestimonial ? 'Update' : 'Create'} Testimonial</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="space-y-4">
                  {testimonials.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">No testimonials yet. Add your first testimonial!</p>
                  ) : testimonials.map((testimonial) => (
                    <div key={testimonial.id} className="flex items-center justify-between p-4 bg-muted rounded-xl">
                      <div>
                        <h3 className="font-semibold">{testimonial.client_name} {testimonial.featured && <span className="text-primary text-xs">★ Featured</span>}</h3>
                        <p className="text-muted-foreground text-sm">{testimonial.client_role}{testimonial.company ? ` at ${testimonial.company}` : ''}</p>
                        <p className="text-sm mt-1 line-clamp-2">{testimonial.content}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEditTestimonial(testimonial)}><Pencil className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteTestimonial(testimonial.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
