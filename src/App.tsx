import { lazy, Suspense, useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SeoHead } from './components/SeoHead';
import { HomePage } from './pages/HomePage';
import { captureSessionAttribution } from './lib/attribution';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((mod) => ({ default: mod.AboutPage }))
);
const ServicesOverviewPage = lazy(() =>
  import('./pages/ServicesOverviewPage').then((mod) => ({
    default: mod.ServicesOverviewPage,
  }))
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServiceDetailPage').then((mod) => ({
    default: mod.ServiceDetailPage,
  }))
);
const SrrvRetirementVisaPage = lazy(() =>
  import('./pages/SrrvRetirementVisaPage').then((mod) => ({
    default: mod.SrrvRetirementVisaPage,
  }))
);
const VisaFinderPage = lazy(() =>
  import('./pages/VisaFinderPage').then((mod) => ({
    default: mod.VisaFinderPage,
  }))
);
const FaqPage = lazy(() =>
  import('./pages/FaqPage').then((mod) => ({ default: mod.FaqPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((mod) => ({ default: mod.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/LegalPages').then((mod) => ({
    default: mod.PrivacyPolicyPage,
  }))
);
const TermsPage = lazy(() =>
  import('./pages/LegalPages').then((mod) => ({ default: mod.TermsPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((mod) => ({ default: mod.NotFoundPage }))
);
const AdminRouter = lazy(() =>
  import('./admin/AdminRouter').then((mod) => ({ default: mod.AdminRouter }))
);

function ScrollManager() {
  const { pathname, hash, search } = useLocation();

  useEffect(() => {
    if (!pathname.startsWith('/admin')) {
      captureSessionAttribution();
    }
    if (hash) {
      const targetId = hash.replace('#', '');
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 80);
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash, search]);

  return null;
}

function PublicAnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={location.pathname}
        id="main-content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="min-h-screen"
      >
        <Suspense
          fallback={
            <div className="min-h-[60vh] bg-[#F6F5F0]" aria-hidden="true" />
          }
        >
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/services" element={<ServicesOverviewPage />} />
            <Route
              path="/services/srrv-retirement-visa"
              element={<SrrvRetirementVisaPage />}
            />
            <Route
              path="/services/13a-marriage-visa"
              element={<ServiceDetailPage slug="13a-marriage-visa" />}
            />
            <Route
              path="/services/9g-working-visa"
              element={<ServiceDetailPage slug="9g-working-visa" />}
            />
            <Route
              path="/services/9a-tourist-visa-extension"
              element={<ServiceDetailPage slug="9a-tourist-visa-extension" />}
            />
            <Route
              path="/services/motion-for-reconsideration"
              element={<ServiceDetailPage slug="motion-for-reconsideration" />}
            />
            <Route
              path="/services/visa-downgrade"
              element={<ServiceDetailPage slug="visa-downgrade" />}
            />
            <Route
              path="/services/ecc"
              element={<ServiceDetailPage slug="ecc" />}
            />
            <Route path="/visa-finder" element={<VisaFinderPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/faqs" element={<Navigate to="/faq" replace />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.main>
    </AnimatePresence>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  if (isAdminRoute) {
    return (
      <>
        <SeoHead />
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#091224] text-white/75 flex items-center justify-center text-sm">
              Loading Expath Management Portal...
            </div>
          }
        >
          <Routes>
            <Route path="/admin/*" element={<AdminRouter />} />
          </Routes>
        </Suspense>
      </>
    );
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-[#F5C400] focus:text-[#101C34] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      <SeoHead />
      <ScrollManager />
      <Header />
      <PublicAnimatedRoutes />
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
