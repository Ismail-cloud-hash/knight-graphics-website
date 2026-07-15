import { useState } from 'react';
import { motion } from 'motion/react';
import { Button }   from './ui/button';
import { Card, CardContent } from './ui/card';
import { Input }    from './ui/input';
import { Textarea } from './ui/textarea';
import { PhoneInput } from './PhoneInput';
import { Mail, Phone, MessageCircle, Send, CheckCircle, AlertCircle } from 'lucide-react';
import { contactDB } from '../lib/db';

interface ContactUsProps {
  onNavigate: (section: string) => void;
}

const SERVICES = [
  'Website Development',
  'Social Media Management',
  'Branding & Logo Design',
  'Printing Solutions',
  'Packaging Design',
  'Promotional Videos',
  'Billing & POS Systems',
];

const CONTACT_INFO = [
  { icon: <Mail className="w-6 h-6" />,          title: 'Email Us',  detail: 'knightgraphics603@gmail.com', href: 'mailto:knightgraphics603@gmail.com' },
  { icon: <Phone className="w-6 h-6" />,         title: 'Call Us',   detail: '+94 74 244 0640',             href: 'tel:+94742440640'                   },
  { icon: <MessageCircle className="w-6 h-6" />, title: 'WhatsApp',  detail: '+94 74 244 0640',             href: 'https://wa.me/94742440640'           },
];

