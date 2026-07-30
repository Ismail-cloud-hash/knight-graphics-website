import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'motion/react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import Whatsapp from './Whatsapp';
import {
  Code, Megaphone, Palette, Printer, Package, Video, CreditCard,
  ArrowRight, Mail, Phone, Star, Sparkles, ChevronLeft, ChevronRight,
  Briefcase, Users, Clock, CheckCircle2,
} from 'lucide-react';
import {
  servicesDB, portfolioDB, reviewsDB, statsDB, heroBannersDB,
  type Service, type PortfolioProject, type ClientReview, type HomepageStat, type HeroBanner,
} from '../lib/db';
import { supabase } from '../lib/supabase';

interface HomepageProps {
  onNavigate: (section: string) => void;
}

// ── icon map keyed by icon_name column ───────────────────────────────────────
const iconMap: Record<string, React.ReactNode> = {
  Code:       <Code       className="w-8 h-8" />,
  Megaphone:  <Megaphone  className="w-8 h-8" />,
  Palette:    <Palette    className="w-8 h-8" />,
  Printer:    <Printer    className="w-8 h-8" />,
  Package:    <Package    className="w-8 h-8" />,
  Video:      <Video      className="w-8 h-8" />,
  CreditCard: <CreditCard className="w-8 h-8" />,
};

const gradients = [
  "from-black/10 to-black/50",
  "from-black/20 to-transparent",
  "from-transparent to-black/50",
];

// ── static fallbacks (shown while Supabase loads or if tables are empty) ─────
const FALLBACK_STATS = { projects_completed: '20+', happy_clients: '10+', years_experience: '3+', client_satisfaction: '100%' };

// ── Hero helpers ──────────────────────────────────────────────────────────────
function getYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([^&\n?#]+)/,
    /youtube\.com\/embed\/([^?&\n/]+)/,
    /youtu\.be\/([^?&\n/]+)/,
    /youtube\.com\/shorts\/([^?&\n/]+)/,
  ];
  for (const p of patterns) { const m = url.match(p); if (m) return m[1]; }
  return null;
}

