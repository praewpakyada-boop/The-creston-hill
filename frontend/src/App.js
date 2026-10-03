import "@/App.css";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Lenis from "lenis";
import { LanguageProvider } from "@/context/LanguageContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CtaBar from "@/components/CtaBar";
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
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
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen bg-cream font-body text-ink">
          <Navbar />
          <main className="pb-20 md:pb-24">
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
            </Routes>
          </main>
          <Footer />
          <CtaBar />
          <Toaster position="top-center" richColors />
        </div>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