export function ContactUs({ onNavigate }: ContactUsProps) {
  const [form, setForm] = useState({
    name:     '',
    email:    '',
    phone:    '',
    dialCode: '+94',
    service:  '',
    message:  '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted,  setSubmitted]  = useState(false);
  const [error,      setError]      = useState('');

  function set(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await contactDB.submit({
        name:      form.name,
        email:     form.email,
        phone:     form.phone   || undefined,
        dial_code: form.dialCode || undefined,
        service:   form.service  || undefined,
        message:   form.message,
      });
      setSubmitted(true);
      setForm({ name: '', email: '', phone: '', dialCode: '+94', service: '', message: '' });
    } catch (err: any) {
      console.error('Contact form submission error:', err);
      setError('Failed to send message. Please try again or contact us directly.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative bg-black min-h-screen">

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="relative py-40 overflow-hidden">
        <div className="absolute inset-0">
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-red-500/20 via-black to-black"
            animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
            transition={{ duration: 15, repeat: Infinity, repeatType: 'reverse' }}
            style={{ backgroundSize: '400% 400%' }}
          />
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-red-500/30 rounded-full"
              initial={{ x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000), y: Math.random() * 400 }}
              animate={{ y: [null, Math.random() * 400], opacity: [0.2, 0.6, 0.2] }}
              transition={{ duration: Math.random() * 8 + 8, repeat: Infinity, ease: 'linear' }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            {/* Premium Badge */}
<div className="flex justify-center mb-8">
  <motion.div
    whileHover={{ scale: 1.03 }}
    className="flex items-center gap-3"
  >
    <MessageCircle className="w-4 h-4 text-red-500 animate-pulse" />

    <span className="uppercase tracking-[0.35em] text-sm font-semibold text-white">
      CONTACT KNIGHT GRAPHICS
    </span>

    <div className="w-10 h-px bg-gradient-to-r from-red-500 to-transparent"></div>
  </motion.div>
</div>

{/* Heading */}
<h1 className="font-black tracking-[-0.04em] leading-[0.95] text-5xl md:text-7xl lg:text-8xl mb-8">
  <span className="text-white">Let's Build</span>
  <br />
  <span className="text-red-500">Something Amazing</span>
</h1>

{/* Description */}
<p className="max-w-3xl mx-auto text-lg md:text-xl text-gray-400 leading-9">
  Have a project in mind? Whether you need a stunning website,
  powerful branding, social media marketing, or premium graphic
  design, our team is ready to bring your vision to life.
</p>

          </motion.div>
        </div>
      </section>

      {/* ── Contact section ─────────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-b from-black to-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* ── Form ── */}
            <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
              <Card className="bg-gradient-to-br from-gray-900/50 via-black to-black border-gray-800 hover:border-red-500/50 transition-all duration-500 backdrop-blur-sm relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent pointer-events-none" />
                <CardContent className="p-8 relative z-10">
                  <h2 className="text-3xl md:text-4xl font-black text-white mb-2">Send us a Message</h2>
                  <p className="text-gray-400 mb-8">Fill out the form and we'll get back to you within 24 hours.</p>

                  {/* ── Success state ── */}
                  {submitted ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center py-16 text-center"
                    >
                      <motion.div
                        initial={{ scale: 0 }} animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                      >
                        <CheckCircle className="w-20 h-20 text-green-500 mb-6 mx-auto" />
                      </motion.div>
                      <h3 className="text-2xl font-bold text-white mb-3">Message Sent!</h3>
                      <p className="text-gray-400 mb-8">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                      <Button
                        onClick={() => setSubmitted(false)}
                        className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 text-white px-8 py-3"
                      >
                        Send Another Message
                      </Button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">

                      {/* Error banner */}
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                          className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-lg p-4"
                        >
                          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                          <p className="text-red-400 text-sm">{error}</p>
                        </motion.div>
                      )}

                      {/* Name */}
                      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
                        <label className="block text-white mb-2 font-semibold">Your Name *</label>
                        <Input
                          type="text" value={form.name} onChange={e => set('name', e.target.value)}
                          placeholder="John Doe"
                          className="bg-black/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-red-500 transition-all duration-300"
                          required
                        />
                      </motion.div>

                      {/* Email */}
                      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 }}>
                        <label className="block text-white mb-2 font-semibold">Email Address *</label>
                        <Input
                          type="email" value={form.email} onChange={e => set('email', e.target.value)}
                          placeholder="john@example.com"
                          className="bg-black/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-red-500 transition-all duration-300"
                          required
                        />
                      </motion.div>

                      {/* Phone with country code */}
                      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
                        <label className="block text-white mb-2 font-semibold">Phone Number</label>
                        <PhoneInput
                          value={form.phone}
                          onChange={(phone, dialCode) => setForm(prev => ({ ...prev, phone, dialCode }))}
                        />
                      </motion.div>

                      {/* Service */}
                      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.25 }}>
                        <label className="block text-white mb-2 font-semibold">Service Interested In *</label>
                        <select
                          value={form.service} onChange={e => set('service', e.target.value)}
                          className="w-full bg-black/50 border border-gray-700 text-white rounded-md px-4 py-3 focus:border-red-500 focus:outline-none transition-all duration-300 hover:border-red-500/50 cursor-pointer"
                          required
                        >
                          <option value="" className="bg-black">Select a service</option>
                          {SERVICES.map(s => (
                            <option key={s} value={s} className="bg-black py-2">{s}</option>
                          ))}
                        </select>
                      </motion.div>

                      {/* Message */}
                      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }}>
                        <label className="block text-white mb-2 font-semibold">Your Message *</label>
                        <Textarea
                          value={form.message} onChange={e => set('message', e.target.value)}
                          placeholder="Tell us about your project…"
                          rows={5}
                          className="bg-black/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-red-500 transition-all duration-300 resize-none"
                          required
                        />
                      </motion.div>

                      {/* Submit */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.35 }}
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      >
                        <Button
                          type="submit" disabled={submitting}
                          className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 text-white py-6 text-lg font-semibold shadow-lg shadow-red-500/50 relative overflow-hidden group disabled:opacity-70"
                        >
                          <span className="relative z-10 flex items-center justify-center">
                            {submitting ? (
                              <>
                                <motion.div
                                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full mr-2"
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                />
                                Sending…
                              </>
                            ) : (
                              <>Send Message <Send className="ml-2 w-5 h-5" /></>
                            )}
                          </span>
                          <motion.div
                            className="absolute inset-0 bg-white/20"
                            initial={{ x: '-100%', skewX: -15 }} whileHover={{ x: '200%' }} transition={{ duration: 0.6 }}
                          />
                        </Button>
                      </motion.div>
                    </form>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* ── Info panel ── */}
            <motion.div initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="space-y-8">
              <div>
                <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Contact Information</h2>
                <p className="text-gray-300 mb-8 leading-relaxed">
                  Have a question or want to discuss your project? We're here to help. Reach out through any of the channels below.
                </p>
              </div>

              {/* Contact cards */}
              <div className="space-y-4">
                {CONTACT_INFO.map((info, i) => (
                  <motion.a
                    key={i}
                    href={info.href}
                    target={info.href.startsWith('http') ? '_blank' : undefined}
                    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    whileHover={{ scale: 1.02, x: 10 }}
                    className="block"
                  >
                    <Card className="bg-gradient-to-br from-gray-900/50 via-black to-black border-gray-800 hover:border-red-500/50 transition-all duration-500 backdrop-blur-sm relative overflow-hidden group">
                      <motion.div className="absolute inset-0 bg-gradient-to-br from-red-500/0 group-hover:from-red-500/10 to-transparent transition-all duration-500 pointer-events-none" />
                      <CardContent className="p-6 relative z-10">
                        <div className="flex items-center gap-4">
                          <motion.div
                            className="w-14 h-14 bg-red-500/20 rounded-xl flex items-center justify-center text-red-500 flex-shrink-0 group-hover:bg-red-500 group-hover:text-white transition-all duration-300"
                            whileHover={{ scale: 1.1, rotate: 5 }}
                          >
                            {info.icon}
                          </motion.div>
                          <div>
                            <h3 className="text-white font-bold mb-0.5 text-lg group-hover:text-red-500 transition-colors">{info.title}</h3>
                            <p className="text-gray-400 break-all">{info.detail}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.a>
                ))}
              </div>

              {/* Quick actions */}
              <div className="pt-4">
                <h3 className="text-2xl font-black text-white mb-6">Quick Actions</h3>
                <div className="space-y-4">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      onClick={() => window.open('mailto:knightgraphics603@gmail.com', '_blank')}
                      className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white py-6 text-lg shadow-lg shadow-red-500/50 relative overflow-hidden group"
                    >
                      <span className="relative z-10 flex items-center justify-center">
                        <Mail className="mr-2 w-5 h-5" />Email Us Now
                      </span>
                      <motion.div className="absolute inset-0 bg-white/20" initial={{ x: '-100%', skewX: -15 }} whileHover={{ x: '200%' }} transition={{ duration: 0.6 }} />
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      onClick={() => window.open('https://wa.me/94742440640', '_blank')}
                      className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white py-6 text-lg shadow-lg shadow-green-500/50 relative overflow-hidden group"
                    >
                      <span className="relative z-10 flex items-center justify-center">
                        <MessageCircle className="mr-2 w-5 h-5" />Chat on WhatsApp
                      </span>
                      <motion.div className="absolute inset-0 bg-white/20" initial={{ x: '-100%', skewX: -15 }} whileHover={{ x: '200%' }} transition={{ duration: 0.6 }} />
                    </Button>
                  </motion.div>
                </div>
              </div>

              {/* Business hours */}
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.4 }}>
                <Card className="bg-gradient-to-br from-gray-900/50 via-black to-black border-gray-800 backdrop-blur-sm relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent pointer-events-none" />
                  <CardContent className="p-6 relative z-10">
                    <h3 className="text-xl font-bold text-white mb-4">Business Hours</h3>
                    <div className="space-y-3 text-gray-400">
                      {[
                        { day: 'Monday – Friday', hours: '9:00 AM – 6:00 PM', closed: false },
                        { day: 'Saturday',         hours: '10:00 AM – 4:00 PM', closed: false },
                        { day: 'Sunday',           hours: 'Closed',            closed: true  },
                      ].map(({ day, hours, closed }) => (
                        <div key={day} className="flex justify-between items-center py-2 border-b border-gray-800 last:border-0">
                          <span>{day}</span>
                          <span className={closed ? 'text-red-500 font-semibold' : 'text-white font-semibold'}>{hours}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Why choose us ───────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-b from-gray-950 to-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">Why <span className="text-red-500">Choose Us</span>?</h2>
            <p className="text-xl text-gray-400">Excellence in every project we deliver</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: '24/7 Support',   description: 'Round-the-clock assistance for all your needs',          icon: '⚡' },
              { title: 'Fast Delivery',  description: 'Quick turnaround times without compromising quality',     icon: '🚀' },
              { title: 'Expert Team',    description: 'Seasoned professionals with years of experience',         icon: '👥' },
            ].map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} whileHover={{ y: -10 }}>
                <Card className="bg-gradient-to-br from-gray-900/50 via-black to-black border-gray-800 hover:border-red-500/50 transition-all duration-500 h-full backdrop-blur-sm relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <CardContent className="p-8 text-center relative z-10">
                    <div className="text-6xl mb-4">{f.icon}</div>
                    <h3 className="text-2xl font-bold text-white mb-3">{f.title}</h3>
                    <p className="text-gray-400">{f.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
