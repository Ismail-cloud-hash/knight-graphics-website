import { useNavigate } from 'react-router';
import { ProtectedAdminRoute } from './ProtectedAdminRoute';
import { AdminDashboard } from './AdminDashboard';
import { signOut } from '../lib/auth';

export function AdminDashboardPage() {
  const navigate = useNavigate();

  function handleBack() {
    navigate('/');
  }

  async function handleLogout() {
    await signOut().catch(() => {});
    navigate('/admin', { replace: true });
  }

  return (
    <ProtectedAdminRoute>
      <AdminDashboard onBack={handleBack} onLogout={handleLogout} />
    </ProtectedAdminRoute>
  );
}
