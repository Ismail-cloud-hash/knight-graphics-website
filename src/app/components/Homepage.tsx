import { useState, useEffect, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { ImageWithFallback } from './figma/ImageWithFallback';
import {
  Code, Megaphone, Palette, Printer, Package, Video, CreditCard,
  ArrowRight, Mail, Phone, Star, Sparkles, ChevronLeft, ChevronRight,
  Briefcase, Users, Clock, CheckCircle2,
} from 'lucide-react';
import {
  servicesDB, portfolioDB, reviewsDB, statsDB, heroBannersDB,
  type Service, type PortfolioProject, type ClientReview, type HomepageStat, type HeroBanner,
} from '../lib/db';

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

interface StatItem { number: string; label: string; icon: React.ReactNode; }

function HeroSlider({ banners, onNavigate, statItems }: {
  banners: HeroBanner[];
  onNavigate: (s: string) => void;
  statItems: StatItem[];
}) {
  const [idx, setIdx]           = useState(0);
  const [paused, setPaused]     = useState(false);
  const [autoKey, setAutoKey]   = useState(0);
  const [ytActive, setYtActive] = useState(false);
  const [floatReady, setFloatReady] = useState(false);
  const touchX = useRef(0);
  const n = banners.length;

  function goNext() { setIdx(i => (i + 1) % n); setAutoKey(k => k + 1); setYtActive(false); }
  function goPrev() { setIdx(i => (i - 1 + n) % n); setAutoKey(k => k + 1); setYtActive(false); }
  function goTo(i: number) { setIdx(i); setAutoKey(k => k + 1); setYtActive(false); }

  useEffect(() => {
    if (paused || n <= 1) return;
    const t = setInterval(() => { setIdx(i => (i + 1) % n); setYtActive(false); }, 5000);
    return () => clearInterval(t);
  }, [paused, n, autoKey]);

  // Enable float animation after the entry animation completes
  useEffect(() => {
    const t = setTimeout(() => setFloatReady(true), 900);
    return () => clearTimeout(t);
  }, []);

  const banner = banners[idx];
  const mediaType = (banner.media_type as string | undefined) ?? 'image';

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
        <div className="relative w-full" style={{ aspectRatio: '16 / 9' }}>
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
              <img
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
        <div className="relative w-full">
          <video
            key={url}
            src={url}
            className="block w-full h-auto"
            style={{ maxHeight: '650px', objectFit: 'contain' }}
            autoPlay muted loop playsInline
          />
          <div className="absolute bottom-3 right-3 z-10 bg-black/50 backdrop-blur-sm border border-white/10 rounded-full px-3 py-1.5 flex items-center gap-1.5">
            <div className="w-0 h-0 border-t-[5px] border-t-transparent border-l-[8px] border-l-white/70 border-b-[5px] border-b-transparent" />
            <span className="text-[10px] text-white/60 font-semibold uppercase tracking-wider">Autoplay</span>
          </div>
        </div>
      );
    }

    if (url) {
      return (
        <img
          src={url}
          alt={b.main_heading}
          className="block w-full h-auto mx-auto transition-transform duration-700 group-hover:scale-[1.02]"
          style={{ maxHeight: '650px', objectFit: 'contain' }}
          draggable={false}
        />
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
      {/* Float keyframes — injected once */}
      <style>{`@keyframes heroFloat{0%,100%{transform:translateY(0px)}50%{transform:translateY(-14px)}}`}</style>

      {/* Background: dot grid */}
      <div
        className="absolute inset-0 opacity-[0.022] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '38px 38px' }}
      />
      {/* Red ambient — right bloom */}
      <div className="absolute top-0 right-0 w-[700px] h-full bg-[radial-gradient(ellipse_at_right,rgba(220,38,38,0.07),transparent_65%)] pointer-events-none" />
      {/* Red ambient — top-left faint */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-red-900/[0.04] blur-[100px] rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-14">
        {/*
          ┌──────────────────────────────────────────────────────────────────┐
          │  Mobile:  row 1 (text-top) → row 2 (media) → row 3 (text-bot)  │
          │  Desktop: col 1 (text full) | col 2 (media full height)          │
          └──────────────────────────────────────────────────────────────────┘
          Achieved with a 3-area CSS grid on mobile that collapses to 2-col.
        */}
        <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] lg:min-h-screen
          [grid-template-areas:'text-top''media''text-bot']
          lg:[grid-template-areas:'text-top_media''text-bot_media']
          lg:grid-rows-[1fr_auto]
          items-center">

          {/* ══════════════════ TEXT TOP ═══════════════════════════════════
              Badge + Heading + Description
              Mobile: row 1, centered  |  Desktop: col 1 top, left-aligned
          ══════════════════════════════════════════════════════════════════ */}
          <div className="[grid-area:text-top] pt-20 pb-6 lg:pt-28 lg:pb-0 lg:pr-12 xl:pr-20
            flex flex-col items-center text-center
            lg:flex lg:flex-col lg:items-start lg:text-left">
            <AnimatePresence mode="wait">
              <motion.div
                  key={`copy-${idx}`}
                  initial={{ opacity: 0, x: -32 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col gap-6 w-full"
                >


                {/* Premium Badge */}
                <div className="w-full flex justify-center">
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    className="flex items-center gap-3"
                  >
                    <Sparkles className="w-4 h-4 text-red-500 animate-pulse" />

                    <span className="uppercase tracking-[0.35em] text-sm font-semibold text-white text-center">
                      {banner.small_title || "SOCIAL MEDIA MARKETING PACKAGES"}
                    </span>

                    <div className="w-10 h-px bg-gradient-to-r from-red-500 to-transparent"></div>
                  </motion.div>
                </div>

                {/* Heading */}
                <h1
                  className="
                    font-black
                    tracking-[-0.04em]
                    leading-[0.95]
                    text-white
                    text-4xl
                    md:text-5xl
                    lg:text-6xl
                    xl:text-7xl
                    max-w-[620px]
                    text-center
                    lg:text-left
                  "
                >
                  {banner.main_heading}
                </h1>

                {/* Description */}
                {banner.description && (
                  <p
                    className="
                      mt-4
                      max-w-[580px]
                      text-[17px]
                      md:text-[18px]
                      font-medium
                      leading-[1.8]
                      tracking-[0.01em]
                      text-gray-300
                      text-center
                      lg:text-left
                    "
                  >
                    {banner.description}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ══════════════════ MEDIA ══════════════════════════════════════
              Mobile: row 2 (after description, before buttons)
              Desktop: col 2, spans both rows — height driven by content
          ══════════════════════════════════════════════════════════════════ */}
          <div className="[grid-area:media] relative lg:pl-8 xl:pl-14 py-8 lg:py-16 lg:flex lg:flex-col lg:justify-center">

            {/* Ambient glow behind card */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_60%_50%,rgba(220,38,38,0.06),transparent_75%)]" />

            {/* Card wrapper — max 700px wide, centered, floats after entry */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="relative w-full mx-auto"
              style={{ maxWidth: '700px' }}
            >
              <div
                style={floatReady ? { animation: 'heroFloat 7s ease-in-out infinite' } : undefined}
              >
                {/* Glass border ring — wraps the natural-height card */}
                <div
                  className="relative rounded-[24px] p-[1px]
                    bg-gradient-to-br from-white/[0.12] via-white/[0.04] to-white/[0.02]
                    shadow-[0_32px_80px_-12px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.04),0_0_60px_-20px_rgba(220,38,38,0.2)]
                    hover:shadow-[0_40px_100px_-12px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.06),0_0_80px_-15px_rgba(220,38,38,0.28)]
                    transition-shadow duration-500"
                  onMouseEnter={() => setPaused(true)}
                  onMouseLeave={() => setPaused(false)}
                  onTouchStart={e => { touchX.current = e.touches[0].clientX; }}
                  onTouchEnd={e => {
                    const diff = touchX.current - e.changedTouches[0].clientX;
                    if (Math.abs(diff) > 50) { diff > 0 ? goNext() : goPrev(); }
                  }}
                >
                  {/* Inner card — height is driven by the media inside, no fixed size */}
                  <div className="group relative w-full rounded-[23px] overflow-hidden bg-[#0d0d0d]">

                    {/* mode="wait": exit fully before enter, no absolute overlap needed */}
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={`media-${idx}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45, ease: 'easeInOut' }}
                        className="relative w-full"
                      >
                        {renderMedia(banner)}
                        {/* Corner gloss overlay */}
                        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.04)_0%,transparent_40%)] pointer-events-none" />
                        {/* Slide counter */}
                        {n > 1 && (
                          <div className="absolute top-3.5 right-4 z-20 font-semibold tabular-nums text-[11px] text-white/35 tracking-widest">
                            {String(idx + 1).padStart(2, '0')} <span className="opacity-40">/</span> {String(n).padStart(2, '0')}
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>

                    {/* Autoplay progress bar — outside crossfade so it doesn't blink */}
                    {n > 1 && (
                      <motion.div
                        key={`prog-${idx}-${autoKey}`}
                        className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-red-700 via-red-500 to-red-400 z-30 origin-left"
                        style={{ width: '100%' }}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: paused ? undefined : 1 }}
                        transition={{ duration: 5, ease: 'linear' }}
                      />
                    )}
                  </div>
                </div>

                {/* Navigation row — below card */}
                {n > 1 && (
                  <div className="flex items-center justify-between mt-5 px-1">
                    <button
                      onClick={goPrev}
                      aria-label="Previous slide"
                      className="group/arr inline-flex items-center gap-2 text-gray-700 hover:text-white transition-colors duration-200"
                    >
                      <div className="w-10 h-10 rounded-full border border-white/[0.07] group-hover/arr:border-white/[0.18] group-hover/arr:bg-white/[0.04] flex items-center justify-center transition-all duration-200">
                        <ChevronLeft className="w-[15px] h-[15px]" />
                      </div>
                      <span className="hidden sm:block text-[11px] font-bold uppercase tracking-widest">Prev</span>
                    </button>

                    <div className="flex items-center gap-[7px]">
                      {banners.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => goTo(i)}
                          aria-label={`Slide ${i + 1}`}
                          className={`rounded-full transition-all duration-300 ${
                            i === idx
                              ? 'w-7 h-[3px] bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]'
                              : 'w-[3px] h-[3px] bg-white/[0.18] hover:bg-white/40'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      onClick={goNext}
                      aria-label="Next slide"
                      className="group/arr inline-flex items-center gap-2 text-gray-700 hover:text-white transition-colors duration-200"
                    >
                      <span className="hidden sm:block text-[11px] font-bold uppercase tracking-widest">Next</span>
                      <div className="w-10 h-10 rounded-full border border-white/[0.07] group-hover/arr:border-white/[0.18] group-hover/arr:bg-white/[0.04] flex items-center justify-center transition-all duration-200">
                        <ChevronRight className="w-[15px] h-[15px]" />
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Decorative dot grid */}
            <div className="hidden lg:grid absolute -top-2 -right-4 grid-cols-5 gap-[9px] opacity-[0.13] pointer-events-none">
              {Array.from({ length: 25 }).map((_, i) => (
                <div key={i} className="w-[3px] h-[3px] rounded-full bg-red-400" />
              ))}
            </div>
          </div>

          {/* ══════════════════ TEXT BOTTOM ════════════════════════════════
              Buttons + Statistics
              Mobile: row 3, centered  |  Desktop: col 1 bottom, left-aligned
          ══════════════════════════════════════════════════════════════════ */}
          <div className="[grid-area:text-bot] pb-16 lg:pb-20 lg:pr-12 xl:pr-20
            flex flex-col items-center lg:items-start w-full">

            <AnimatePresence mode="wait">
              <motion.div
                key={`btns-${idx}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="w-full flex flex-col items-center lg:items-start"
              >
                {(banner.primary_button_text || banner.secondary_button_text) && (
                  <div className="flex flex-col items-center lg:items-start lg:flex-row gap-4 mb-12 w-full">
                    {banner.primary_button_text && (
                      <motion.button
                        whileHover={{ y: -2, boxShadow: '0 10px 40px rgba(220,38,38,0.55)' }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleBtn(banner.primary_button_link)}
                        className="group/btn relative overflow-hidden inline-flex items-center justify-center gap-2
                          bg-red-600 hover:bg-red-500 text-white font-bold text-[15px]
                          h-14 px-10 rounded-[14px]
                          shadow-[0_4px_28px_rgba(220,38,38,0.38)]
                          transition-colors duration-200
                          w-full max-w-[320px] lg:w-auto lg:max-w-none"
                      >
                        <span className="relative z-10 flex items-center gap-2.5">
                          {banner.primary_button_text}
                          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
                        </span>
                        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.13] to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 ease-in-out" />
                      </motion.button>
                    )}
                    {banner.secondary_button_text && (
                      <motion.button
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleBtn(banner.secondary_button_link)}
                        className="inline-flex items-center justify-center font-bold text-[15px]
                          h-14 px-10 rounded-[14px]
                          border border-white/[0.1] text-gray-300
                          hover:text-white hover:border-white/[0.22] hover:bg-white/[0.04]
                          transition-all duration-200
                          w-full max-w-[320px] lg:w-auto lg:max-w-none"
                      >
                        {banner.secondary_button_text}
                      </motion.button>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Statistics — 2×2 grid, centered on mobile, left-aligned on desktop */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.25 }}
              className="w-full pt-9 border-t border-white/[0.055]"
            >
              <div className="grid grid-cols-2 gap-6 lg:gap-4 max-w-[360px] mx-auto lg:max-w-none lg:mx-0">
                {statItems.map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 + i * 0.08 }}
                    whileHover={{ scale: 1.03, transition: { duration: 0.2 } }}
                    className="group cursor-default flex flex-col items-center lg:items-start"
                  >
                    {/* Icon */}
                    <div className="w-8 h-8 rounded-lg bg-red-500/[0.1] border border-red-500/[0.15] flex items-center justify-center text-red-500 mb-3 transition-colors duration-300 group-hover:bg-red-500/[0.18]">
                      {stat.icon}
                    </div>
                    {/* Count */}
                    <div className="text-[38px] md:text-[46px] font-black leading-none tabular-nums tracking-[-0.03em] text-red-500">
                      <CountUp value={stat.number} delay={i * 0.15} />
                    </div>
                    {/* Label */}
                    <div className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-600 text-center lg:text-left">
                      {stat.label}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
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
  const isServicesInView     = useInView(servicesRef,     { once: true, amount: 0.3 });
  const isPortfolioInView    = useInView(portfolioRef,    { once: true, amount: 0.3 });
  const isTestimonialsInView = useInView(testimonialsRef, { once: true, amount: 0.3 });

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
  }, []);

  const statItems: StatItem[] = [
    { number: stats.projects_completed,  label: 'Projects Completed',  icon: <Briefcase   className="w-4 h-4" /> },
    { number: stats.happy_clients,       label: 'Happy Clients',        icon: <Users        className="w-4 h-4" /> },
    { number: stats.years_experience,    label: 'Years Experience',     icon: <Clock        className="w-4 h-4" /> },
    { number: stats.client_satisfaction, label: 'Client Satisfaction',  icon: <CheckCircle2 className="w-4 h-4" /> },
  ];

  return (
    <div className="relative overflow-hidden bg-black min-h-screen">
      {/* Mouse glow */}
      <div
        className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-300"
        style={{ background: `radial-gradient(600px at ${mousePosition.x}px ${mousePosition.y}px, rgba(239,68,68,0.15), transparent 80%)` }}
      />

      {/* ── Hero: dynamic slider or static fallback ─────────────────────── */}
      {banners !== null && banners.length > 0 ? (
        <HeroSlider banners={banners} onNavigate={onNavigate} statItems={statItems} />
      ) : (
        /* ── Static fallback hero (no banners in DB yet) ── */
        <section className="relative bg-[#080808] overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.025] pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '36px 36px' }}
          />
          <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[600px] h-[600px] bg-red-700/6 blur-[120px] rounded-full pointer-events-none" />

          <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] min-h-screen items-center">

              {/* Left */}
              <div className="order-2 lg:order-1 py-24 lg:py-0 lg:pr-10 xl:pr-16">
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  <div className="inline-flex items-center gap-2.5 rounded-full border border-white/8 bg-white/[0.035] px-4 py-2 mb-8">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-gray-400">Digital Agency</span>
                  </div>

                  <h1 className="font-black tracking-[-0.035em] leading-[1.02] text-[52px] sm:text-[60px] lg:text-[64px] xl:text-[72px] max-w-[560px] text-white">
                    Build Your Brand<br />
                    <span className="text-red-500">Digitally</span>
                  </h1>

                  <p className="mt-6 text-[16px] md:text-[17px] leading-[1.75] text-gray-500 max-w-[500px]">
                    Knight Graphics — Where creativity meets technology. We craft premium digital experiences for ambitious brands.
                  </p>

                  <div className="mt-9 flex flex-col sm:flex-row gap-3 sm:gap-4">
                    <motion.button
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      onClick={() => onNavigate('contact')}
                      className="group/btn relative overflow-hidden inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-bold text-[15px] h-[54px] px-8 rounded-xl shadow-[0_4px_24px_rgba(220,38,38,0.4)] hover:shadow-[0_6px_32px_rgba(220,38,38,0.55)] transition-all duration-300 w-full sm:w-auto"
                    >
                      <span className="relative z-10 flex items-center gap-2">
                        Get Free Consultation
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                      </span>
                      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/12 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 ease-in-out" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      onClick={() => onNavigate('portfolio')}
                      className="inline-flex items-center justify-center font-bold text-[15px] h-[54px] px-8 rounded-xl border border-white/12 text-gray-300 hover:text-white hover:border-white/25 hover:bg-white/4 transition-all duration-300 w-full sm:w-auto"
                    >
                      View Our Work
                    </motion.button>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="mt-12 pt-9 border-t border-white/[0.055] grid grid-cols-2 gap-4"
                  >
                    {statItems.map((stat, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.4 + i * 0.08 }} whileHover={{ scale: 1.03, transition: { duration: 0.2 } }} className="group cursor-default">
                        <div className="w-8 h-8 rounded-lg bg-red-500/[0.1] border border-red-500/[0.15] flex items-center justify-center text-red-500 mb-3">
                          {stat.icon}
                        </div>
                        <div className="text-[40px] md:text-[46px] font-black leading-none tabular-nums tracking-[-0.03em] text-red-500">
                          <CountUp value={stat.number} delay={i * 0.15} />
                        </div>
                        <div className="mt-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gray-600">{stat.label}</div>
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>
              </div>

              {/* Right — placeholder card */}
              <div className="order-1 lg:order-2 relative py-12 lg:py-16 lg:pl-8 xl:pl-12">
                <div className="absolute inset-[-20px] bg-red-600/6 blur-[70px] rounded-[40px] pointer-events-none" />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.7, delay: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className="relative w-full rounded-[24px] overflow-hidden border border-white/[0.07] shadow-[0_24px_80px_-8px_rgba(0,0,0,0.85)] bg-[#0f0f0f] flex items-center justify-center" style={{ minHeight: '320px', maxHeight: '650px' }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-red-950/25 via-transparent to-black" />
                  {/* Grid lines decoration */}
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="absolute left-0 right-0 border-t border-white/[0.03]" style={{ top: `${(i + 1) * 16.67}%` }} />
                  ))}
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="absolute top-0 bottom-0 border-l border-white/[0.03]" style={{ left: `${(i + 1) * 20}%` }} />
                  ))}
                  <div className="relative z-10 flex flex-col items-center gap-5">
                    <div className="w-20 h-20 rounded-2xl border border-red-800/40 bg-red-950/30 flex items-center justify-center">
                      <Sparkles className="w-9 h-9 text-red-600/70" />
                    </div>
                    <div className="text-center">
                      <p className="text-white/70 font-bold text-lg tracking-tight">Knight Graphics</p>
                      <p className="text-gray-700 text-[12px] mt-1">Add hero banners via Admin → Banners</p>
                    </div>
                  </div>
                </motion.div>
                {/* Dot grid decoration */}
                <div className="absolute top-8 -right-2 pointer-events-none">
                  <div className="grid grid-cols-5 gap-[10px] opacity-[0.12]">
                    {Array.from({ length: 25 }).map((_, i) => (
                      <div key={i} className="w-[3px] h-[3px] rounded-full bg-red-400" />
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>
      )}

      {/* ───────────── Testimonials ───────────── */}
      <section className="py-32 bg-black">

  <h2 className="text-6xl font-bold text-center text-white mb-10">
    Google Reviews
  </h2>

  <div
    className="elfsight-app-c6de12d5-6092-4324-81b3-23127b0ff793"
    data-elfsight-app-lazy
  ></div>

</section>

      {/* ── Services ────────────────────────────────────────────────── */}
      <section ref={servicesRef} className="relative py-32 bg-gradient-to-b from-black to-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }} animate={isServicesInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">Our <span className="text-red-500">Services</span></h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">Comprehensive digital solutions to elevate your business</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((svc, i) => (
              <motion.div
                key={svc.id}
                initial={{ opacity: 0, y: 50 }} animate={isServicesInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group"
              >
                <Card className="overflow-hidden bg-black/50 border-gray-800 backdrop-blur-sm hover:border-red-500 transition-all duration-300">
                  <CardContent className="p-0">
                    <div className="relative aspect-video overflow-hidden">
                      <ImageWithFallback
                        src={svc.image_url ?? ''}
                        alt={svc.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className={`absolute inset-0 bg-gradient-to-br ${gradients[i % gradients.length]} opacity-60`} />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <motion.div className="text-white" whileHover={{ scale: 1.2, rotate: 360 }} transition={{ duration: 0.5 }}>
                          {iconMap[svc.icon_name] ?? <Sparkles className="w-8 h-8" />}
                        </motion.div>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-red-500 transition-colors">{svc.title}</h3>
                      <p className="text-gray-400 mb-4">{svc.description}</p>
                      <motion.div whileHover={{ x: 5 }}>
                        <Button variant="ghost" className="text-[#FF2D2D] hover:bg-[#FF2D2D] hover:text-white p-0 h-auto font-semibold group transition-colors duration-[250ms] rounded-sm" onClick={() => onNavigate('services')}>
                          Learn More <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </motion.div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Portfolio ───────────────────────────────────────── */}
      <section ref={portfolioRef} className="relative py-32 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }} animate={isPortfolioInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">Featured <span className="text-red-500">Work</span></h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">Showcasing excellence in digital creativity</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProjects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={isPortfolioInView ? { opacity: 1, scale: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group"
              >
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/50 via-black to-black border border-gray-800 hover:border-red-500/50 transition-all duration-500 backdrop-blur-sm shadow-2xl hover:shadow-red-500/20">
                  <motion.div className="absolute inset-0 bg-gradient-to-br from-red-500/0 to-red-500/0 group-hover:from-red-500/20 group-hover:to-transparent transition-all duration-500 pointer-events-none rounded-2xl" />
                  <div className="aspect-video relative overflow-hidden">
                    <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.6 }}>
                      <ImageWithFallback src={project.cover_image ?? ''} alt={project.title} className="w-full h-full object-cover" />
                    </motion.div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-500" />
                    <motion.div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: 'radial-gradient(circle at center, rgba(239,68,68,0.2), transparent 70%)' }} />
                  </div>
                  <div className="p-6 relative z-10">
                    <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-red-500 transition-colors duration-300">{project.title}</h3>
                    <p className="text-red-500 font-semibold mb-4">{project.category}</p>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button
                        variant="outline"
                        className="w-full font-semibold transition-all duration-300 group/btn"
                        onClick={() => onNavigate('portfolio')}
                      >
                        <span className="flex items-center justify-center">
                          View Case Study <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </span>
                      </Button>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>



      {/* ── CTA ─────────────────────────────────────────────────────── */}
     <section className="relative py-32 bg-[#050505] overflow-hidden">

  {/* Background Glow */}
  <div className="absolute inset-0 overflow-hidden">

    <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-red-600/10 blur-[180px]" />

    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-red-500/5 blur-[160px]" />

  </div>

  <div className="relative z-10 max-w-6xl mx-auto px-6">

    <div className="rounded-[36px] border border-white/20 bg-white/8 backdrop-blur-2xl px-8 py-20 md:px-20 text-center shadow-[0_40px_120px_rgba(0,0,0,.45)]">

      {/* Small Label */}

      <div className="flex items-center justify-center gap-4 mb-8">

        <div className="h-px w-12 bg-red-500"></div>

        <span className="uppercase tracking-[0.35em] text-sm font-medium text-gray-400">
          KNIGHT GRAPHICS
        </span>

        <div className="h-px w-12 bg-red-500"></div>

      </div>

      {/* Heading */}

      <h2 className="text-5xl md:text-7xl font-black leading-[0.9] tracking-[-0.04em]">

        <span className="text-white">
          Designed to
        </span>

        <br />

        <span className="text-red-500">
          Stand Out
        </span>

      </h2>

      {/* Description */}

      <p className="max-w-3xl mx-auto mt-8 text-lg leading-9 text-gray-400">

        We create modern websites, premium branding, social media marketing,
        print designs, and digital solutions that help businesses build a
        strong identity and leave a lasting impression.

      </p>

      {/* Buttons */}

      <div className="flex flex-col sm:flex-row justify-center gap-5 mt-14">

        <Button
          onClick={() => onNavigate("contact")}
          className="h-14 px-10 rounded-xl bg-[#FF2D2D] hover:bg-[#ff4545] text-white text-lg font-semibold transition-all duration-300 hover:scale-105 shadow-[0_18px_45px_rgba(255,45,45,.40)]"
        >
          Start Your Project
        </Button>

        <Button
          onClick={() => window.open("https://wa.me/94742440640", "_blank")}
          className="h-14 px-10 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] text-white text-lg font-semibold transition-all duration-300 hover:scale-105 shadow-[0_18px_45px_rgba(37,211,102,.35)]"
        >
          WhatsApp Us
        </Button>

      </div>

    </div>

  </div>

</section>
    </div>
  );
}
