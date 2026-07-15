import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Shield, Eye, EyeOff, AlertCircle, Mail, Lock } from 'lucide-react';
import { signIn } from '../lib/auth';

interface AdminLoginProps {
  onSuccess: () => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signIn(email, password);
      onSuccess();
    } catch (err: any) {
      setError(err.message === 'Invalid login credentials'
        ? 'Incorrect email or password.'
        : err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      {/* Background glow */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{ background: 'radial-gradient(900px at 50% 40%, rgba(239,68,68,0.07), transparent 70%)' }}
      />

      {/* Floating particles */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="fixed w-1 h-1 bg-red-500/20 rounded-full pointer-events-none"
          initial={{ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight }}
          animate={{ y: [null, Math.random() * window.innerHeight], opacity: [0.1, 0.4, 0.1] }}
          transition={{ duration: Math.random() * 12 + 10, repeat: Infinity, ease: 'linear' }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        className="w-full max-w-sm relative z-10"
      >
        {/* Logo / Header */}
        <div className="text-center mb-8">
          <motion.div
            className="w-20 h-20 bg-gradient-to-br from-red-700 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-2xl shadow-red-500/30"
            animate={{
              boxShadow: [
                '0 0 30px rgba(239,68,68,0.3)',
                '0 0 60px rgba(239,68,68,0.15)',
                '0 0 30px rgba(239,68,68,0.3)',
              ],
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Shield className="w-9 h-9 text-white" />
          </motion.div>

          <h1 className="text-3xl font-black text-white mb-1 tracking-tight">Admin Access</h1>
          <p className="text-gray-500 text-sm">Knight Graphics Content Management</p>
        </div>

        <Card className="bg-gray-900/70 border-gray-800 backdrop-blur-xl shadow-2xl shadow-black/50">
          <CardContent className="p-7">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Error */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2.5 bg-red-500/10 border border-red-500/25 rounded-lg p-3"
                >
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <p className="text-red-400 text-sm">{error}</p>
                </motion.div>
              )}

              {/* Email */}
              <div>
                <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                  <Input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="admin@knightgraphics.com"
                    className="bg-gray-950 border-gray-700 text-white placeholder:text-gray-600 focus:border-red-500 focus:ring-1 focus:ring-red-500/20 pl-10"
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                  <Input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="bg-gray-950 border-gray-700 text-white placeholder:text-gray-600 focus:border-red-500 focus:ring-1 focus:ring-red-500/20 pl-10 pr-10"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 transition-colors"
                    tabIndex={-1}
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <Button
                  type="submit"
                  disabled={loading || !email || !password}
                  className="w-full bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 text-white py-5 font-bold text-base shadow-lg shadow-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <motion.div
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      Authenticating...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <Shield className="w-4 h-4" />
                      Sign In
                    </span>
                  )}
                  <motion.div
                    className="absolute inset-0 bg-white/10"
                    initial={{ x: '-100%', skewX: -15 }}
                    whileHover={{ x: '200%' }}
                    transition={{ duration: 0.6 }}
                  />
                </Button>
              </motion.div>
            </form>

            {/* Footer note */}
            <div className="mt-6 pt-5 border-t border-gray-800/60">
              <p className="text-gray-600 text-xs text-center leading-relaxed">
                Admin accounts are created in the Supabase dashboard.
                <br />No public registration is available.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Back to site */}
        <div className="text-center mt-5">
          <a
            href="#"
            onClick={e => { e.preventDefault(); window.location.hash = ''; }}
            className="text-gray-600 hover:text-gray-400 text-xs transition-colors"
          >
            ← Back to Knight Graphics
          </a>
        </div>
      </motion.div>
    </div>
  );
}
