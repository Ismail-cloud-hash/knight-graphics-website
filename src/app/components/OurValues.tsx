import React, { useRef, useState, useCallback, ReactNode } from "react";
import { motion, useMotionValue, useSpring, useInView } from "framer-motion";
import { Sparkles, Crosshair, Zap, Flame, ArrowUpRight, LucideIcon } from "lucide-react";

/* ============================================================
   DATA
   ============================================================ */
type ValueTone = "dark" | "blaze";

interface ValueItem {
  id: string;
  number: string;
  label: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tone: ValueTone;
}

const VALUES: ValueItem[] = [
  {
    id: "creativity",
    number: "01",
    label: "First Edge",
    title: "Creativity",
    description:
      "We don't chase trends, we set them. Every frame earns its place before it ships.",
    icon: Sparkles,
    tone: "dark",
  },
  {
    id: "precision",
    number: "02",
    label: "Second Edge",
    title: "Precision",
    description:
      "Millimetre-perfect grids, considered type, deliberate motion. Nothing leaves unfinished.",
    icon: Crosshair,
    tone: "dark",
  },
  {
    id: "innovation",
    number: "03",
    label: "Third Edge",
    title: "Innovation",
    description:
      "We prototype tools before we need them and break convention on purpose.",
    icon: Zap,
    tone: "dark",
  },
  {
    id: "passion",
    number: "04",
    label: "Fourth Edge",
    title: "Passion",
    description:
      "This is a craft, not a job description. It shows in everything that carries our name.",
    icon: Flame,
    tone: "blaze",
  },
];

const OFFSETS = ["md:translate-y-2", "md:translate-y-12", "md:-translate-y-4", "md:-translate-y-10"];
const TILTS = ["md:-rotate-2", "md:rotate-1", "md:-rotate-1", "md:rotate-2"];

/* ============================================================
   MAGNETIC TILT — small, physical, not gimmicky
   ============================================================ */
function useMagnetic(strength = 10) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 20, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 200, damping: 20, mass: 0.3 });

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

  return { ref, sx, sy, onMove, onLeave };
}

/* ============================================================
   BACKGROUND — poster split, grid, noise, vertical brand mark
   ============================================================ */
function BackgroundFX() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[#050505]" />

      {/* diagonal poster color-block */}
      <div
        className="absolute inset-0 opacity-[0.5]"
        style={{
          background:
            "linear-gradient(115deg, transparent 0%, transparent 58%, rgba(255,31,61,.14) 58%, rgba(140,0,20,.22) 78%, transparent 100%)",
        }}
      />

      {/* fine grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* noise */}
      <div
        className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* one hard glow, not soft ambient soup */}
      <div className="absolute top-1/3 right-0 w-[420px] h-[420px] rounded-full bg-red-600/20 blur-[140px]" />

      {/* vertical brand watermark */}
      <div className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 -rotate-90 origin-left select-none">
        <span className="chrome-text font-display text-[10vw] md:text-[7vw] leading-none tracking-tight whitespace-nowrap opacity-[0.07]">
          KNIGHT GRAPHICS
        </span>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent" />
    </div>
  );
}

/* ============================================================
   KATANA LINE — draws itself in beneath the cards on reveal
   ============================================================ */
function KatanaLine() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  return (
    <div ref={ref} className="hidden md:block -mt-6 mb-2 px-2">
      <svg viewBox="0 0 1200 40" className="w-full h-8" preserveAspectRatio="none">
        <motion.path
          d="M0,30 L280,10 L560,26 L840,4 L1200,20"
          fill="none"
          stroke="#FF1F3D"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={inView ? { pathLength: 1, opacity: 0.6 } : {}}
          transition={{ duration: 1.4, ease: "easeInOut" }}
        />
      </svg>
    </div>
  );
}

/* ============================================================
   CARD
   ============================================================ */
