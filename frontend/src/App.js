import "@/App.css";
import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, useParams, Navigate } from "react-router-dom";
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
import { MOVED } from "@/data/nav";

const Home = lazy(() => import("@/pages/Home"));
const Estate = lazy(() => import("@/pages/Estate"));
const CollectionPending = lazy(() => import("@/pages/CollectionPending"));
const Masterplan = lazy(() => import("@/pages/Masterplan"));
const Collections = lazy(() => import("@/pages/Collections"));
const CollectionDetail = lazy(() => import("@/pages/CollectionDetail"));
const LandPlots = lazy(() => import("@/pages/LandPlots"));
const Legacy = lazy(() => import("@/pages/Legacy"));
const Developments = lazy(() => import("@/pages/Developments"));
const Lifestyles = lazy(() => import("@/pages/Lifestyles"));
const Experiences = lazy(() => import("@/pages/Experiences"));
const Location = lazy(() => import("@/pages/Location"));
const Enquiry = lazy(() => import("@/pages/Enquiry"));
const Login = lazy(() => import("@/pages/Login"));
const PrivateAccess = lazy(() => import("@/pages/PrivateAccess"));
const HomeContemporary = lazy(() => import("@/pages/design/HomeContemporary"));
const IvoryComparison = lazy(() => import("@/pages/design/IvoryComparison"));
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

// Sends an earlier address to its new destination, keeping any query (e.g. ?interest=visit).
function Moved({ path }) {
  const { to } = useLanguage();
  const { key } = useParams();
  const { search, hash } = useLocation();
  return <Navigate to={to(path + (key ? `/${key}` : "")) + search + hash} replace />;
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
                <Route path="legacy" element={<Legacy />} />
                <Route path="masterplan" element={<Masterplan />} />
                <Route path="collections" element={<Collections />} />
                <Route path="collections/land" element={<LandPlots />} />
                {["creston-i", "creston-ii", "creston-iii", "creston-iv"].map((name) => (
                  <Route key={name} path={`collections/${name}`} element={<CollectionPending reference={name} />} />
                ))}
                <Route path="collections/:key" element={<CollectionDetail />} />
                <Route path="experiences" element={<Experiences />} />
                <Route path="lifestyles" element={<Lifestyles />} />
                <Route path="location" element={<Location />} />
                <Route path="enquiry" element={<Enquiry />} />
                <Route path="enquire" element={<Enquiry />} />
                <Route path="developments" element={<Developments />} />
                <Route path="partnered-developments" element={<Developments />} />
                {Object.entries(MOVED).map(([from, path]) => (
                  <Route key={from} path={from} element={<Moved path={path} />} />
                ))}
                <Route path="residences/:key" element={<Moved path="/collections" />} />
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
                <Route path="design/ivory" element={<IvoryComparison />} />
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