// Count-up animation that triggers when the element enters the viewport
function CountUp({ value, delay = 0 }: { value: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref as React.RefObject<HTMLElement>, { once: true });
  const [display, setDisplay] = useState('0');

  useEffect(() => {
    if (!inView) return;
    const suffix = value.replace(/[\d.]/g, '');
    const target = parseFloat(value);
    if (isNaN(target)) { setDisplay(value); return; }
    const dur = 1600;
    let raf: number;
    const startAt = Date.now() + delay * 1000;
    function tick() {
      const now = Date.now();
      if (now < startAt) { raf = requestAnimationFrame(tick); return; }
      const t = Math.min((now - startAt) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.floor(eased * target) + suffix);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setDisplay(value); // snap to exact final value
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, delay]);

  return <span ref={ref}>{display}</span>;
}

interface StatItem { number: string; label: string; }

// ── Premium hero badge (thin red accent line, two-line label) ──────────────
function HeroBadge({ label }: { label: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="flex justify-center lg:justify-start w-full"
    >
      <div className="group inline-flex items-center gap-3 pl-4 border-l-2 border-red-600/60 transition-all duration-300 hover:border-red-500">
        <div className="flex flex-col">
          <span className="text-[11px] font-medium uppercase tracking-wide text-gray-500 transition-colors duration-300 group-hover:text-red-300">
            Creative Digital Studio
          </span>
          <span className="text-[15px] font-semibold uppercase text-white tracking-wide transition-[text-shadow] duration-300 group-hover:[text-shadow:0_0_16px_rgba(255,45,45,0.35)]">
            {label}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

function HeroSlider({ banners, onNavigate }: {
  banners: HeroBanner[];
  onNavigate: (s: string) => void;
}) {
  const [idx, setIdx]           = useState(0);
  const [ytActive, setYtActive] = useState(false);
  const n = banners.length;

  function goNext() { setIdx(i => (i + 1) % n); setYtActive(false); }
  function goPrev() { setIdx(i => (i - 1 + n) % n); setYtActive(false); }
  function goTo(i: number) { setIdx(i); setYtActive(false); }

  useEffect(() => {
    if (n <= 1) return;
    const t = setInterval(() => { setIdx(i => (i + 1) % n); setYtActive(false); }, 5000);
    return () => clearInterval(t);
  }, [n]);

  const banner = banners[idx];

  function handleBtn(link: string | null) {
    if (!link) return;
    const l = link.trim();
    if (l.startsWith('http')) window.open(l, '_blank');
    else onNavigate(l.replace(/^\//, ''));
  }

  function renderMedia(b: HeroBanner) {
    const mt = (b.media_type as string | undefined) ?? 'image';
    const url = b.image_url;

    if (mt === 'youtube' && url) {
      const videoId = getYouTubeId(url) ?? url;
      // YouTube iframes can't self-size, so keep 16:9 aspect wrapper only here
      return (
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: '16 / 9' }}>
          {ytActive ? (
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&showinfo=0`}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={b.main_heading}
            />
          ) : (
            <>
              <motion.img
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
                src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                alt={b.main_heading}
                className="absolute inset-0 w-full h-full object-cover"
                draggable={false}
                onError={e => { (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`; }}
              />
              <button
                onClick={() => setYtActive(true)}
                className="absolute inset-0 flex items-center justify-center z-10 group/play bg-black/20 hover:bg-black/10 transition-colors duration-300"
                aria-label="Play video"
              >
                <div className="w-20 h-20 rounded-full bg-black/40 backdrop-blur-xl border border-white/25 flex items-center justify-center shadow-[0_12px_60px_rgba(0,0,0,0.6)] transition-all duration-300 group-hover/play:scale-110 group-hover/play:bg-red-600/85 group-hover/play:border-red-400/50 group-hover/play:shadow-[0_12px_60px_rgba(220,38,38,0.45)]">
                  <div className="w-0 h-0 border-t-[12px] border-t-transparent border-l-[20px] border-l-white border-b-[12px] border-b-transparent ml-1.5" />
                </div>
              </button>
            </>
          )}
        </div>
      );
    }

    if (mt === 'video' && url) {
      return (
        <div className="relative w-full overflow-hidden">
          <motion.video
            key={url}
            src={url}
            className="block w-full h-auto"
            style={{ maxHeight: '650px', objectFit: 'contain' }}
            autoPlay muted loop playsInline
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      );
    }

    if (url) {
      return (
        <div className="relative w-full overflow-hidden">
          <motion.img
            src={url}
            alt={b.main_heading}
            className="block w-full h-auto mx-auto"
            style={{ maxHeight: '650px', objectFit: 'contain' }}
            draggable={false}
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 bg-gradient-to-br from-[#160808] via-red-950/25 to-[#080808]">
        <div className="w-16 h-16 rounded-2xl border border-red-900/30 bg-red-950/20 flex items-center justify-center">
          <Sparkles className="w-7 h-7 text-red-700/50" />
        </div>
        <span className="text-gray-700 text-xs font-medium">No media</span>
      </div>
    );
  }

  return (
    <section className="relative bg-[#070707] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(239,68,68,0.14),transparent_15%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.06),transparent_20%)] pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#000000] to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-14 pt-8 pb-10 sm:pt-14 sm:pb-14 md:pt-20 md:pb-20">
        <div className="grid gap-5 md:gap-8 lg:gap-12 lg:grid-cols-[48%_52%] items-center">
          <div className="space-y-3 sm:space-y-8">
            <HeroBadge label={(banner as any).badge_text || 'Knight Graphics'} />

            <h1 className="text-[2.8rem] sm:text-[3.8rem] md:text-[4.6rem] lg:text-[5rem] font-black tracking-[-0.04em] leading-[1.05] sm:leading-[1.0] text-white text-center lg:text-left max-w-[85vw] sm:max-w-[520px] lg:max-w-[13ch] mx-auto lg:mx-0">
              {banner.main_heading}
            </h1>

            {banner.description && (
              <p className="mt-4 max-w-[85vw] sm:max-w-xl text-base sm:text-lg md:text-xl leading-[1.8] text-gray-300 mx-auto lg:m-0 text-center lg:text-left">
                {banner.description}
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 sm:gap-4">
              {banner.primary_button_text && (
                <motion.button
                  whileHover={{ y: -2, boxShadow: '0 12px 40px rgba(220,38,38,0.28)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleBtn(banner.primary_button_link)}
                  className="group relative overflow-hidden inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-semibold text-[15px] h-14 px-10 rounded-[14px] shadow-[0_10px_40px_rgba(220,38,38,0.28)] transition-all duration-200 w-full sm:w-auto"
                >
                  <span className="relative z-10 flex items-center gap-2.5">
                    {banner.primary_button_text}
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-[14px]" />
                </motion.button>
              )}

              {banner.secondary_button_text && (
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleBtn(banner.secondary_button_link)}
                  className="inline-flex items-center justify-center font-semibold text-[15px] h-14 px-10 rounded-[14px] border border-white/10 text-gray-300 hover:text-white hover:border-white/20 hover:bg-white/5 transition-all duration-200 w-full sm:w-auto"
                >
                  {banner.secondary_button_text}
                </motion.button>
              )}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[85vw] sm:max-w-[520px] lg:max-w-[760px] py-6 sm:py-8">
            {/* Ambient red glow behind the media */}
            <div className="absolute inset-0 rounded-[48px] bg-red-600/20 blur-[90px] opacity-70 pointer-events-none" />
            <div className="absolute inset-0 rounded-[42px] bg-gradient-to-br from-red-500/10 via-transparent to-black/25 blur-3xl pointer-events-none" />

            <div className="relative rounded-[32px] overflow-hidden border border-white/[0.08] bg-[#0f0f0f]/90 backdrop-blur-xl shadow-[0_40px_140px_-40px_rgba(220,38,38,0.35),inset_0_1px_0_rgba(255,255,255,0.04)]">
              <div className="relative p-3 sm:p-6">
                <div className="relative overflow-hidden rounded-[24px] border border-white/[0.06] bg-black/10">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${idx}-${ytActive}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.6, ease: 'easeInOut' }}
                    >
                      {renderMedia(banner)}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Modern progress indicator — replaces the old "Slide X of X" footer */}
              <div className="px-5 pb-5 sm:px-7 sm:pb-6">
                <div className="flex items-center gap-1.5">
                  {banners.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => goTo(i)}
                      className="group relative h-[3px] flex-1 rounded-full bg-white/10 overflow-hidden"
                      aria-label={`Show banner ${i + 1}`}
                    >
                      <span
                        className={`absolute inset-y-0 left-0 rounded-full bg-red-500 transition-all duration-700 ease-out ${
                          i === idx ? 'w-full' : i < idx ? 'w-full opacity-25' : 'w-0'
                        }`}
                      />
                      <span className="absolute inset-0 rounded-full bg-white/0 group-hover:bg-white/10 transition-colors duration-300" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating glass cards */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35, ease: 'easeOut' }}
              className="hidden sm:flex absolute -left-5 lg:-left-8 top-8 items-center gap-3 px-4 py-3 rounded-2xl border border-white/[0.08] bg-white/[0.06] backdrop-blur-2xl shadow-[0_20px_50px_-20px_rgba(0,0,0,0.65)]"
            >
              <div className="w-9 h-9 rounded-full bg-red-500/15 border border-red-400/20 flex items-center justify-center shrink-0">
                <Briefcase className="w-4 h-4 text-red-400" />
              </div>
              <div className="leading-tight">
                <div className="text-white text-sm font-semibold">20+</div>
                <div className="text-[11px] text-gray-400">Projects</div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55, ease: 'easeOut' }}
              className="hidden sm:flex absolute -right-4 lg:-right-7 top-1/3 items-center gap-3 px-4 py-3 rounded-2xl border border-white/[0.08] bg-white/[0.06] backdrop-blur-2xl shadow-[0_20px_50px_-20px_rgba(0,0,0,0.65)]"
            >
              <div className="w-9 h-9 rounded-full bg-red-500/15 border border-red-400/20 flex items-center justify-center shrink-0">
                <Star className="w-4 h-4 text-red-400 fill-red-400" />
              </div>
              <div className="leading-tight">
                <div className="text-white text-sm font-semibold">5★</div>
                <div className="text-[11px] text-gray-400">Rating</div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.75, ease: 'easeOut' }}
              className="hidden sm:flex absolute -bottom-4 left-10 items-center gap-3 px-4 py-3 rounded-2xl border border-white/[0.08] bg-white/[0.06] backdrop-blur-2xl shadow-[0_20px_50px_-20px_rgba(0,0,0,0.65)]"
            >
              <div className="w-9 h-9 rounded-full bg-red-500/15 border border-red-400/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-red-400" />
              </div>
              <div className="leading-tight">
                <div className="text-white text-sm font-semibold">Premium</div>
                <div className="text-[11px] text-gray-400">Design</div>
              </div>
            </motion.div>

            {/* Elegant glass navigation */}
            <div className="absolute inset-y-0 -left-2 sm:-left-5 hidden sm:flex items-center">
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05] backdrop-blur-2xl text-white/70 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] transition-all duration-300 hover:text-white hover:border-red-400/40 hover:bg-red-500/10 hover:shadow-[0_10px_30px_-10px_rgba(220,38,38,0.45)]"
                aria-label="Previous banner"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
            <div className="absolute inset-y-0 -right-2 sm:-right-5 hidden sm:flex items-center">
              <button
                type="button"
                onClick={goNext}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05] backdrop-blur-2xl text-white/70 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] transition-all duration-300 hover:text-white hover:border-red-400/40 hover:bg-red-500/10 hover:shadow-[0_10px_30px_-10px_rgba(220,38,38,0.45)]"
                aria-label="Next banner"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Homepage({ onNavigate }: HomepageProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Supabase data
  const [banners,           setBanners]           = useState<HeroBanner[] | null>(null); // null = loading
  const [services,          setServices]          = useState<Service[]>([]);
  const [featuredProjects,  setFeaturedProjects]  = useState<PortfolioProject[]>([]);
  const [testimonials,      setTestimonials]      = useState<ClientReview[]>([]);
  const [stats,             setStats]             = useState<Pick<HomepageStat, 'projects_completed' | 'happy_clients' | 'years_experience' | 'client_satisfaction'>>(FALLBACK_STATS);

  const servicesRef      = useRef(null);
  const portfolioRef     = useRef(null);
  const testimonialsRef  = useRef(null);
  const statsRef         = useRef(null);
  const isServicesInView     = useInView(servicesRef,     { once: true, amount: 0.3 });
  const isPortfolioInView    = useInView(portfolioRef,    { once: true, amount: 0.3 });
  const isTestimonialsInView = useInView(testimonialsRef, { once: true, amount: 0.3 });
  const isStatsInView        = useInView(statsRef,        { once: true, amount: 0.3 });

  // Mouse glow
  useEffect(() => {
    const fn = (e: MouseEvent) => setMousePosition({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', fn);
    return () => window.removeEventListener('mousemove', fn);
  }, []);

  // Load from Supabase
  useEffect(() => {
    async function load() {
      try {
        const [bnrs, svcs, projects, revs, st] = await Promise.all([
          heroBannersDB.listActive(),
          servicesDB.list(),
          portfolioDB.list(),
          reviewsDB.list(),
          statsDB.get(),
        ]);
        setBanners(bnrs);

        // Services: active only, sorted by display_order (already sorted by DB)
        const activeSvcs = svcs.filter(s => s.is_active);
        if (activeSvcs.length > 0) setServices(activeSvcs);

        // Portfolio: featured only, max 3
        const featured = projects.filter(p => p.is_featured).slice(0, 3);
        if (featured.length > 0) setFeaturedProjects(featured);

        // Testimonials: featured only (RLS already filters for anon, but double-check)
        const featured_revs = revs.filter(r => r.is_featured);
        if (featured_revs.length > 0) setTestimonials(featured_revs);

        // Stats
        if (st) setStats(st);
      } catch (e) {
        console.warn('Homepage: Supabase load failed, using fallbacks.', e);
        setBanners([]); // fallback to static hero on error
      }
    }
    load();

    // Realtime: subscribe to hero_banners changes so Admin updates reflect immediately
    const channel = supabase
      .channel('public:hero_banners')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hero_banners' }, () => {
        // reload banners when any change occurs
        heroBannersDB.listActive().then(bnrs => {
          console.log('Homepage fetched banners ->', bnrs);
          setBanners(bnrs);
        }).catch((err) => { console.error('Homepage failed to fetch banners', err); setBanners([]); });
      })
      .subscribe();

    return () => {
      try { channel.unsubscribe(); } catch (e) { /* ignore */ }
    };
  }, []);

  const statItems: StatItem[] = [
    { number: stats.projects_completed,  label: 'Projects Completed' },
    { number: stats.happy_clients,       label: 'Happy Clients' },
    { number: stats.years_experience,    label: 'Years Experience' },
    { number: stats.client_satisfaction, label: 'Client Satisfaction' },
  ];

  return (
    <div className="relative overflow-hidden bg-black">
      {/* Mouse glow */}
      <div
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        style={{ background: `radial-gradient(600px at ${mousePosition.x}px ${mousePosition.y}px, rgba(239,68,68,0.15), transparent 80%)` }}
      />

      {/* ── Hero: dynamic slider or static fallback ─────────────────────── */}
      {banners !== null && banners.length > 0 ? (
        <HeroSlider banners={banners} onNavigate={onNavigate} />
      ) : (
        <section className="relative bg-[#070707] overflow-hidden">
          <div className="absolute inset-0 bg-black/50 pointer-events-none" />
          <div className="absolute top-0 right-0 h-full w-[620px] bg-[radial-gradient(circle_at_top_right,rgba(220,38,38,0.12),transparent_55%)] pointer-events-none" />
          <div className="absolute -top-24 left-1/2 w-[520px] h-[520px] -translate-x-1/2 rounded-full bg-red-900/6 blur-[120px] pointer-events-none" />

          <div className="relative z-10 max-w-[1380px] mx-auto px-6 sm:px-8 lg:px-14 py-10 sm:py-14 md:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] items-center gap-6 xl:gap-20">
              <div className="space-y-4 sm:space-y-10">
                <HeroBadge label={((banners?.[0]) as any)?.badge_text ?? 'Knight Graphics'} />

                <h1 className="mt-4 text-[2.8rem] sm:text-[3.6rem] md:text-[4.6rem] lg:text-[5.2rem] xl:text-[5.8rem] font-black tracking-[-0.04em] leading-[1.05] text-white text-center lg:text-left max-w-[85vw] sm:max-w-[520px] lg:max-w-[13ch] mx-auto lg:mx-0">
                  Build Your Brand
                  <span className="block text-red-500">Digitally</span>
                </h1>

                <p className="mt-4 max-w-[85vw] sm:max-w-[560px] text-base sm:text-lg md:text-xl leading-[1.8] text-gray-300 mx-auto lg:mx-0 text-center lg:text-left">
                  {banners?.[0]?.description ?? 'Knight Graphics — Where creativity meets technology. We craft premium digital experiences for ambitious brands.'}
                </p>

                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 sm:gap-4">
                  <motion.button
                    whileHover={{ y: -2, boxShadow: '0 12px 40px rgba(220,38,38,0.28)' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavigate('contact')}
                    className="group relative overflow-hidden inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-semibold text-[15px] h-14 px-10 rounded-[14px] shadow-[0_10px_40px_rgba(220,38,38,0.28)] transition-all duration-200 w-full sm:w-auto"
                  >
                    <span className="relative z-10 flex items-center gap-2.5">
                      Get Free Consultation
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                    <span className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-[14px]" />
                  </motion.button>

                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavigate('portfolio')}
                    className="inline-flex items-center justify-center font-semibold text-[15px] h-14 px-10 rounded-[14px] border border-white/[0.12] text-gray-300 hover:text-white hover:border-white/[0.24] hover:bg-white/[0.05] transition-all duration-200 w-full sm:w-auto"
                  >
                    View Our Work
                  </motion.button>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[85vw] sm:max-w-[520px] lg:max-w-[760px]">
                <div className="absolute inset-0 rounded-[36px] bg-gradient-to-br from-red-500/10 via-transparent to-black/10 blur-3xl" />
                <div className="relative rounded-[36px] overflow-hidden border border-white/[0.08] bg-[#0b0b0b] shadow-[0_40px_120px_-40px_rgba(220,38,38,0.35)]">
                  <div className="relative overflow-hidden px-6 py-8 sm:px-12 sm:py-14">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(248,113,113,0.16),transparent_25%),radial-gradient(circle_at_bottom_right,rgba(244,63,94,0.14),transparent_25%)] pointer-events-none" />
                    <div className="relative grid gap-8">
                      <div className="max-w-[24rem]">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.05] px-3 py-1 text-xs uppercase tracking-[0.38em] text-red-300">
                          <Sparkles className="w-3.5 h-3.5" />
                          {banners?.[0]?.small_title ?? 'Premium Studio'}
                        </span>
                        <h2 className="mt-8 text-3xl sm:text-4xl font-black text-white">Creative storytelling built to convert.</h2>
                        <p className="mt-4 text-gray-400 leading-7">A premium hero slate for brands that demand modern digital experiences, fast growth, and measurable ROI.</p>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {['Strategy', 'Design', 'Video', 'Growth'].map(item => (
                          <div key={item} className="rounded-[24px] border border-white/[0.08] bg-white/[0.04] px-5 py-4 text-sm text-gray-300">
                            {item}
                          </div>
                        ))}
                      </div>

                      <div className="rounded-[28px] border border-white/[0.08] bg-black/70 p-6 text-white">
                        <div className="text-sm uppercase tracking-[0.32em] text-red-300 mb-4">Launch-ready services</div>
                        <div className="grid gap-3 text-sm text-gray-300">
                          <span>Brand Strategy</span>
                          <span>Creative Production</span>
                          <span>Performance Media</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section ref={statsRef} className="bg-black">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isStatsInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative max-w-[1380px] mx-auto px-6 sm:px-8 lg:px-14 py-10 sm:py-16"
        >
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {statItems.map((stat, i) => (
              <div
                key={i}
                className="flex h-[170px] flex-col items-center justify-center text-center p-6 rounded-[18px] border border-white/10 bg-white/5 shadow-[0_20px_40px_-30px_rgba(255,255,255,0.08)] transition-transform duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-20px_rgba(239,68,68,0.25)]"
              >
                <div className="text-[42px] font-black leading-none text-white">
                  <CountUp value={stat.number} delay={i * 0.15} />
                </div>
                <div className="mt-3 text-xs uppercase tracking-[0.28em] text-gray-400 font-semibold">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ───────────── Testimonials ───────────── */}
      <section className="py-16 bg-black">

        <h2 className="text-6xl font-bold text-center text-white mb-10">
          Google Reviews
        </h2>

        <div className="min-h-[120px]">
          <div
            className="elfsight-app-c6de12d5-6092-4324-81b3-23127b0ff793"
            data-elfsight-app-lazy
          ></div>
        </div>

      </section>

{/* ── Services ────────────────────────────────────────────────── */}
<section
  ref={servicesRef}
  className="relative py-24 md:py-36 bg-[#050505] overflow-hidden"
>
  {/* Ambient background layer */}
  <div className="pointer-events-none absolute inset-0">
    {/* subtle grid texture */}
    <div
      className="absolute inset-0 opacity-[0.05]"
      style={{
        backgroundImage:
          'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    />
    {/* red radial glow, top */}
    <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-red-600/20 blur-[140px] rounded-full" />
    {/* ambient glow, bottom right */}
    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-red-500/10 blur-[160px] rounded-full" />
  </div>

  <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    {/* ── Section Header ── */}
    <motion.div
      className="text-center mb-20 md:mb-24"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
    >
      <span className="inline-block text-xs md:text-sm tracking-[0.3em] text-red-500 font-semibold mb-4 uppercase">
      
      </span>
      <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
        Our Services 
      </h2>
      <motion.div
        className="mx-auto h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent"
        initial={{ width: 0 }}
        whileInView={{ width: 120 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
      />
    </motion.div>

    {/* ── Cards Grid ── */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
      {services.map((svc, i) => (
        <motion.div
          key={svc.id}
          initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: i * 0.12, ease: 'easeOut' }}
          whileHover={{ y: -8 }}
          className="group relative flex flex-col h-full rounded-[28px] bg-white/[0.03] backdrop-blur-md border border-white/10 hover:border-red-500/60 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_20px_60px_-10px_rgba(239,45,45,0.35)] transition-all duration-500 overflow-hidden cursor-pointer"
          onClick={() => onNavigate('services')}
        >
          {/* Glass reflection sweep on hover */}
          <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-20">
            <div className="absolute -inset-y-10 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 group-hover:translate-x-[420%] transition-transform duration-[1200ms] ease-out" />
          </div>

          {/* Image — 72% of card height */}
          <div className="relative w-full aspect-[4/3] overflow-hidden">
            <motion.div
              className="w-full h-full"
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              <ImageWithFallback
                src={svc.image_url ?? ''}
                alt={svc.title}
                className="w-full h-full object-cover"
              />
            </motion.div>
            {/* faint bottom fade so text panel reads as one surface, no heavy overlay */}
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent" />
          </div>

          {/* Text panel */}
          <div className="flex flex-col flex-1 justify-between p-6 md:p-7">
            <div>
              <h3 className="text-xl md:text-2xl font-bold text-white mb-2 group-hover:text-red-500 transition-colors duration-300">
                {svc.title}
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                {svc.description}
              </p>
            </div>

            <motion.div
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white group-hover:text-red-500 transition-colors duration-300 w-fit relative"
              whileHover={{ x: 4 }}
            >
              <span className="relative">
                Explore Service
                <span className="absolute left-0 -bottom-1 h-px w-full bg-red-500 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </motion.div>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
</section>

<Whatsapp />
    </div>
  );
}

