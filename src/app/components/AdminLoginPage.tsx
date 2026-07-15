import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Shield } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { AdminLogin } from './AdminLogin';

function AuthLoading() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-center">
        <motion.div
          className="w-16 h-16 bg-gradient-to-br from-red-700 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4"
          animate={{ opacity: [1, 0.5, 1], scale: [1, 0.95, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Shield className="w-8 h-8 text-white" />
        </motion.div>
        <p className="text-gray-600 text-sm">Checking session...</p>
      </div>
    </div>
  );
}

export function AdminLoginPage() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && session) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [session, loading, navigate]);

  if (loading) return <AuthLoading />;
  if (session) return null;

  return (
    <AdminLogin
      onSuccess={() => navigate('/admin/dashboard', { replace: true })}
    />
  );
}
