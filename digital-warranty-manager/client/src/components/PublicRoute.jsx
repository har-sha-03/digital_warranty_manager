import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

// Login and register pages: signed-in users are sent straight to the dashboard.
export default function PublicRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loader fullPage />;
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
