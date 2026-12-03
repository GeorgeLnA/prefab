import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ReactLenis, useLenis } from 'lenis/react';
import Header from './components/Header';
import Footer from './components/Footer';
import { GoogleAnalytics } from './components/GoogleAnalytics';
import SkipLink from './components/SkipLink';
import { RequestModalProvider } from './contexts/RequestModalContext';
import HomePage from './pages/HomePage';
import DesignsPage from './pages/DesignsPage';
import GalleryPage from './pages/GalleryPage';
import BlogPage from './pages/BlogPage';
import ContactPage from './pages/ContactPage';
import FAQPage from './pages/FAQPage';
import AboutPage from './pages/AboutPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfServicePage from './pages/TermsOfServicePage';
import HouseDetailPage from './pages/HouseDetailPage';
import LoungePage from './pages/LoungePage';
import SmartPage from './pages/SmartPage';
import SkandyNordyPage from './pages/SkandyNordyPage';
import ModernBPage from './pages/ModernBPage';
import ModernPage from './pages/ModernPage';
import ModularPage from './pages/ModularPage';
import DesignFormPage from './pages/DesignFormPage';
import TechnologyPage from './pages/TechnologyPage';
import SkandyPage from './pages/SkandyPage';
import BungalowPage from './pages/BungalowPage';
import { AdminAuthProvider } from './contexts/AdminAuthContext';
import AdminPage from './pages/AdminPage';
import NotFoundPage from './pages/NotFoundPage';
import ThanksPage from './pages/ThanksPage';
import ReviewPage from './pages/ReviewPage';

// Every route change starts at the top. Lenis keeps its own scroll target, so it has
// to be told as well, otherwise it glides back to where the last page was.
function ScrollToTop() {
  const location = useLocation();
  const lenis = useLenis();
  React.useEffect(() => {
    // A link such as /gallery#reviews lands on that section, clear of the fixed header
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (target) {
      const frame = requestAnimationFrame(() => {
        if (lenis) lenis.scrollTo(target, { offset: -96, immediate: true, force: true });
        else window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - 96);
      });
      return () => cancelAnimationFrame(frame);
    }
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash, lenis]);
  return null;
}

// One smooth-scroll setup for the whole site. Visitors who ask for reduced motion
// get the browser's native scrolling.
const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SmoothScroll: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (prefersReducedMotion) return <>{children}</>;
  return (
    <ReactLenis root options={{ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true, syncTouch: false }}>
      {children}
    </ReactLenis>
  );
};

// A short fade each time the route changes. Opacity only: a transform here would
// break the pinned hero and anything else that is sticky or fixed.
const PageFade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-fade">
      {children}
    </div>
  );
};

function App() {
  return (
    <Router>
      <SmoothScroll>
      <RequestModalProvider>
        <GoogleAnalytics />
        <SkipLink />
        <ScrollToTop />
        <div className="font-body text-gray-800 bg-white min-h-screen">
          <Header />
          <main id="main-content" className="w-full bg-white" role="main" tabIndex={-1}>
            <PageFade>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/designs" element={<DesignsPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/thanks" element={<ThanksPage />} />
              <Route path="/review" element={<ReviewPage />} />
              <Route path="/faq" element={<FAQPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/admin" element={<AdminAuthProvider><AdminPage /></AdminAuthProvider>} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-of-service" element={<TermsOfServicePage />} />
              <Route path="/house/:slug" element={<HouseDetailPage />} />
              <Route path="/lounge" element={<LoungePage />} />
              <Route path="/smart" element={<SmartPage />} />
              <Route path="/skandy-nordy" element={<SkandyNordyPage />} />
              <Route path="/modern-b" element={<ModernBPage />} />
              <Route path="/modern" element={<ModernPage />} />
              <Route path="/modular" element={<ModularPage />} />
              <Route path="/design-form" element={<DesignFormPage />} />
              <Route path="/technology" element={<TechnologyPage />} />
              <Route path="/skandy" element={<SkandyPage />} />
              <Route path="/bungalow" element={<BungalowPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            </PageFade>
          </main>
          <Footer />
        </div>
      </RequestModalProvider>
      </SmoothScroll>
    </Router>
  );
}

export default App;