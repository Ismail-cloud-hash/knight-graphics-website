import React, { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import DigitalAgency from "../../imports/DigitalAgency.png";

/**
 * FinalCTASection
 * Editorial, asymmetrical closing section for Knight Graphics.
 * Drop this in place of the previous centered glass-card CTA block,
 * directly above the site footer.
 */
export default function FinalCTASection() {
  return (
    <section className="relative w-full bg-[#050505] text-[#EDEDED] overflow-hidden border-t border-white/[0.06]">
      {/* ── Ambient texture: faint grid + grain, no glow ── */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.05]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)
            `,
            backgroundSize: "120px 120px",
          }}
        />
      </div>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-16 py-24 sm:py-32 lg:py-40">
        <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] gap-16 lg:gap-10 items-center">
          {/* ── LEFT — editorial copy block (unchanged) ── */}
          <div>
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="block font-mono text-[11px] tracking-[0.25em] uppercase text-[#FF2D2D] mb-6"
            >

            </motion.span>

            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="font-sans font-extrabold uppercase tracking-tight leading-[0.92] text-[13vw] sm:text-6xl md:text-7xl lg:text-[5.5vw] xl:text-[80px]"
            >
              Ready to build
              <br />
              something{" "}
              <span className="text-[#FF2D2D] italic font-serif font-light not-italic">
                different.
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 max-w-md font-sans text-base sm:text-lg text-neutral-400 font-light leading-relaxed"
            >
              We take on a small number of projects at a time, by design. That means
              direct access to the people doing the work, honest timelines, and a
              finished identity that actually holds up outside a pitch deck.
            </motion.p>

            {/* ── Action row ── */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="mt-12 flex flex-col sm:flex-row items-stretch sm:items-center gap-4"
            >
              <RippleButton
                href="mailto:studio@knightgraphics.com"
                bg="#FF2D2D"
                hoverBg="#ffffff"
                hoverText="#050505"
                textColor="#ffffff"
              >
                <span>Start Your Project</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </RippleButton>

              <RippleButton
                href="https://wa.me/10000000000"
                bg="transparent"
                hoverBg="#22C55E"
                hoverText="#050505"
                textColor="#22C55E"
                border="#22C55E"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Us</span>
              </RippleButton>
            </motion.div>

            {/* ── Fine print row ── */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-16 pt-8 border-t border-white/10 flex flex-wrap gap-x-10 gap-y-3 font-mono text-[11px] tracking-widest uppercase text-neutral-500"
            >
            </motion.div>
          </div>

          {/* ── RIGHT — 45% : illustration scene ── */}
          <div className="flex justify-center lg:justify-end">
            <IllustrationScene />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────
   Right-side signature visual: a custom illustration staged
   like an active studio desk — the artwork itself plus a
   handful of real production artifacts (wireframe, logo,
   social post, packaging, palette) drifting around it,
   tied together with thin construction lines. No panels,
   no glass, no dashboard chrome.
   ───────────────────────────────────────────────────────── */
function IllustrationScene() {
  const wrapperRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const springCfg = { damping: 30, stiffness: 90 };
  const sx = useSpring(mx, springCfg);
  const sy = useSpring(my, springCfg);

  const handleMouseMove = (e) => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  // Depth layers: bigger numbers drift more.
  const dNear = 22;
  const dMid = 14;
  const dFar = 8;

  const nearX = useTransform(sx, [-0.5, 0.5], [dNear, -dNear]);
  const nearY = useTransform(sy, [-0.5, 0.5], [dNear, -dNear]);
  const midX = useTransform(sx, [-0.5, 0.5], [dMid, -dMid]);
  const midY = useTransform(sy, [-0.5, 0.5], [dMid, -dMid]);
  const farX = useTransform(sx, [-0.5, 0.5], [dFar, -dFar]);
  const farY = useTransform(sy, [-0.5, 0.5], [dFar, -dFar]);

  return (
    <motion.div
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-[280px] sm:max-w-[380px] lg:max-w-[460px] aspect-square"
    >
      {/* Soft red glow behind the illustration */}
      <div
        className="absolute inset-[12%] rounded-full blur-3xl opacity-25 pointer-events-none"
        style={{ backgroundColor: "#FF2D2D" }}
      />

      {/* Faint particles */}
      <Particles />

      {/* Thin construction lines connecting the floating pieces */}
      <svg
        viewBox="0 0 460 460"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <line x1="230" y1="230" x2="55" y2="70" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
        <line x1="230" y1="230" x2="400" y2="60" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
        <line x1="230" y1="230" x2="30" y2="330" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
        <line x1="230" y1="230" x2="410" y2="360" stroke="rgba(255,45,45,0.18)" strokeWidth="1" />
        <line x1="230" y1="230" x2="215" y2="430" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      </svg>

      {/* Main illustration — swap the src for the supplied artwork */}
      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute inset-[14%] flex items-center justify-center"
      >
        <motion.img
          src={DigitalAgency}
          alt="Knight Graphics brand illustration"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-full h-full object-contain select-none"
          draggable={false}
        />
      </motion.div>

      {/* ── Floating production artifacts ── */}

      {/* Website wireframe */}
      <FloatingPiece
        style={{ x: farX, y: farY }}
        className="absolute -top-2 left-0 w-[108px] sm:w-[128px]"
        floatDuration={5}
        delay={0.15}
      >
        <div className="border border-white/15 bg-[#0A0A0A] px-3 py-2.5 space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="w-6 h-1 bg-white/25" />
            <div className="w-1 h-1 bg-[#FF2D2D]" />
          </div>
          <div className="h-1 w-full bg-white/10" />
          <div className="h-1 w-4/5 bg-white/10" />
          <div className="h-1 w-2/3 bg-white/10" />
          <div className="mt-2 h-2.5 w-9 bg-[#FF2D2D]/80" />
        </div>
        <span className="mt-1.5 block font-mono text-[8px] tracking-widest uppercase text-neutral-600">
          Site — Wireframe
        </span>
      </FloatingPiece>

      {/* Logo mockup */}
      <FloatingPiece
        style={{ x: midX, y: midY }}
        className="absolute top-0 right-0 w-[74px] sm:w-[86px]"
        floatDuration={6}
        delay={0.3}
      >
        <div className="border border-white/15 bg-[#0A0A0A] aspect-square flex items-center justify-center">
          <div className="relative w-6 h-6">
            <div className="absolute inset-0 border-t border-l border-white/25" />
            <div className="absolute bottom-0 right-0 w-2 h-2 bg-[#FF2D2D]" />
          </div>
        </div>
        <span className="mt-1.5 block font-mono text-[8px] tracking-widest uppercase text-neutral-600 text-right">
          Logotype
        </span>
      </FloatingPiece>

      {/* Social media post */}
      <FloatingPiece
        style={{ x: midX, y: midY }}
        className="absolute bottom-6 left-0 w-[92px] sm:w-[106px]"
        floatDuration={4.5}
        delay={0.45}
      >
        <div className="border border-white/15 bg-[#0A0A0A] p-2.5 space-y-2">
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 bg-white/15 flex items-center justify-center font-mono text-[6px] text-neutral-500">
              K
            </div>
            <div className="h-1 w-8 bg-white/15" />
          </div>
          <div className="h-12 w-full bg-gradient-to-br from-[#FF2D2D]/15 to-transparent border border-white/10" />
          <div className="flex gap-1">
            <div className="h-[3px] w-3 bg-white/15" />
            <div className="h-[3px] w-3 bg-white/15" />
            <div className="h-[3px] w-3 bg-white/15" />
          </div>
        </div>
        <span className="mt-1.5 block font-mono text-[8px] tracking-widest uppercase text-neutral-600">
          Social — Post
        </span>
      </FloatingPiece>

      {/* Packaging box */}
      <FloatingPiece
        style={{ x: farX, y: farY }}
        className="absolute bottom-0 right-2 w-[90px] sm:w-[104px]"
        floatDuration={5.5}
        delay={0.6}
      >
        <div className="border border-white/15 bg-[#0A0A0A] p-2.5">
          <svg viewBox="0 0 100 80" className="w-full h-auto">
            <path d="M10 24 L50 8 L90 24 L50 40 Z" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
            <path d="M10 24 L10 60 L50 76 L50 40 Z" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
            <path d="M90 24 L90 60 L50 76 L50 40 Z" fill="none" stroke="#FF2D2D" strokeOpacity="0.55" strokeWidth="1" />
          </svg>
        </div>
        <span className="mt-1.5 block font-mono text-[8px] tracking-widest uppercase text-neutral-600 text-right">
          Packaging
        </span>
      </FloatingPiece>

      {/* Color palette */}
      <FloatingPiece
        style={{ x: nearX, y: nearY }}
        className="absolute top-1/2 -right-1 -translate-y-1/2 w-[64px] sm:w-[72px]"
        floatDuration={4}
        delay={0.75}
      >
        <div className="border border-white/15 bg-[#0A0A0A] p-2 flex flex-col gap-1">
          {["#FF2D2D", "#EDEDED", "#3A3A3A", "#050505"].map((c) => (
            <div key={c} className="flex items-center gap-1.5">
              <div className="w-3 h-3 border border-white/10" style={{ backgroundColor: c }} />
              <span className="font-mono text-[6.5px] text-neutral-600 tracking-tight">{c}</span>
            </div>
          ))}
        </div>
      </FloatingPiece>
    </motion.div>
  );
}

function FloatingPiece({ children, className, style, floatDuration = 5, delay = 0 }) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: floatDuration, repeat: Infinity, ease: "easeInOut", delay }}
        whileHover={{ scale: 1.04 }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function Particles() {
  const specks = [
    { top: "12%", left: "45%", size: 2, delay: 0 },
    { top: "30%", left: "8%", size: 2, delay: 0.6 },
    { top: "68%", left: "20%", size: 1.5, delay: 1.1 },
    { top: "78%", left: "55%", size: 2, delay: 0.3 },
    { top: "20%", left: "80%", size: 1.5, delay: 0.8 },
    { top: "55%", left: "88%", size: 2, delay: 1.4 },
    { top: "42%", left: "38%", size: 1.5, delay: 0.5 },
    { top: "88%", left: "35%", size: 1.5, delay: 1.7 },
  ];
  return (
    <div className="absolute inset-0 pointer-events-none">
      {specks.map((s, i) => (
        <motion.span
          key={i}
          className="absolute bg-white/25"
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            transform: "rotate(45deg)",
          }}
          animate={{ y: [0, -6, 0], opacity: [0.15, 0.4, 0.15] }}
          transition={{ duration: 4 + i * 0.4, repeat: Infinity, ease: "easeInOut", delay: s.delay }}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Button with a restrained ripple-on-click micro-interaction.
   ───────────────────────────────────────────────────────── */
function RippleButton({ href, children, bg, hoverBg, hoverText, textColor, border }) {
  const [ripples, setRipples] = React.useState([]);

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now();
    setRipples((prev) => [
      ...prev,
      { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
    ]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 650);
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      className="group relative overflow-hidden inline-flex items-center justify-center gap-2 px-7 py-4 font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-300"
      style={{
        backgroundColor: bg,
        color: textColor,
        border: border ? `1px solid ${border}` : "1px solid transparent",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = hoverBg;
        e.currentTarget.style.color = hoverText;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = bg;
        e.currentTarget.style.color = textColor;
      }}
    >
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute rounded-full bg-white/30 pointer-events-none"
          style={{
            left: r.x,
            top: r.y,
            width: 10,
            height: 10,
            transform: "translate(-50%, -50%)",
            animation: "kg-ripple 650ms ease-out forwards",
          }}
        />
      ))}
      <style>{`
        @keyframes kg-ripple {
          to {
            width: 400px;
            height: 400px;
            opacity: 0;
          }
        }
      `}</style>
    </a>
  );
}