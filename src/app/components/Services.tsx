import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import {
  Code, Megaphone, Palette, Printer, Package, Video, CreditCard,
  CheckCircle, ArrowRight, Sparkles, Star, Globe, DollarSign,
} from 'lucide-react';
import { servicesDB, type Service } from '../lib/db';

interface ServicesProps {
  onNavigate: (section: string) => void;
}

// ── icon map keyed by icon_name column ───────────────────────────────────────
const iconMap: Record<string, React.ReactNode> = {
  Code:       <Code       className="w-12 h-12" />,
  Megaphone:  <Megaphone  className="w-12 h-12" />,
  Palette:    <Palette    className="w-12 h-12" />,
  Printer:    <Printer    className="w-12 h-12" />,
  Package:    <Package    className="w-12 h-12" />,
  Video:      <Video      className="w-12 h-12" />,
  CreditCard: <CreditCard className="w-12 h-12" />,
  Sparkles:   <Sparkles   className="w-12 h-12" />,
  Star:       <Star       className="w-12 h-12" />,
  Globe:      <Globe      className="w-12 h-12" />,
};

// ── static fallback shown while Supabase loads ────────────────────────────────
const FALLBACK: Service[] = [
  { id: 'f1', title: 'Website Development',    description: 'Custom websites that drive conversions and elevate your brand presence online.',        image_url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1080', icon_name: 'Code',       features: ['Responsive & Mobile-First Design','E-Commerce Solutions','Custom CMS Development','SEO Optimization','Performance Optimization'], pricing: null, display_order: 1, is_active: true, created_at: '', updated_at: '' },
  { id: 'f2', title: 'Social Media Management', description: 'Strategic content creation and management that engages and converts your audience.',     image_url: 'https://images.unsplash.com/photo-1683721003111-070bcc053d8b?w=1080', icon_name: 'Megaphone',  features: ['Content Strategy & Planning','Daily Posting & Engagement','Social Media Advertising','Analytics & Reporting','Community Management'],     pricing: null, display_order: 2, is_active: true, created_at: '', updated_at: '' },
  { id: 'f3', title: 'Branding & Logo Design',  description: 'Memorable brand identities that stand out in the market.',                              image_url: 'https://images.unsplash.com/photo-1770591060040-25fd7d6a4c1f?w=1080', icon_name: 'Palette',    features: ['Logo Design & Variations','Brand Identity Systems','Brand Guidelines','Business Card Design','Stationery Design'],                             pricing: null, display_order: 3, is_active: true, created_at: '', updated_at: '' },
  { id: 'f4', title: 'Printing Solutions',       description: 'Premium quality printing services for all your business and marketing materials.',       image_url: 'https://images.unsplash.com/photo-1503694978374-8a2fa686963a?w=1080', icon_name: 'Printer',    features: ['Business Cards & Flyers','Brochures & Catalogs','Posters & Banners','Letterheads & Envelopes','Large Format Printing'],                        pricing: null, display_order: 4, is_active: true, created_at: '', updated_at: '' },
  { id: 'f5', title: 'Packaging Design',         description: 'Eye-catching packaging solutions that make your products irresistible on the shelf.',    image_url: 'https://images.unsplash.com/photo-1617825295690-28ae56c56135?w=1080', icon_name: 'Package',    features: ['Product Packaging','Label Design','Box & Container Design','Custom Packaging Solutions','Eco-Friendly Options'],                               pricing: null, display_order: 5, is_active: true, created_at: '', updated_at: '' },
  { id: 'f6', title: 'Promotional Videos',       description: 'Compelling video content that tells your brand story and captivates your audience.',     image_url: 'https://images.unsplash.com/photo-1528109966604-5a6a4a964e8d?w=1080', icon_name: 'Video',      features: ['Corporate Videos','Product Demonstrations','Social Media Videos','Animated Explainers','Video Editing & Post-Production'],                      pricing: null, display_order: 6, is_active: true, created_at: '', updated_at: '' },
  { id: 'f7', title: 'Billing & POS Systems',    description: 'Streamlined digital solutions for modern businesses to manage sales and inventory.',    image_url: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=1080', icon_name: 'CreditCard', features: ['Custom POS Solutions','Inventory Management','Sales Analytics','Cloud-Based Systems','Multi-Location Support'],                                pricing: null, display_order: 7, is_active: true, created_at: '', updated_at: '' },
];

export function Services({ onNavigate }: ServicesProps) {
  const [services, setServices] = useState<Service[]>(FALLBACK);

  useEffect(() => {
    servicesDB
      .list()
      .then(data => {
        const active = data.filter(s => s.is_active);
        if (active.length > 0) setServices(active);
      })
      .catch(e => console.warn('Services: Supabase load failed, using fallback.', e));
  }, []);

  return (
    <div className="relative bg-black min-h-screen">

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="relative py-40 overflow-hidden">
        <div className="absolute inset-0">
          <motion.div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 15% 20%, rgba(220,38,38,0.05), transparent 50%)",
          }}
          animate={{
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
          {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 rounded-full bg-red-500/20"
                  initial={{
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * 400,
                  }}
                  animate={{
                    y: [null, Math.random() * 400],
                    opacity: [0.2, 0.6, 0.2],
                  }}
                  transition={{
                    duration: Math.random() * 8 + 8,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              ))}
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            
            <div className="space-y-8">

  <span
    className="
    inline-flex
    items-center
    gap-3
    px-5
    py-2
    rounded-full
    border
    border-red-500/20
    bg-red-500/5
    text-red-400
    uppercase
    tracking-[0.35em]
    text-xs
    font-semibold"
  >
    OUR SERVICES
  </span>

  <h1
    className="
    text-5xl
    md:text-6xl
    xl:text-7xl
    font-extrabold
    leading-[1.05]
    tracking-[-0.03em]
    text-white"
  >

    Creative Solutions

    <br />

    <span className="text-red-500">
      Built For Growth.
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

    From branding and website development to social media
    marketing and printing, we create digital experiences
    that help businesses stand out and grow.

  </p>

</div>
          </motion.div>
        </div>
      </section>

      {/* ── Service Cards ───────────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-b from-black to-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-24">
            {services.map((svc, i) => (
              <motion.div
                key={svc.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, delay: i * 0.05 }}
              >
                <Card className="overflow-hidden bg-[#0B0B0B] border border-white/10 hover:border-red-500/40 hover:shadow-[0_20px_80px_rgba(239,68,68,0.15)] transition-all duration-500">
                  <CardContent className="p-0">
                    <div className={`grid grid-cols-1 lg:grid-cols-2 gap-0 ${i % 2 === 1 ? 'lg:grid-flow-dense' : ''}`}>

                      {/* Image */}
                      <motion.div
                        className={`relative aspect-video lg:aspect-square overflow-hidden ${i % 2 === 1 ? 'lg:col-start-2' : ''}`}
                        whileHover={{ scale: 1.03 }}
                        transition={{ duration: 0.5 }}
                      >
                        <ImageWithFallback src={svc.image_url ?? ''} alt={svc.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                        <motion.div className="absolute inset-0 flex items-center justify-center" whileHover={{ scale: 1.2, rotate: 360 }} transition={{ duration: 0.5 }}>
                          <div className="w-20 h-20 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white">
                            {iconMap[svc.icon_name] ?? <Sparkles className="w-12 h-12" />}
                          </div>
                        </motion.div>
                      </motion.div>

                      {/* Content */}
                      <div className={`p-8 lg:p-12 flex flex-col justify-center ${i % 2 === 1 ? 'lg:col-start-1 lg:row-start-1' : ''}`}>
                        <motion.div
                          initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8 }}
                        >
                          <div className="text-red-500 mb-4">{iconMap[svc.icon_name] ?? <Sparkles className="w-12 h-12" />}</div>
                          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{svc.title}</h2>
                          <p className="text-gray-300 text-lg mb-6">{svc.description}</p>

                          {/* Features */}
                          {svc.features.length > 0 && (
                            <ul className="space-y-3 mb-6">
                              {svc.features.map((feat, fi) => (
                                <motion.li
                                  key={fi}
                                  className="flex items-center text-gray-400"
                                  initial={{ opacity: 0, x: -20 }}
                                  whileInView={{ opacity: 1, x: 0 }}
                                  viewport={{ once: true }}
                                  transition={{ duration: 0.5, delay: fi * 0.08 }}
                                >
                                  <CheckCircle className="w-5 h-5 text-red-500 mr-3 flex-shrink-0" />
                                  <span>{feat}</span>
                                </motion.li>
                              ))}
                            </ul>
                          )}

                          {/* Pricing badge */}
                          {svc.pricing && (
                            <div className="flex items-center gap-2 mb-6 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                              <DollarSign className="w-5 h-5 text-red-400 flex-shrink-0" />
                              <span className="text-red-300 font-semibold">{svc.pricing}</span>
                            </div>
                          )}

                          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Button
                              onClick={() => onNavigate('contact')}
                              className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 text-white shadow-lg shadow-red-500/50 relative overflow-hidden group px-6 py-3"
                            >
                              <span className="relative z-10 flex items-center font-semibold">
                                Get a Quote <ArrowRight className="ml-2 w-4 h-4" />
                              </span>
                              <motion.div className="absolute inset-0 bg-white/20" initial={{ x: '-100%', skewX: -15 }} whileHover={{ x: '200%' }} transition={{ duration: 0.6 }} />
                            </Button>
                          </motion.div>
                        </motion.div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────── */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-black" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at center, rgba(220,38,38,0.08), transparent 70%)",
              }}
            />
        <motion.div
          className="absolute inset-0"
          animate={{ backgroundImage: ['radial-gradient(circle at 20% 50%, rgba(239,68,68,0.4) 0%, transparent 50%)', 'radial-gradient(circle at 80% 50%, rgba(239,68,68,0.4) 0%, transparent 50%)', 'radial-gradient(circle at 20% 50%, rgba(239,68,68,0.4) 0%, transparent 50%)'] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 4, repeat: Infinity }}>
              <Sparkles className="w-20 h-20 text-white mx-auto mb-8 drop-shadow-2xl" />
            </motion.div>
            <h2 className="text-5xl md:text-7xl font-black text-white mb-6 drop-shadow-2xl">Ready to Get Started?</h2>
            <p className="text-xl md:text-2xl text-white/95 mb-12 leading-relaxed">Let's discuss how we can help elevate your brand with our premium services</p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <motion.div whileHover={{ scale: 1.05, y: -5 }} whileTap={{ scale: 0.95 }}>
                <Button size="lg" onClick={() => onNavigate('contact')} className="bg-black hover:bg-gray-900 text-white px-12 py-8 text-xl font-bold shadow-2xl border-2 border-white/20">
                  <span className="flex items-center">Get Started Now <ArrowRight className="ml-3 w-6 h-6" /></span>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05, y: -5 }} whileTap={{ scale: 0.95 }}>
                <Button size="lg" variant="outline" onClick={() => onNavigate('portfolio')} className="px-12 py-8 text-xl font-bold">
                  View Portfolio
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
