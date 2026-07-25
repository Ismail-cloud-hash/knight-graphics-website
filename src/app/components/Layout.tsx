import { motion, AnimatePresence } from 'motion/react';
import { Button } from "./ui/button";
import {
  Menu,
  X,
  Mail,
  Phone,
  Facebook,
  Instagram,
  Linkedin,
  Sparkles
} from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok
} from "react-icons/fa";
import { useState } from "react";
import { ScrollToTop } from "./ScrollToTop";
const logo = new URL("../../imports/KnightGraphicsLogo.png", import.meta.url).href;

interface LayoutProps {
  children: React.ReactNode;
  currentSection: string;
  onNavigate: (section: string) => void;
}

export function Layout({ children, currentSection, onNavigate }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Home', href: 'home' },
    { name: 'About', href: 'about' },
    { name: 'Services', href: 'services' },
    { name: 'Portfolio', href: 'portfolio' },
    { name: 'Contact', href: 'contact' },
  ];

  return (
    <div className="relative min-h-screen bg-black">
      {/* Header */}
      <motion.header
        className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-xl border-b border-white/10 shadow-2xl"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.6, 0.05, 0.01, 0.9] }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-24">
            {/* Logo with Image */}
            <motion.div
              className="flex items-center gap-4 cursor-pointer group"
              onClick={() => onNavigate('home')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <motion.div
                className="relative"
                whileHover={{ rotate: [0, -5, 5, -5, 0] }}
                transition={{ duration: 0.5 }}
              >
                <img
                  src={logo}
                  alt="Knight Graphics Logo"
                  className="h-40 w-40 md:h-40 md:w-40 object-contain drop-shadow-2xl"
                />
                <motion.div
                  className="absolute inset-0 bg-red-500/20 rounded-full blur-xl"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </motion.div>

            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              {navigation.map((item) => (
                <motion.button
                  key={item.name}
                  onClick={() => onNavigate(item.href)}
                  className={`px-4 py-2 text-sm font-semibold tracking-wide transition-all relative group ${
                    currentSection === item.href
                      ? 'text-red-500'
                      : 'text-white/90 hover:text-white'
                  }`}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="relative z-10">{item.name}</span>
                  {currentSection === item.href && (
                    <motion.div
                      className="absolute inset-0 bg-red-500/10 rounded-lg"
                      layoutId="activeNav"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-0 group-hover:opacity-100"
                    initial={{ scaleX: 0 }}
                    whileHover={{ scaleX: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                </motion.button>
              ))}
            </nav>

            {/* CTA Button */}
            <div className="hidden md:flex items-center space-x-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  onClick={() => onNavigate('contact')}
                  className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 text-white px-6 py-5 shadow-lg shadow-red-500/50 relative overflow-hidden group"
                >
                  <span className="relative z-10 flex items-center gap-2 font-semibold">
                    <Sparkles className="w-4 h-4" />
                    Get a Quote
                  </span>
                  <motion.div
                    className="absolute inset-0 bg-white/20"
                    initial={{ x: '-100%', skewX: -15 }}
                    whileHover={{ x: '200%' }}
                    transition={{ duration: 0.6 }}
                  />
                </Button>
              </motion.div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <motion.button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-white hover:text-red-500 p-2 rounded-lg hover:bg-white/5 transition-all"
                whileTap={{ scale: 0.9 }}
              >
                <AnimatePresence mode="wait">
                  {mobileMenuOpen ? (
                    <motion.div
                      key="close"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <X className="w-7 h-7" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="menu"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Menu className="w-7 h-7" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>

          {/* Premium Mobile Navigation */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                className="md:hidden absolute left-0 right-0 top-24"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, ease: [0.6, 0.05, 0.01, 0.9] }}
              >
                <motion.div
                  className="mx-4 mb-4 rounded-2xl bg-gradient-to-br from-black via-gray-950 to-black border border-white/10 backdrop-blur-2xl shadow-2xl overflow-hidden"
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.95 }}
                >
                  {/* Glassmorphism overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 via-transparent to-red-500/5" />

                  <div className="relative p-6 space-y-2">
                    {navigation.map((item, index) => (
                      <motion.button
                        key={item.name}
                        onClick={() => {
                          onNavigate(item.href);
                          setMobileMenuOpen(false);
                        }}
                        className={`block px-5 py-4 text-base w-full text-left rounded-xl transition-all relative overflow-hidden group ${
                          currentSection === item.href
                            ? 'text-red-500 bg-red-500/10 shadow-lg shadow-red-500/20'
                            : 'text-white hover:text-red-500 hover:bg-white/5'
                        }`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ x: 5, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className="relative z-10 font-semibold tracking-wide">{item.name}</span>
                        <motion.div
                          className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-red-500 opacity-0 group-hover:opacity-100"
                          animate={{
                            scale: [1, 1.5, 1],
                          }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                          }}
                        />
                        {currentSection === item.href && (
                          <motion.div
                            className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-red-500 to-red-600 rounded-r-full"
                            layoutId="mobilActiveNav"
                          />
                        )}
                      </motion.button>
                    ))}
                    <motion.div
                      className="pt-4"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      <Button
                        onClick={() => {
                          onNavigate('contact');
                          setMobileMenuOpen(false);
                        }}
                        className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 text-white py-6 text-base font-semibold shadow-lg shadow-red-500/50 relative overflow-hidden group"
                      >
                        <span className="relative z-10 flex items-center justify-center gap-2">
                          <Sparkles className="w-4 h-4" />
                          Get a Quote
                        </span>
                        <motion.div
                          className="absolute inset-0 bg-white/20"
                          initial={{ x: '-100%', skewX: -15 }}
                          whileHover={{ x: '200%' }}
                          transition={{ duration: 0.6 }}
                        />
                      </Button>
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="relative pt-24 md:pt-24">{children}</main>

      {/* Footer */}
      <footer className="relative bg-gradient-to-b from-black via-gray-950 to-black text-white border-t border-white/10 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(239,68,68,0.1),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(239,68,68,0.1),transparent_50%)]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid lg:grid-cols-[1.8fr_1fr] gap-20 items-start">
            {/* Brand */}
            <div>
              <motion.div
                className="mb-6 flex items-center gap-3"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
              >
                <img
                src={logo}
                alt="Knight Graphics"
                className="w-[250px] md:w-[320px] h-auto object-contain drop-shadow-[0_0_25px_rgba(239,68,68,0.35)]"
              />
              </motion.div>
              <p className="text-gray-400 mb-6 max-w-md leading-relaxed">
                Transforming businesses through world-class digital solutions.
                We create premium brand experiences that drive growth and inspire trust globally.
              </p>
         
         <div className="w-full flex flex-col items-center mt-10">
  <h4 className="text-white font-bold text-2xl mb-6">
    Follow Us
  </h4>

  <div className="flex items-center justify-center gap-5">
  {[
    {
      name: "Facebook",
      icon: FaFacebookF,
      href: "https://web.facebook.com/share/p/1Biick6xtQ/",
      hover: "hover:bg-[#1877F2]"
    },
    {
      name: "Instagram",
      icon: FaInstagram,
      href: "https://www.instagram.com/_knight_graphics_/",
      hover: "hover:bg-gradient-to-br hover:from-pink-500 hover:to-orange-500"
    },
    {
      name: "LinkedIn",
      icon: FaLinkedinIn,
      href: "https://www.linkedin.com/",
      hover: "hover:bg-[#0A66C2]"
    },
    {
      name: "TikTok",
      icon: FaTiktok,
      href: "https://www.tiktok.com/@_knight_graphics_",
      hover: "hover:bg-black hover:text-white"
    }
  ].map((social, index) => (
    <motion.a
      key={social.name}
      href={social.href}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{
        y: -8,
        scale: 1.12,
        rotate: 5
      }}
      whileTap={{ scale: 0.95 }}
      viewport={{ once: true }}
      className={`relative group w-14 h-14 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl flex items-center justify-center transition-all duration-300 ${social.hover}`}
    >
      <div className="absolute inset-0 rounded-2xl bg-red-500/10 opacity-0 blur-xl group-hover:opacity-100 transition-all duration-300"></div>

      <social.icon className="relative z-10 text-white text-xl transition-all duration-300 group-hover:scale-125" />

      <span className="absolute -bottom-8 text-xs text-gray-300 opacity-0 group-hover:opacity-100 transition-all duration-300">
        {social.name}
      </span>
    </motion.a>
  ))}
</div>
</div>
</div>
            {/* Contact */}
            <div>
              <h3 className="font-bold text-lg mb-6 text-white">Contact Us</h3>
              <ul className="space-y-4">
                <motion.li
                  className="flex items-start group"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  viewport={{ once: true }}
                >
                  <Mail className="w-5 h-5 mr-3 text-red-500 mt-0.5 group-hover:scale-110 transition-transform" />
                  <a
                    href="mailto:knightgraphics603@gmail.com"
                    className="text-gray-400 hover:text-red-500 transition-colors break-all"
                  >
                    knightgraphics603@gmail.com
                  </a>
                </motion.li>
                <motion.li
                  className="flex items-center group"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  viewport={{ once: true }}
                >
                  <Phone className="w-5 h-5 mr-3 text-red-500 group-hover:scale-110 transition-transform" />
                  <a
                    href="tel:+94742440640"
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    +94 74 244 0640
                  </a>
                </motion.li>
              </ul>
            </div>
          </div>

          <motion.div
            className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            viewport={{ once: true }}
          >
            <div className="text-gray-400 text-sm flex items-center gap-2">
              <span>© 2026 Knight Graphics.</span>
              <span className="hidden sm:inline">All rights reserved.</span>
            </div>
            <div className="flex items-center gap-6">
              <button className="text-gray-400 hover:text-red-500 text-sm transition-colors">
                Privacy Policy
              </button>
              <span className="text-gray-600">•</span>
              <button className="text-gray-400 hover:text-red-500 text-sm transition-colors">
                Terms of Service
              </button>
            </div>
          </motion.div>
        </div>
      </footer>
      <ScrollToTop />
    </div>
  );
}