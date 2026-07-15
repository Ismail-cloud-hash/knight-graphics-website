import { motion } from 'motion/react';
import { useState, useEffect, useRef } from 'react';
import { useInView } from 'motion/react';
import { teamDB, aboutUsDB, type TeamMember, type AboutUs } from '../lib/db';
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { ArrowRight } from "lucide-react";
import {
  Target,
  Eye,
  Award,
  Users,
  Heart,
  TrendingUp,
  Shield,
  Sparkles
} from "lucide-react";

interface AboutUsProps {
  onNavigate: (section: string) => void;
}

export function AboutUs({ onNavigate }: AboutUsProps) {
  const [aboutData, setAboutData] = useState<AboutUs | null>(null);
  const storyRef = useRef<HTMLElement>(null);
  const storyInView = useInView(storyRef as React.RefObject<HTMLElement>, { once: true, amount: 0.15 });

  useEffect(() => {
    aboutUsDB.get().then(d => { if (d) setAboutData(d); }).catch(() => {});
  }, []);

  const values = [
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: "Creativity",
      description: "We push boundaries and think outside the box to deliver innovative solutions"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Quality",
      description: "Premium standards in every project, ensuring excellence in execution"
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: "Passion",
      description: "Driven by love for design and commitment to client success"
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "Innovation",
      description: "Staying ahead with cutting-edge trends and technologies"
    }
  ];

  const stats = [
    { number: "20+", label: "Projects Completed" },
    { number: "10+", label: "Happy Clients" },
    { number: "3+", label: "Years Experience" },
    { number: "100%", label: "Client Satisfaction" }
  ];

  const [team, setTeam] = useState<TeamMember[]>([]);

  useEffect(() => {
    teamDB.listActive().then(setTeam).catch(() => {});
  }, []);

  return (
    <div className="relative bg-black min-h-screen">
      {/* Hero Section */}
      <section className="relative py-40 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <motion.div
            className="absolute inset-0"
            style={{
            background:
            "radial-gradient(circle at 20% 20%, rgba(220,38,38,0.05), transparent 55%)"
            }}
            /> 

          {/* Floating particles */}
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-red-500/30 rounded-full"
              initial={{
                x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                y: Math.random() * 400,
              }}
              animate={{
                y: [null, Math.random() * 400],
                opacity: [0.2, 0.6, 0.2],
              }}
              transition={{
                duration: Math.random() * 8 + 8,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="inline-block mb-6"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, type: "spring" }}
            >
            </motion.div>

           <div className="space-y-8">

            <span
              className="inline-block
              text-sm
              uppercase
              tracking-[0.35em]
              text-red-500
              font-semibold"
            >
              ABOUT KNIGHT GRAPHICS
            </span>

            <h1
              className="
              text-4xl
              md:text-6xl
              xl:text-7xl
              font-extrabold
              leading-[1.05]
              tracking-[-0.03em]
              text-white"
            >

              Building Digital

              <br />

              <span className="text-white">
                Brands
              </span>

              <span className="text-red-500">
                {" "}That Last.
              </span>

            </h1>

            <p
              className="
              max-w-2xl
              mx-auto
              text-lg
              md:text-xl
              leading-8
              text-gray-400"
            >

              We help businesses grow through
              branding, websites, UI/UX,
              social media marketing and creative
              design that leaves a lasting impression.

            </p>

          </div>
          </motion.div>
        </div>
      </section>

      {/* ── Our Story — loaded from Supabase about_us table ── */}
      {aboutData && (
        <section
          ref={storyRef}
          className={`py-20 overflow-hidden ${
            aboutData.background_style === 'gradient'
              ? 'bg-gradient-to-br from-[#0c0101] via-red-950/10 to-[#080808]'
              : 'bg-gradient-to-b from-black to-gray-950'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${
              aboutData.media_position === 'left' ? 'lg:[&>*:first-child]:order-2 lg:[&>*:last-child]:order-1' : ''
            }`}>

              {/* Text column */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="flex flex-col items-center text-center lg:items-start lg:text-left gap-5"
              >
                {/* Badge */}
                {aboutData.badge_text && (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="inline-flex items-center gap-3 rounded-full
                    border border-red-500/30
                    bg-gradient-to-r from-red-500/10 to-transparent
                    px-6 py-3
                    backdrop-blur-xl
                    shadow-lg shadow-red-500/20"
                  >

                  <Sparkles className="w-4 h-4 text-red-500"/>

                  <span className="uppercase tracking-[0.30em] text-sm font-semibold text-white">

                  {aboutData.badge_text}

                  </span>

                  <div className="w-8 h-px bg-red-500"/>

                  </motion.div>
                )}

                {/* Heading with optional highlight word */}
                <h2 className="text-5xl md:text-7xl font-black leading-tight text-white">
                  {(() => {
                    const t = aboutData.title;
                    const hw = aboutData.highlight_word;
                    if (!hw || !t.includes(hw)) return t;
                    const parts = t.split(hw);
                    return <>{parts[0]}<span className="text-red-500">{hw}</span>{parts[1]}</>;
                  })()}
                </h2>

                {/* Short description */}
                {/* Short description */}
                {aboutData.short_description && (
                  <p className="text-xl md:text-2xl font-semibold font-semibold text-white leading-snug max-w-2xl">
                    {aboutData.short_description}
                  </p>
                )}

                {/* Paragraphs */}
                <div className="space-y-6 max-w-2xl">
                  {aboutData.paragraph_one && (
                    <p className="text-lg md:text-xl text-gray-300 leading-9 font-light">
                      {aboutData.paragraph_one}
                    </p>
                  )}

                  {aboutData.paragraph_two && (
                    <p className="text-lg md:text-xl text-gray-300 leading-9 font-light">
                      {aboutData.paragraph_two}
                    </p>
                  )}

                  {aboutData.paragraph_three && (
                    <p className="text-lg md:text-xl text-gray-300 leading-9 font-light">
                      {aboutData.paragraph_three}
                    </p>
                  )}
                </div>

                {/* CTA Button */}
                {aboutData.button_text && (
                  <motion.div
                    className="mt-8"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      onClick={() => {
                        const link = aboutData.button_link ?? "";

                        if (link.startsWith("http")) {
                          window.open(link, "_blank");
                        } else {
                          onNavigate(link.replace(/^\//, "") || "contact");
                        }
                      }}
                      className="group relative overflow-hidden rounded-full
                      bg-gradient-to-r from-red-600 to-red-500
                      hover:from-red-500 hover:to-red-600
                      text-white
                      px-8 py-6
                      text-lg
                      font-semibold
                      shadow-[0_15px_40px_rgba(239,68,68,0.35)]
                      transition-all duration-300"
                    >
                      <span className="relative z-10 flex items-center gap-3">
                        {aboutData.button_text}
                        <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>

                      <motion.div
                        className="absolute inset-0 bg-white/10"
                        initial={{ x: "-100%", skewX: -20 }}
                        whileHover={{ x: "200%" }}
                        transition={{ duration: 0.6 }}
                      />
                    </Button>
                  </motion.div>
                )}
              </motion.div>

              {/* Media column */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.7, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="relative"
              >
                {/* Glow halo */}
                <div className="absolute inset-[-20px] bg-red-600/[0.06] blur-[60px] rounded-[40px] pointer-events-none" />

                {/* Glass border */}
                <div className="relative rounded-2xl p-[1px] bg-gradient-to-br from-white/[0.1] via-white/[0.03] to-white/[0.01] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85)]">
                  <div className="relative rounded-[15px] overflow-hidden bg-[#0d0d0d]">
                    {/* ── Image ── */}
                    {aboutData.media_type === 'image' && aboutData.image_url && (
                      <ImageWithFallback
                        src={aboutData.image_url}
                        alt={aboutData.title}
                        className="w-full h-auto"
                        style={{ maxHeight: '600px', objectFit: 'contain', display: 'block' }}
                      />
                    )}

                    {/* ── MP4 / WebM video ── */}
                    {aboutData.media_type === 'video' && aboutData.video_url && (
                      <video
                        src={aboutData.video_url}
                        className="w-full h-auto block"
                        style={{ maxHeight: '600px', objectFit: 'contain' }}
                        autoPlay muted loop playsInline
                      />
                    )}

                    {/* ── YouTube (always 16:9) ── */}
                    {aboutData.media_type === 'youtube' && aboutData.youtube_url && (() => {
                      const m = aboutData.youtube_url.match(/(?:v=|youtu\.be\/|embed\/)([^&?/\n]+)/);
                      const vid = m?.[1] ?? aboutData.youtube_url;
                      return (
                        <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
                          <ImageWithFallback
                            src={`https://img.youtube.com/vi/${vid}/maxresdefault.jpg`}
                            alt={aboutData.title}
                            className="absolute inset-0 w-full h-full object-cover"
                            style={{ width: '100%', height: '100%' }}
                          />
                          <a
                            href={aboutData.youtube_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/15 transition-colors group/yt"
                            aria-label="Watch on YouTube"
                          >
                            <div className="w-16 h-16 rounded-full bg-black/50 backdrop-blur-xl border border-white/20 flex items-center justify-center transition-all duration-300 group-hover/yt:scale-110 group-hover/yt:bg-red-600/85">
                              <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[17px] border-l-white border-b-[10px] border-b-transparent ml-1" />
                            </div>
                          </a>
                        </div>
                      );
                    })()}

                    {/* Placeholder when no media uploaded yet */}
                    {!aboutData.image_url && !aboutData.video_url && !aboutData.youtube_url && (
                      <div className="w-full aspect-video bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
                        <Sparkles className="w-12 h-12 text-red-900/40" />
                      </div>
                    )}

                    {/* Corner gloss */}
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.04)_0%,transparent_40%)] pointer-events-none" />
                  </div>
                </div>
              </motion.div>

            </div>
          </div>
        </section>
      )}

      {/* Mission & Vision */}
      <section className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <Card className="bg-gradient-to-br from-gray-900/50 via-black to-black border-gray-800 hover:border-red-500/50 transition-all duration-500 h-full backdrop-blur-sm relative overflow-hidden group">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-br from-red-500/0 to-red-500/0 group-hover:from-red-500/10 group-hover:to-transparent transition-all duration-500 pointer-events-none"
                />
                <CardContent className="p-8 relative z-10">
                  <motion.div whileHover={{ scale: 1.1, rotate: 360 }} transition={{ duration: 0.5 }}>
                    <Target className="w-12 h-12 text-red-500 mb-4" />
                  </motion.div>
                  <h3 className="text-xl md:text-2xl font-semibold font-black text-white mb-4">Our Mission</h3>
                  <p className="text-gray-300 leading-relaxed">
                    To empower businesses with exceptional digital solutions that drive growth,
                    enhance brand presence, and create lasting impressions. We strive to be
                    more than a service provider—we're your strategic partner in success.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Card className="bg-gradient-to-br from-gray-900/50 via-black to-black border-gray-800 hover:border-red-500/50 transition-all duration-500 h-full backdrop-blur-sm relative overflow-hidden group">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-br from-red-500/0 to-red-500/0 group-hover:from-red-500/10 group-hover:to-transparent transition-all duration-500 pointer-events-none"
                />
                <CardContent className="p-8 relative z-10">
                  <motion.div whileHover={{ scale: 1.1, rotate: 360 }} transition={{ duration: 0.5 }}>
                    <Eye className="w-12 h-12 text-red-500 mb-4" />
                  </motion.div>
                  <h3 className="text-xl md:text-2xl font-semibold font-black text-white mb-4">Our Vision</h3>
                  <p className="text-gray-300 leading-relaxed">
                    To be the world's most trusted creative agency, recognized for innovation,
                    quality, and client success. We envision a future where every brand we
                    touch becomes a market leader in their industry.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-gradient-to-b from-black to-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black leading-[1] text-white">
              Our <span className="text-red-500">Values</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -10 }}
              >
                <Card className="bg-gradient-to-br from-gray-900/50 via-black to-black border-gray-800 hover:border-red-500/50 transition-all duration-500 h-full backdrop-blur-sm relative overflow-hidden group">
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-red-500/0 to-red-500/0 group-hover:from-red-500/10 group-hover:to-transparent transition-all duration-500 pointer-events-none"
                  />
                  <CardContent className="p-6 text-center relative z-10">
                    <motion.div
                      className="w-16 h-16 bg-red-500/20 rounded-xl flex items-center justify-center text-red-500 mx-auto mb-4 group-hover:bg-red-500 group-hover:text-white transition-all duration-300"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      {value.icon}
                    </motion.div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-red-500 transition-colors">{value.title}</h3>
                    <p className="text-gray-400 leading-relaxed">{value.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-gradient-to-r from-red-600 to-red-500 relative overflow-hidden">
        <motion.div
          className="absolute inset-0"
          animate={{
            backgroundImage: [
              'radial-gradient(circle at 20% 50%, rgba(0,0,0,0.3) 0%, transparent 50%)',
              'radial-gradient(circle at 80% 50%, rgba(0,0,0,0.3) 0%, transparent 50%)',
            ],
          }}
          transition={{ duration: 5, repeat: Infinity, repeatType: 'reverse' }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="text-center"
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="text-5xl md:text-6xl font-bold text-white mb-2">
                  {stat.number}
                </div>
                <div className="text-white/90 text-sm md:text-base">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team — hidden automatically when no active members */}
      {team.length > 0 && (
        <section className="py-20 bg-black">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
                Meet Our <span className="text-red-500">Team</span>
              </h2>
              <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                Talented professionals dedicated to your success
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {team.map((member, index) => {
                const photo =
                  member.profile_photo ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(member.full_name)}&background=dc2626&color=fff&size=400`;
                return (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{ y: -10 }}
                  >
                    <Card className="bg-gradient-to-br from-gray-900/50 via-black to-black border-gray-800 hover:border-red-500/50 transition-all duration-500 overflow-hidden backdrop-blur-sm relative group">
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-br from-red-500/0 to-red-500/0 group-hover:from-red-500/10 group-hover:to-transparent transition-all duration-500 pointer-events-none"
                      />
                      <CardContent className="p-0 relative z-10">
                        <div className="aspect-square overflow-hidden relative">
                          <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.5 }}>
                            <img
                              src={photo}
                              alt={member.full_name}
                              className="w-full h-full object-cover"
                              onError={e => {
                                (e.target as HTMLImageElement).src =
                                  `https://ui-avatars.com/api/?name=${encodeURIComponent(member.full_name)}&background=dc2626&color=fff&size=400`;
                              }}
                            />
                          </motion.div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        </div>
                        <div className="p-6 text-center">
                          <h3 className="text-xl font-bold text-white mb-1 group-hover:text-red-500 transition-colors">
                            {member.full_name}
                          </h3>
                          <p className="text-red-500 font-semibold">{member.job_title}</p>
                          {member.short_bio && (
                            <p className="text-gray-500 text-xs mt-2 line-clamp-2 leading-relaxed">
                              {member.short_bio}
                            </p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 bg-gradient-to-b from-black to-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <Award className="w-16 h-16 text-red-500 mx-auto mb-6" />
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Start Your Project?
            </h2>
            <p className="text-xl text-gray-300 mb-12">
              Let's create something amazing together. Get in touch with our team today.
            </p>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                size="lg"
                onClick={() => onNavigate('contact')}
                className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 text-white shadow-2xl shadow-red-500/50 relative overflow-hidden group px-10 py-7 text-lg font-semibold"
              >
                <span className="relative z-10">Get Started Now</span>
                <motion.div
                  className="absolute inset-0 bg-white/20"
                  initial={{ x: '-100%', skewX: -15 }}
                  whileHover={{ x: '200%' }}
                  transition={{ duration: 0.6 }}
                />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
