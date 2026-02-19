import { useAuthStore } from '../store/authStore';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

export function useAuth() {
  const { user, isAuthenticated, login, register, logout, checkAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    const publicRoutes = ['/login', '/register'];
    if (!isAuthenticated && !publicRoutes.includes(location.pathname)) {
      navigate('/login');
    }
  }, [isAuthenticated, location.pathname, navigate]);

  return { user, isAuthenticated, login, register, logout };
}
