import React, { Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import PageSkeleton from './components/skeleton/PageSkeleton';
import { site } from './content/site';

const ApplyPage = React.lazy(() => import('./pages/ApplyPage'));
const ArtistPage = React.lazy(() => import('./pages/ArtistPage'));

// The login screens and dashboard share one bundle, separate from the public pages.
const lazyDashboard = (name) => React.lazy(() => import('./dashboard').then((module) => ({ default: module[name] })));
const DashboardLayout = lazyDashboard('DashboardLayout');
const DashboardPage = lazyDashboard('DashboardPage');
const ForgotPasswordPage = lazyDashboard('ForgotPasswordPage');
const InvitePage = lazyDashboard('InvitePage');
const LoginPage = lazyDashboard('LoginPage');
const OwnerRoute = lazyDashboard('OwnerRoute');
const ProtectedRoute = lazyDashboard('ProtectedRoute');
const SetPasswordPage = lazyDashboard('SetPasswordPage');

function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

function ScrollToHash() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const element = document.getElementById(location.hash.replace('#', ''));
    if (element) {
      window.requestAnimationFrame(() => {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [location.hash, location.pathname]);

  return null;
}

export default function App() {
  const contactPhone = typeof site.contact?.phone === 'string' && !site.contact.phone.trim().startsWith('[TODO')
    ? site.contact.phone.trim()
    : '';

  return (
    <>
      {contactPhone && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Village Unhu',
            telephone: contactPhone,
          }}
        />
      )}
      <ScrollToHash />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/apply"
          element={(
            <Suspense fallback={<PageSkeleton variant="apply" />}>
              <ApplyPage />
            </Suspense>
          )}
        />
        <Route
          path="/artists/:slug"
          element={(
            <Suspense fallback={<PageSkeleton variant="artist" />}>
              <ArtistPage />
            </Suspense>
          )}
        />
        <Route element={<Suspense fallback={null}><DashboardLayout /></Suspense>}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/dashboard/set-password" element={<SetPasswordPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard/*" element={<DashboardPage />} />
            <Route element={<OwnerRoute />}>
              <Route path="/dashboard/invite" element={<InvitePage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