function ValueCard({ value, index }: { value: ValueItem; index: number }) {
  const Icon = value.icon;
  const { ref, sx, sy, onMove, onLeave } = useMagnetic(8);
  const isBlaze = value.tone === "blaze";

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50, rotate: 0 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay: index * 0.12, ease: [0.16, 1, 0.3, 1] }}
      className={`relative shrink-0 w-[78vw] sm:w-[340px] md:w-auto md:flex-1 ${
        isBlaze ? "md:flex-[1.2] z-20" : "z-10"
      } ${OFFSETS[index]} ${TILTS[index]} ${index !== 0 ? "md:-ml-5" : ""}`}
    >
      {/* corner accent peeking from the cut */}
      <div
        className={`absolute -left-2 -top-2 w-8 h-8 rotate-45 ${
          isBlaze ? "bg-white" : "bg-red-500"
        }`}
      />

      <motion.div style={{ x: sx, y: sy }} className="relative group">
        <div
          className={`blade-card relative overflow-hidden border p-7 md:p-8 flex flex-col justify-between min-h-[380px] ${
            isBlaze
              ? "bg-[#FF1F3D] border-black/20"
              : "bg-[#0A0A0A] border-white/10"
          }`}
        >
          {/* shine sweep on hover */}
          <span className="shine pointer-events-none" />

          {/* bleeding chrome / ink numeral */}
          <span
            className={`absolute -right-2 -top-6 font-display text-[7.5rem] md:text-[8.5rem] leading-none select-none ${
              isBlaze ? "ink-text" : "chrome-text"
            }`}
          >
            {value.number}
          </span>

          <div className="relative flex items-center justify-between">
            <span
              className={`font-mono text-[11px] uppercase tracking-[0.3em] ${
                isBlaze ? "text-black/60" : "text-red-500"
              }`}
            >
              {value.label}
            </span>
          </div>

          <div className="relative mt-8">
            <div
              className={`flex h-12 w-12 items-center justify-center rotate-45 border mb-6 ${
                isBlaze ? "border-black/30 bg-black/10" : "border-red-500/30 bg-red-500/10"
              }`}
            >
              <Icon
                size={20}
                strokeWidth={1.75}
                className={`-rotate-45 ${isBlaze ? "text-black" : "text-red-500"}`}
              />
            </div>

            <h3
              className={`font-display uppercase leading-[0.85] tracking-tight text-4xl md:text-5xl ${
                isBlaze ? "text-black" : "text-white"
              }`}
            >
              {value.title}
            </h3>
            <p
              className={`mt-4 text-sm md:text-[15px] leading-6 max-w-xs ${
                isBlaze ? "text-black/70" : "text-white/50"
              }`}
            >
              {value.description}
            </p>
          </div>

          <div className="relative mt-8 flex items-center justify-between">
            <span
              className={`h-[2px] w-10 transition-all duration-500 group-hover:w-20 ${
                isBlaze ? "bg-black" : "bg-red-500"
              }`}
            />
            <ArrowUpRight
              size={18}
              className={`transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 ${
                isBlaze ? "text-black/50" : "text-white/30"
              }`}
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ============================================================
   MOBILE PROGRESS — snap scroll with dash indicator
   ============================================================ */
function MobileTrack({ children }: { children: ReactNode }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const onScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const firstChild = el.firstElementChild as HTMLElement | null;
    const cardWidth = firstChild?.offsetWidth || 1;
    const idx = Math.round(el.scrollLeft / (cardWidth + 20));
    setActive(Math.min(VALUES.length - 1, Math.max(0, idx)));
  }, []);

  return (
    <div className="md:hidden">
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-none -mx-6 px-6 pb-4"
      >
        {children}
      </div>
      <div className="mt-4 flex items-center justify-center gap-2">
        {VALUES.map((v, i) => (
          <span
            key={v.id}
            className={`h-[3px] rounded-full transition-all duration-300 ${
              i === active ? "w-8 bg-red-500" : "w-3 bg-white/20"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   SECTION
   ============================================================ */
export default function OurValues() {
  return (
    <section className="relative overflow-hidden bg-[#050505] py-24 md:py-32">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Anton&family=JetBrains+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap');

        .font-display { font-family: 'Anton', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        section, section * { font-family: 'Inter', sans-serif; }
        section h3, section .font-display { font-family: 'Anton', sans-serif; }
        section .font-mono { font-family: 'JetBrains Mono', monospace; }

        .chrome-text {
          background: linear-gradient(180deg, #fff 0%, #cfcfcf 35%, #6f6f6f 55%, #fdfdfd 80%, #8a8a8a 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .ink-text {
          background: linear-gradient(180deg, #1a0000 0%, #000 60%, #1a0000 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .blade-card {
          clip-path: polygon(28px 0, 100% 0, 100% calc(100% - 28px), calc(100% - 28px) 100%, 0 100%, 0 28px);
        }

        .shine {
          position: absolute;
          inset: 0;
          background: linear-gradient(115deg, transparent 40%, rgba(255,255,255,.16) 50%, transparent 60%);
          transform: translateX(-120%);
          transition: transform .7s ease;
        }
        .group:hover .shine { transform: translateX(120%); }

        .scrollbar-none::-webkit-scrollbar { display: none; }
        .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }

        @media (prefers-reduced-motion: reduce) {
          .shine { transition: none; }
        }
      `}</style>

      <BackgroundFX />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mb-16 md:mb-20"
        >
          <h2 className="mt-4 font-display uppercase leading-[0.82] tracking-tight text-white text-6xl md:text-8xl text-center">
            <span className="chrome-text">Our Values</span>
          </h2>
        </motion.div>

        {/* desktop cascade */}
        <div className="hidden md:flex items-stretch">
          {VALUES.map((value, i) => (
            <ValueCard key={value.id} value={value} index={i} />
          ))}
        </div>
        <div className="hidden md:block">
          <KatanaLine />
        </div>

        {/* mobile track */}
        <MobileTrack>
          {VALUES.map((value, i) => (
            <div key={value.id} className="snap-center shrink-0">
              <ValueCard value={value} index={i} />
            </div>
          ))}
        </MobileTrack>
      </div>
    </section>
  );
}
