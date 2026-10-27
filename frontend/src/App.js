import "@/App.css";
import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Lenis from "lenis";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { HeaderToneProvider } from "@/components/HeaderTone";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Concierge from "@/components/Concierge";
import AuthCallback from "@/components/AuthCallback";
import ErrorBoundary from "@/components/ErrorBoundary";
import PageLoader from "@/components/PageLoader";
import { Toaster } from "@/components/ui/sonner";
import { setLenis } from "@/lib/scroll";

const Home = lazy(() => import("@/pages/Home"));
const Estate = lazy(() => import("@/pages/Estate"));
const Masterplan = lazy(() => import("@/pages/Masterplan"));
const Residences = lazy(() => import("@/pages/Residences"));
const ResidenceDetail = lazy(() => import("@/pages/ResidenceDetail"));
const Legacy = lazy(() => import("@/pages/Legacy"));
const Developments = lazy(() => import("@/pages/Developments"));
const Amenities = lazy(() => import("@/pages/Amenities"));
const Experience = lazy(() => import("@/pages/Experience"));
const Contact = lazy(() => import("@/pages/Contact"));
const Login = lazy(() => import("@/pages/Login"));
const PrivateAccess = lazy(() => import("@/pages/PrivateAccess"));
const HomeContemporary = lazy(() => import("@/pages/design/HomeContemporary"));
const Privacy = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.Terms })));
const NotFound = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.NotFound })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const { to } = useLanguage();
  const location = useLocation();
  if (location.state?.user) return children;
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to={to("/login")} replace />;
  return children;
}

// One language's site. English is mounted at "/", Thai at "/th".
function LocaleSite({ lang }) {
  const location = useLocation();
  if (location.hash?.includes("session_id=")) return <AuthCallback />;

  return (
    <LanguageProvider lang={lang}>
      <HeaderToneProvider>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-walnut focus:px-4 focus:py-3 focus:text-porcelain">
          {lang === "th" ? "ข้ามไปยังเนื้อหา" : "Skip to content"}
        </a>
        <Header />
        <main id="main">
          <ErrorBoundary resetKey={location.pathname}>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route index element={<Home />} />
                <Route path="estate" element={<Estate />} />
                <Route path="masterplan" element={<Masterplan />} />
                <Route path="residences" element={<Residences />} />
                <Route path="residences/:key" element={<ResidenceDetail />} />
                <Route path="legacy" element={<Legacy />} />
                <Route path="developments" element={<Developments />} />
                <Route path="amenities" element={<Amenities />} />
                <Route path="experience" element={<Experience />} />
                <Route path="contact" element={<Contact />} />
                <Route path="privacy" element={<Privacy />} />
                <Route path="terms" element={<Terms />} />
                <Route path="login" element={<Login />} />
                <Route
                  path="private"
                  element={
                    <ProtectedRoute>
                      <PrivateAccess />
                    </ProtectedRoute>
                  }
                />
                <Route path="design/a" element={<Home preview />} />
                <Route path="design/b" element={<HomeContemporary />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
        <Concierge />
      </HeaderToneProvider>
    </LanguageProvider>
  );
}

function App() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    setLenis(lenis);
    let raf;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen bg-porcelain font-body text-walnut">
          <Routes>
            <Route path="/th/*" element={<LocaleSite lang="th" />} />
            <Route path="/*" element={<LocaleSite lang="en" />} />
          </Routes>
          <Toaster position="top-center" />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
