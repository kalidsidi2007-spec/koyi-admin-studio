import { Outlet, useLocation, Navigate } from 'react-router-dom';
import { GameProvider } from '@/contexts/GameContext';
import { useAuth } from '@/hooks/useAuth';
import { Loader2 } from 'lucide-react';
import PushNotificationPrompt from '@/user/components/PushNotificationPrompt';

export default function UserLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Public routes that don't require authentication
  const publicRoutes = ['/app', '/app/auth'];
  const isPublicRoute = publicRoutes.includes(location.pathname);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // If not authenticated and trying to access protected route
  if (!user && !isPublicRoute) {
    return <Navigate to="/app" replace />;
  }

  // If authenticated and on auth page, redirect to home or language selection
  if (user && location.pathname === '/app') {
    const hasLanguagePrefs = localStorage.getItem('koyi_source_lang');
    if (hasLanguagePrefs) {
      return <Navigate to="/app/home" replace />;
    } else {
      return <Navigate to="/app/select-language" replace />;
    }
  }

  return (
    <GameProvider>
      <Outlet />
      <PushNotificationPrompt />
    </GameProvider>
  );
}
