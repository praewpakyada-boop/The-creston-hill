import "@/App.css";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Lenis from "lenis";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CtaBar from "@/components/CtaBar";
import Concierge from "@/components/Concierge";
import AuthCallback from "@/components/AuthCallback";
import { Toaster } from "@/components/ui/sonner";
import Home from "@/pages/Home";
import Legacy from "@/pages/Legacy";
import Estate from "@/pages/Estate";
import Masterplan from "@/pages/Masterplan";
import Residences from "@/pages/Residences";
import ResidenceDetail from "@/pages/ResidenceDetail";
import Developments from "@/pages/Developments";
import Amenities from "@/pages/Amenities";
import Experience from "@/pages/Experience";
import Contact from "@/pages/Contact";
import Login from "@/pages/Login";
import PrivateAccess from "@/pages/PrivateAccess";
import { Privacy, Terms, NotFound } from "@/pages/Legal";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (location.state?.user) return children;
  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream" data-testid="auth-loading">
        <span className="overline">The Creston Hill</span>
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  const location = useLocation();
  if (location.hash?.includes("session_id=")) return <AuthCallback />;
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/legacy" element={<Legacy />} />
      <Route path="/estate" element={<Estate />} />
      <Route path="/masterplan" element={<Masterplan />} />
      <Route path="/residences" element={<Residences />} />
      <Route path="/residences/:key" element={<ResidenceDetail />} />
      <Route path="/developments" element={<Developments />} />
      <Route path="/amenities" element={<Amenities />} />
      <Route path="/experience" element={<Experience />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/private"
        element={
          <ProtectedRoute>
            <PrivateAccess />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    let raf;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen bg-cream font-body text-ink">
            <Navbar />
            <main className="pb-20 md:pb-24">
              <AppRoutes />
            </main>
            <Footer />
            <CtaBar />
            <Concierge />
            <Toaster position="top-center" richColors />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
