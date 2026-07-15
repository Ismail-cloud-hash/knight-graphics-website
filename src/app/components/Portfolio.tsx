import { motion, useScroll, useTransform } from 'motion/react';
import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Badge } from './ui/badge';
import { ExternalLink, Filter, Sparkles, TrendingUp, Award } from 'lucide-react';
import { portfolioDB, statsDB, type PortfolioProject, type HomepageStat } from '../lib/db';

interface PortfolioProps {
  onNavigate: (section: string) => void;
}

const CATEGORIES = ['All', 'Branding', 'Web Design', 'Social Media', 'Video', 'Packaging', 'Print', 'Billing & POS'] as const;

export function Portfolio({ onNavigate }: PortfolioProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [projects,  setProjects]  = useState<PortfolioProject[]>([]);
  const [stats,     setStats]     = useState<Pick<HomepageStat, 'projects_completed' | 'happy_clients' | 'years_experience' | 'client_satisfaction'>>({
    projects_completed:  '20+',
    happy_clients:       '10+',
    years_experience:    '3+',
    client_satisfaction: '100%',
  });

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const scale   = useTransform(scrollYProgress, [0, 1], [1, 0.8]);

  // Load from Supabase
  useEffect(() => {
    async function load() {
      try {
        const [projects, st] = await Promise.all([portfolioDB.list(), statsDB.get()]);
        if (projects.length > 0) setProjects(projects);
        if (st) setStats(st);
      } catch (e) {
        console.warn('Portfolio: Supabase load failed.', e);
      }
    }
    load();
  }, []);

  const filtered = selectedFilter === 'All'
    ? projects
    : projects.filter(p => p.category === selectedFilter);

  const statItems = [
    { number: stats.client_satisfaction, label: 'Client Satisfaction', icon: '😊' },
    { number: stats.projects_completed,  label: 'Projects Completed',  icon: '🚀' },
    { number: stats.happy_clients,       label: 'Happy Clients',       icon: '👥' },
    { number: stats.years_experience,    label: 'Years Experience',    icon: '⭐' },
  ];

  return (
    <div className="relative bg-black min-h-screen">

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section ref={heroRef} className="relative py-40 overflow-hidden" style={{ position: 'relative' }}>
        <div className="absolute inset-0">
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-red-500/20 via-black to-black"
            animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
            transition={{ duration: 15, repeat: Infinity, repeatType: 'reverse' }}
            style={{ backgroundSize: '400% 400%' }}
          />
          {[...Array(30)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-red-500/20 rounded-full"
              initial={{ x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000), y: Math.random() * 600 }}
              animate={{ y: [null, Math.random() * 600], opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: Math.random() * 10 + 10, repeat: Infinity, ease: 'linear' }}
            />
          ))}
        </div>

        <motion.div
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
          style={{ opacity, scale }}
        >
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.6, 0.05, 0.01, 0.9] }}>
            <div className="space-y-8">

            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full border border-red-500/20 bg-red-500/5">

              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />

              <span className="text-xs tracking-[0.35em] uppercase text-red-400 font-semibold">
                Selected Projects
              </span>

            </div>

            <h1 className="text-5xl md:text-6xl xl:text-7xl font-extrabold leading-[1.05] tracking-[-0.04em] text-white">

              Work That

              <br />

              <span className="text-red-500">
                Speaks For Itself.
              </span>

            </h1>

            <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-400 leading-8">

              Every project reflects our passion for design,
              strategy, and innovation—crafted to help brands
              stand out and achieve measurable results.

            </p>

          </div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Filter bar ─────────────────────────────────────────────── */}
      <section className="py-8 bg-black/95 backdrop-blur-xl sticky top-24 z-40 border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="flex items-center justify-center gap-3 md:gap-4 flex-wrap"
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          >
            <div className="hidden sm:flex items-center mr-2">
              <Filter className="w-5 h-5 text-red-500" />
            </div>
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat}
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              >
                <Button
                  onClick={() => setSelectedFilter(cat)}
                  variant="outline"
                  className={`relative overflow-hidden transition-all duration-300 font-semibold whitespace-nowrap px-5 py-2.5 text-sm md:text-base min-h-[44px] ${
                    selectedFilter === cat
                      ? 'bg-[#FF2D2D] border-[#FF2D2D] text-white shadow-lg shadow-red-500/60'
                      : 'bg-[#1A1A1A] border-[#333333] text-white hover:bg-[#FF2D2D] hover:border-[#FF2D2D]'
                  }`}
                >
                  <span className="relative z-10 font-semibold">{cat}</span>
                  {selectedFilter === cat && (
                    <motion.div
                      className="absolute -inset-1 bg-[#FF2D2D] blur-md -z-10"
                      animate={{ opacity: [0.4, 0.7, 0.4], scale: [0.95, 1.05, 0.95] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  )}
                </Button>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Project Grid ───────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-b from-black via-gray-950 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                layout
                className="group"
              >
                <Card className="overflow-hidden bg-gradient-to-br from-gray-900/50 via-black to-black border-2 border-gray-800 hover:border-red-500/50 transition-all duration-500 h-full backdrop-blur-sm relative rounded-2xl shadow-2xl hover:shadow-red-500/30">
                  <motion.div className="absolute inset-0 bg-gradient-to-br from-red-500/0 to-red-500/0 group-hover:from-red-500/20 group-hover:to-transparent transition-all duration-500 pointer-events-none rounded-2xl" />
                  <motion.div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-red-500 rounded-2xl blur-lg opacity-0 group-hover:opacity-30 transition-opacity duration-500" />

                  <CardContent className="p-0 relative z-10">
                    {/* Cover image */}
                    <div className="relative aspect-video overflow-hidden">
                      <motion.div whileHover={{ scale: 1.15 }} transition={{ duration: 0.8, ease: 'easeOut' }}>
                        <ImageWithFallback src={project.cover_image ?? ''} alt={project.title} className="w-full h-full object-cover" />
                      </motion.div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent opacity-70 group-hover:opacity-95 transition-opacity duration-500" />
                      <motion.div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: 'radial-gradient(circle at center, rgba(239,68,68,0.3), transparent 60%)' }} />

                      {/* Hover overlay */}
                      <motion.div className="absolute inset-0 flex flex-col items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-all duration-500" initial={{ y: 30 }} whileHover={{ y: 0 }}>
                        {project.external_link && (
                          <motion.div whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.95 }}>
                            <Button variant="outline" className="backdrop-blur-md font-bold shadow-xl" onClick={() => window.open(project.external_link!, '_blank')}>
                              <ExternalLink className="w-4 h-4 mr-2" />View Project
                            </Button>
                          </motion.div>
                        )}
                        {project.results && (
                          <motion.div initial={{ scale: 0 }} whileHover={{ scale: 1 }} transition={{ delay: 0.1 }} className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-500 backdrop-blur-md text-white px-6 py-3 rounded-full shadow-xl">
                            <TrendingUp className="w-5 h-5" />
                            <span className="font-bold">{project.results}</span>
                          </motion.div>
                        )}
                      </motion.div>

                      {/* Category badge */}
                      <div className="absolute top-4 right-4">
                        <Badge className="bg-gradient-to-r from-red-600 to-red-500 text-white shadow-2xl backdrop-blur-sm px-4 py-2 text-sm font-bold border border-white/20">
                          {project.category}
                        </Badge>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 bg-gradient-to-b from-black/50 to-black">
                      <h3 className="text-2xl font-black text-white mb-1 group-hover:text-red-500 transition-colors duration-300">{project.title}</h3>
                      {project.client_name && <p className="text-red-400 text-sm font-semibold mb-2">{project.client_name}</p>}
                      <p className="text-gray-400 mb-4 leading-relaxed line-clamp-2">{project.description}</p>
                      {project.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {project.tags.map((tag, ti) => (
                            <Badge key={ti} variant="outline" className="border-gray-700 text-gray-400 text-xs hover:border-red-500 hover:text-red-500 hover:bg-red-500/10 transition-all duration-300 font-semibold">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {filtered.length === 0 && (
            <motion.div className="text-center py-20" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <p className="text-gray-400 text-xl">No projects found in this category.</p>
            </motion.div>
          )}
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-r from-red-600 via-red-500 to-red-600 relative overflow-hidden">
        <motion.div
          className="absolute inset-0"
          animate={{ backgroundImage: ['radial-gradient(circle at 20% 50%, rgba(0,0,0,0.4) 0%, transparent 50%)', 'radial-gradient(circle at 80% 50%, rgba(0,0,0,0.4) 0%, transparent 50%)', 'radial-gradient(circle at 20% 50%, rgba(0,0,0,0.4) 0%, transparent 50%)'] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <Award className="w-16 h-16 text-white mx-auto mb-6" />
            <h2 className="text-5xl md:text-6xl font-black text-white mb-4">Results That Matter</h2>
            <p className="text-xl md:text-2xl text-white/95">Our portfolio speaks through measurable success</p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {statItems.map((stat, i) => (
              <motion.div
                key={i}
                className="text-center backdrop-blur-sm bg-white/10 p-8 rounded-2xl border border-white/20"
                initial={{ opacity: 0, scale: 0.5, y: 50 }} whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.1, type: 'spring' }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className="text-4xl mb-3">{stat.icon}</div>
                <div className="text-5xl md:text-7xl font-black text-white mb-3">{stat.number}</div>
                <div className="text-white/95 font-semibold">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────── */}
      <section className="py-32 bg-black relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.15),transparent_70%)]" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <motion.div className="inline-block mb-8" animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 4, repeat: Infinity }}>
              <Sparkles className="w-20 h-20 text-red-500 mx-auto" />
            </motion.div>
            <h2 className="text-5xl md:text-7xl font-black text-white mb-6">Ready to Start Your <span className="text-red-500">Project</span>?</h2>
            <p className="text-xl md:text-2xl text-gray-300 mb-12 leading-relaxed">Let's create something extraordinary together.</p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button size="lg" onClick={() => onNavigate('contact')} className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 text-white px-10 py-7 text-lg font-semibold shadow-2xl shadow-red-500/50">
                  Get Started Now
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button size="lg" variant="outline" onClick={() => onNavigate('services')} className="px-10 py-7 text-lg font-semibold">
                  View Our Services
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
