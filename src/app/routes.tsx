import { createBrowserRouter, Navigate } from 'react-router';
import { PublicSite } from './components/PublicSite';
import { AdminLoginPage } from './components/AdminLoginPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';

export const router = createBrowserRouter([
  { path: '/', Component: PublicSite },
  { path: '/admin', Component: AdminLoginPage },
  { path: '/admin/dashboard', Component: AdminDashboardPage },
  { path: '*', Component: () => <Navigate to="/" replace /> },
]);
