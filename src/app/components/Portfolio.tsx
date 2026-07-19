


import { motion, useScroll, useTransform, useMotionValue, useSpring, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Badge } from './ui/badge';
import { ExternalLink, Filter, Sparkles, TrendingUp, Award, ArrowUpRight } from 'lucide-react';
import { portfolioDB, statsDB, type PortfolioProject, type HomepageStat } from '../lib/db';

interface PortfolioProps {
  onNavigate: (section: string) => void;
}

const CATEGORIES = ['All', 'Branding', 'Web Design', 'Social Media', 'Video', 'Packaging', 'Print', 'Billing & POS'] as const;

/* Asymmetric editorial grid rhythm — cycles every 6 tiles so the
   grid never collapses into an ordinary uniform layout, at any length. */
const GRID_PATTERN = [
  'lg:col-span-2 lg:row-span-2',
  '',
  '',
  'lg:row-span-2',
  '',
  '',
];

/* ── Magnetic wrapper — used on the CTA buttons for a premium, physical feel ── */
function Magnetic({ children, strength = 16 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 18, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 200, damping: 18, mass: 0.3 });

  const onMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const r = ref.current!.getBoundingClientRect();
      x.set(((e.clientX - r.left - r.width / 2) / r.width) * strength);
      y.set(((e.clientY - r.top - r.height / 2) / r.height) * strength);
    },
    [strength, x, y]
  );
  const onLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}>
      <motion.div style={{ x: sx, y: sy }}>{children}</motion.div>
    </div>
  );
}

