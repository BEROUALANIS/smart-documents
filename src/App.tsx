import { useRoute } from '@/lib/router';
import { useAuth } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { SearchProvider } from '@/context/SearchContext';
import { AppShell } from '@/components/layout/AppShell';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { SignupPage } from '@/pages/auth/SignupPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DocumentsPage } from '@/pages/DocumentsPage';
import { DocumentFormPage } from '@/pages/DocumentFormPage';
import { DocumentDetailPage } from '@/pages/DocumentDetailPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { AssistantPage } from '@/pages/AssistantPage';
import { Loading } from '@/components/ui/States';
import { navigate } from '@/lib/router';
import { useEffect } from 'react';

const PUBLIC_ROUTES = ['/', '/login', '/signup', '/reset'];

function isPublic(path: string) {
  return PUBLIC_ROUTES.includes(path);
}

function Router() {
  const path = useRoute();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user && !isPublic(path)) {
      navigate('/login');
    } else if (user && (path === '/' || path === '/login' || path === '/signup')) {
      navigate('/dashboard');
    }
  }, [user, loading, path]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <Loading />
      </div>
    );
  }

  // Public routes
  if (path === '/' && !user) return <LandingPage />;
  if (path === '/login') return <LoginPage />;
  if (path === '/signup') return <SignupPage />;
  if (path === '/reset') return <ResetPasswordPage />;

  // Protected routes
  if (!user) return <LoginPage />;

  let page: React.ReactNode;
  if (path === '/dashboard') page = <DashboardPage />;
  else if (path === '/documents') page = <DocumentsPage />;
  else if (path === '/documents/new') page = <DocumentFormPage />;
  else if (path.startsWith('/documents/') && path.endsWith('/edit')) {
    page = <DocumentFormPage id={path.split('/')[2]} />;
  } else if (path.startsWith('/documents/')) {
    page = <DocumentDetailPage id={path.split('/')[2]} />;
  } else if (path === '/assistant') page = <AssistantPage />;
  else if (path === '/profile') page = <ProfilePage />;
  else if (path === '/settings') page = <SettingsPage />;
  else page = <DashboardPage />;

  return <AppShell current={path}>{page}</AppShell>;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <SearchProvider>
            <Router />
          </SearchProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