/* ── Ambient texture — noise + hairline grid, reused across the dark sections ── */
function GrainOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
    </div>
  );
}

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
    <div className="relative bg-[#050505] min-h-screen">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Anton&family=JetBrains+Mono:wght@400;500&display=swap');
        .kg-display { font-family: 'Anton', sans-serif; }
        .kg-mono { font-family: 'JetBrains Mono', monospace; }
        .kg-chrome {
          background: linear-gradient(180deg, #fff 0%, #cfcfcf 35%, #6f6f6f 55%, #fdfdfd 80%, #8a8a8a 100%);
          -webkit-background-clip: text; background-clip: text; color: transparent;
        }
        .kg-glass {
          background: rgba(255,255,255,0.045);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }
        .kg-ring-hover::before {
          content: '';
          position: absolute; inset: 0; border-radius: inherit; padding: 1px;
          background: linear-gradient(120deg, transparent, rgba(255,45,45,.8), transparent);
          background-size: 250% 250%; background-position: 0% 0%;
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude;
          opacity: 0; transition: opacity .5s ease, background-position 1.2s ease;
          pointer-events: none;
        }
        .kg-ring-hover:hover::before { opacity: 1; background-position: 100% 100%; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section ref={heroRef} className="relative pt-28 pb-20 md:pt-40 md:pb-28 overflow-hidden">
        <div className="absolute inset-0">
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-red-600/25 via-black to-black"
            animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
            transition={{ duration: 15, repeat: Infinity, repeatType: 'reverse' }}
            style={{ backgroundSize: '400% 400%' }}
          />
          <GrainOverlay />
          {[...Array(24)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-[3px] h-[3px] rounded-full bg-red-500/40"
              style={{ boxShadow: '0 0 8px 1px rgba(255,45,45,.4)' }}
              initial={{ x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000), y: Math.random() * 600 }}
              animate={{ y: [null, Math.random() * 600], opacity: [0.15, 0.7, 0.15] }}
              transition={{ duration: Math.random() * 10 + 10, repeat: Infinity, ease: 'linear' }}
            />
          ))}
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#050505] to-transparent" />
        </div>

        <motion.div
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
          style={{ opacity, scale }}
        >
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.6, 0.05, 0.01, 0.9] }}>
            <div className="space-y-8 flex flex-col items-center">

              <span className="">
                <span className="relative flex h-1.5 w-1.5">
                  
                 
                </span>
                
              </span>

              <h1 className="kg-display uppercase text-5xl sm:text-6xl md:text-7xl xl:text-8xl leading-[0.9] tracking-tight text-white">
                Work That
                <br />
                <span className="kg-chrome">Speaks For Itself.</span>
              </h1>

              <p className="max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-white/50 leading-7 md:leading-8">
                Every project reflects our passion for design, strategy, and innovation
                &mdash; crafted to help brands stand out and achieve measurable results.
              </p>

            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── Filter bar ─────────────────────────────────────────────── */}
      <section className="py-6 bg-[#050505]/80 backdrop-blur-2xl sticky top-24 z-40 border-y border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="flex items-center justify-start sm:justify-center gap-2 flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar py-1"
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          >
            <div className="hidden sm:flex items-center mr-1 shrink-0">
              <Filter className="w-4 h-4 text-red-500" />
            </div>
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat}
                className="relative shrink-0"
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
                whileTap={{ scale: 0.95 }}
              >
                {selectedFilter === cat && (
                  <motion.div
                    layoutId="activeFilterPill"
                    className="absolute inset-0 rounded-full bg-[#FF2D2D] shadow-lg shadow-red-600/40"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <Button
                  onClick={() => setSelectedFilter(cat)}
                  variant="outline"
                  className={`relative z-10 overflow-hidden transition-colors duration-300 font-semibold whitespace-nowrap px-5 py-2.5 text-sm min-h-[44px] rounded-full border-0 ${
                    selectedFilter === cat
                      ? 'bg-transparent text-white'
                      : 'bg-white/[0.03] text-white/60 hover:bg-white/[0.08] hover:text-white border border-white/10'
                  }`}
                >
                  {cat}
                </Button>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

           {/* ── Project Grid ───────────────────────────────────────────── */}
      <section className="relative py-32 bg-[#050505] overflow-hidden">
        {/* Cinematic background layers */}
        <div className="pointer-events-none absolute inset-0">
          <div
            className="absolute -top-52 -left-52 w-[700px] h-[700px] rounded-full opacity-[0.35] blur-[140px]"
            style={{ background: 'radial-gradient(circle, rgba(255,45,45,0.28), transparent 70%)' }}
          />
          <div
            className="absolute top-1/4 -right-52 w-[620px] h-[620px] rounded-full opacity-[0.25] blur-[140px]"
            style={{ background: 'radial-gradient(circle, rgba(255,45,45,0.2), transparent 70%)' }}
          />
          <div
            className="absolute bottom-0 left-1/4 w-[800px] h-[440px] opacity-[0.18] blur-[160px]"
            style={{ background: 'radial-gradient(ellipse, rgba(255,255,255,0.1), transparent 70%)' }}
          />
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
            }}
          />
        </div>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-flow-dense grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[300px] llg:auto-rows-[520px] gap-6 lg:gap-8">
            {filtered.map((project, i) => {
              const span =
                [
'lg:col-span-2 lg:row-span-2',
'lg:col-span-2',
'lg:col-span-2',
'lg:col-span-2',
'lg:col-span-2'
][i % 5];
              const num = String(i + 1).padStart(2, '0');

              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.7, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  layout
                  whileHover={{ y: -6 }}
                  className={`group relative ${span}`}
                >
                  {/* Gradient border glow */}
                  <motion.div
                    className="absolute -inset-px rounded-[28px] opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                    style={{
                      background:
                        'linear-gradient(140deg, rgba(255,45,45,0.65), rgba(255,255,255,0.1) 35%, rgba(255,45,45,0.05) 60%, rgba(255,45,45,0.4))',
                    }}
                  />
                  <motion.div
                    className="absolute -inset-6 rounded-[28px] opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-700 pointer-events-none"
                    style={{ background: 'radial-gradient(circle at 30% 20%, rgba(255,45,45,0.35), transparent 65%)' }}
                  />

                  <Card
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty('--spot-x', `${((e.clientX - rect.left) / rect.width) * 100}%`);
                      e.currentTarget.style.setProperty('--spot-y', `${((e.clientY - rect.top) / rect.height) * 100}%`);
                    }}
                    className="relative h-full overflow-hidden bg-[#0a0a0a] border border-white/[0.08] group-hover:border-white/[0.02] transition-all duration-700 rounded-[28px] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.7)] group-hover:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9),0_0_60px_-15px_rgba(255,45,45,0.35)]"
                  >
                    <CardContent className="p-0 relative h-full">
                      {/* Mouse spotlight */}
                      <div
                        className="absolute inset-0 z-[15] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none mix-blend-overlay"
                        style={{
                          background:
                            'radial-gradient(circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(255,255,255,0.18), transparent 42%)',
                        }}
                      />

                      {/* Cover image */}
                      <div className="absolute inset-0 overflow-hidden rounded-[28px]">
                        <motion.div
                          className="w-full h-full"
                          whileHover={{ scale: 1.1, rotate: 0.6 }}
                          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                          style={{ filter: 'contrast(1.08) saturate(1.05)' }}
                        >
                          <ImageWithFallback
                            src={project.cover_image ?? ''}
                            alt={project.title}
                            className="w-full h-full object-cover"
                          />
                        </motion.div>

                        {/* Vignette + gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/65 to-black/15 group-hover:from-black group-hover:via-black/80 transition-all duration-700" />
                        <div
                          className="absolute inset-0"
                          style={{ boxShadow: 'inset 0 0 140px 40px rgba(0,0,0,0.75)' }}
                        />
                        <div
                          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                          style={{ background: 'radial-gradient(circle at 25% 15%, rgba(255,45,45,0.28), transparent 55%)' }}
                        />

                        {/* Light sweep */}
                        <motion.div
                          className="absolute inset-0 opacity-0 group-hover:opacity-100"
                          initial={{ x: '-130%' }}
                          whileHover={{ x: '130%' }}
                          transition={{ duration: 1.3, ease: 'easeInOut' }}
                          style={{
                            background:
                              'linear-gradient(75deg, transparent 40%, rgba(255,255,255,0.1) 50%, transparent 60%)',
                          }}
                        />
                      </div>

                      {/* Watermark number, integrated into the artwork */}
                      <div className="flex flex-col justify-end h-full-left-3 lg:-left-5 select-none pointer-events-none overflow-hidden">
                        <span className="text-[120px] lg:text-[160px] font-black leading-none text-white/[0.03] group-hover:text-white/[0.05] transition-colors duration-700 tracking-tighter">
                          {num}
                        </span>
                      </div>

                      {/* Category badge */}
                      <div className="absolute top-5 right-5 z-20">
                        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.3 }}>
                          <Badge className="bg-white/[0.05] backdrop-blur-xl text-white/85 border border-white/[0.14] px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.16em] uppercase rounded-full shadow-[0_4px_16px_-4px_rgba(0,0,0,0.6)] group-hover:border-red-500/50 group-hover:text-red-400 group-hover:shadow-[0_0_20px_-4px_rgba(255,45,45,0.6)] transition-all duration-500">
                            {project.category}
                          </Badge>
                        </motion.div>
                      </div>

                      {/* Results chip */}
                      {project.results && (
                        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-20 opacity-0 group-hover:opacity-100 -translate-y-1.5 group-hover:translate-y-0 transition-all duration-500">
                          <div className="flex items-center gap-1.5 bg-emerald-500/10 backdrop-blur-xl border border-emerald-400/30 text-emerald-300 px-3 py-1.5 rounded-full text-[11px] font-semibold shadow-[0_0_24px_-4px_rgba(16,185,129,0.65)]">
                            <TrendingUp className="w-3.5 h-3.5" />
                            {project.results}
                          </div>
                        </div>
                      )}

                      {/* Glass content panel */}
                      <div className="absolute inset-x-3 bottom-3 lg:inset-x-5 lg:bottom-5 z-20 transition-transform duration-700 group-hover:-translate-y-1">
                        <div
                          className="relative rounded-[22px] bg-white/[0.055] backdrop-blur-2xl border border-white/[0.12] px-6 py-5 lg:px-7 lg:py-6 transition-all duration-500 group-hover:bg-white/[0.09] group-hover:border-white/[0.18]"
                          style={{
                            boxShadow:
                              'inset 0 1px 0 0 rgba(255,255,255,0.12), 0 20px 50px -12px rgba(0,0,0,0.7), 0 8px 20px -8px rgba(0,0,0,0.5)',
                          }}
                        >
                          <h3 className="text-2xl lg:text-[28px] font-bold text-white tracking-tight leading-[1.1] transition-all duration-500 group-hover:text-red-400 group-hover:translate-x-0.5">
                            line-clamp-3
                          </h3>

                          {project.client_name && (
                            <div className="flex items-center gap-2 mt-2.5 mb-3">
                              <span className="w-4 h-px bg-red-500/60" />
                              <p className="text-red-400/90 text-[11px] font-semibold tracking-[0.18em] uppercase">
                                {project.client_name}
                              </p>
                            </div>
                          )}

                          <p className="text-white/45 text-sm leading-relaxed line-clamp-2 mb-4 font-light">
                            {project.description}
                          </p>

                          {project.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-5">
                              {project.tags.map((tag, ti) => (
                                <motion.div
                                  key={ti}
                                  initial={{ opacity: 0.7 }}
                                  whileHover={{ y: -3, scale: 1.05 }}
                                  transition={{ duration: 0.3, delay: ti * 0.03 }}
                                >
                                  <Badge
                                    variant="outline"
                                    className="border-white/[0.12] bg-white/[0.03] backdrop-blur-md text-white/50 text-[10px] font-medium px-3 py-1 rounded-full hover:border-red-500/50 hover:text-red-400 hover:bg-red-500/10 hover:shadow-[0_0_14px_-2px_rgba(255,45,45,0.55)] transition-all duration-300"
                                  >
                                    {tag}
                                  </Badge>
                                </motion.div>
                              ))}
                            </div>
                          )}

                          {project.external_link && (
                            <motion.div whileHover="hover" initial="rest" animate="rest" whileTap={{ scale: 0.97 }}>
                              <Button
                                variant="outline"
                                className="relative w-full justify-between overflow-hidden bg-white/[0.02] border border-white/[0.14] text-white/90 rounded-2xl px-5 py-3 text-sm font-semibold hover:text-white hover:border-transparent transition-colors duration-400"
                                onClick={() => window.open(project.external_link!, '_blank')}
                              >
                                <motion.span
                                  className="absolute inset-0 rounded-2xl"
                                  variants={{ rest: { opacity: 0 }, hover: { opacity: 1 } }}
                                  transition={{ duration: 0.45 }}
                                  style={{
                                    background:
                                      'linear-gradient(90deg, rgba(255,45,45,0.22), rgba(255,45,45,0.02))',
                                    boxShadow: '0 0 0 1px rgba(255,45,45,0.5), 0 0 24px -6px rgba(255,45,45,0.7)',
                                  }}
                                />
                                <motion.span
                                  className="absolute inset-0 rounded-2xl opacity-0"
                                  variants={{ rest: { x: '-120%', opacity: 0 }, hover: { x: '120%', opacity: 1 } }}
                                  transition={{ duration: 0.9, ease: 'easeInOut' }}
                                  style={{
                                    background:
                                      'linear-gradient(75deg, transparent 40%, rgba(255,255,255,0.16) 50%, transparent 60%)',
                                  }}
                                />
                                <motion.span
                                  className="relative z-10 tracking-wide"
                                  variants={{ rest: { x: 0 }, hover: { x: 3 } }}
                                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                                >
                                  View Project
                                </motion.span>
                                <motion.span
                                  className="relative z-10 inline-flex w-8 h-8 items-center justify-center rounded-full bg-white/[0.06] border border-white/10"
                                  variants={{ rest: { x: 0, rotate: 0 }, hover: { x: 4, rotate: 45 } }}
                                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </motion.span>
                              </Button>
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <motion.div
              className="text-center py-24"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <p className="text-white/40 text-lg tracking-wide">No projects found in this category.</p>
            </motion.div>
          )}
        </div>
      </section>


      {/* ── Stats ──────────────────────────────────────────────────── */}
      <section className="relative py-20 md:py-28 overflow-hidden bg-[#050505]">
        <div className="absolute inset-0 bg-gradient-to-br from-red-600/15 via-transparent to-transparent" />
        <GrainOverlay />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="kg-glass rounded-[32px] md:rounded-[40px] border border-white/10 p-6 sm:p-10 md:p-14 overflow-hidden relative">
            <motion.div
              className="absolute inset-0 opacity-60"
              animate={{ backgroundImage: ['radial-gradient(circle at 15% 30%, rgba(255,45,45,0.18) 0%, transparent 55%)', 'radial-gradient(circle at 85% 70%, rgba(255,45,45,0.18) 0%, transparent 55%)', 'radial-gradient(circle at 15% 30%, rgba(255,45,45,0.18) 0%, transparent 55%)'] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] gap-10 lg:gap-14 items-center">
              <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
                <Award className="w-10 h-10 text-red-500 mb-5" />
                <h2 className="kg-display uppercase text-3xl sm:text-4xl md:text-5xl text-white leading-[0.95]">
                  Results That <span className="kg-chrome">Matter</span>
                </h2>
                <p className="mt-4 text-white/50 text-base md:text-lg leading-relaxed">
                  Our portfolio speaks through measurable success, not adjectives.
                </p>
              </motion.div>

              <div className="grid grid-cols-2 gap-4 md:gap-6">
                {statItems.map((stat, i) => (
                  <motion.div
                    key={i}
                    className={`text-center sm:text-left rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-7 ${i === 0 ? 'col-span-2 sm:col-span-1' : ''}`}
                    initial={{ opacity: 0, scale: 0.9, y: 30 }} whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08, type: 'spring' }}
                    whileHover={{ y: -4, borderColor: 'rgba(255,45,45,0.4)' }}
                  >
                    <div className="text-2xl mb-2">{stat.icon}</div>
                    <div className="kg-display text-3xl sm:text-4xl md:text-5xl text-white leading-none">{stat.number}</div>
                    <div className="mt-2 text-white/45 text-xs md:text-sm font-medium">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────── */}
      <section className="relative py-24 md:py-32 bg-[#050505] overflow-hidden">
        <GrainOverlay />
        <div className="absolute inset-0 opacity-40">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,45,45,0.16),transparent_65%)]" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <motion.div className="inline-block mb-8" animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 4, repeat: Infinity }}>
              <Sparkles className="w-14 h-14 md:w-16 md:h-16 text-red-500 mx-auto" />
            </motion.div>
            <h2 className="kg-display uppercase text-4xl sm:text-5xl md:text-7xl text-white mb-6 leading-[0.95]">
              Ready to Start Your <span className="kg-chrome">Project</span>?
            </h2>
            <p className="text-lg md:text-2xl text-white/50 mb-12 leading-relaxed">Let&rsquo;s create something extraordinary together.</p>
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center">
              <Magnetic>
                <Button size="lg" onClick={() => onNavigate('contact')} className="w-full sm:w-auto bg-[#FF2D2D] hover:bg-[#ff4747] text-white px-10 py-7 text-lg font-semibold rounded-full shadow-2xl shadow-red-600/40 border-0">
                  Get Started Now
                  <ArrowUpRight className="w-5 h-5 ml-2" />
                </Button>
              </Magnetic>
              <Magnetic>
                <Button size="lg" variant="outline" onClick={() => onNavigate('services')} className="w-full sm:w-auto kg-glass border border-white/15 text-white px-10 py-7 text-lg font-semibold rounded-full hover:bg-white/10">
                  View Our Services
                </Button>
              </Magnetic>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
