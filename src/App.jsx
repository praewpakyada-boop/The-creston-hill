import "@/App.css";
import "@/assets/cursor/creston-cursor.css";
import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation, useParams, Navigate } from "react-router-dom";
import Lenis from "lenis";
import { AnimatePresence, LazyMotion, MotionConfig, domMax, useReducedMotion } from "framer-motion";
import { TranslationProvider, stripLocale } from "@/context/TranslationContext";
import { useTranslation } from "@/hooks/useTranslation";
import { CookieConsentProvider } from "@/context/CookieConsentContext";
import { MediaProvider } from "@/context/MediaContext";
import { FirebaseProvider } from "@/context/FirebaseContext";
import { HeaderToneProvider } from "@/components/HeaderTone";
import { useImmersiveMotion } from "@/hooks/useImmersiveMotion";
import { VisualEditFloatingBar } from "@/components/media/EditableMedia";
import { PageTransition, ScrollProgressBar } from "@/components/motion";
import { EDITORIAL_EASE, IMMERSIVE_TOKENS } from "@/lib/editorialMotion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ErrorBoundary from "@/components/ErrorBoundary";
import PageLoader from "@/components/PageLoader";
import Preloader from "@/components/Preloader";
import RouteTransitionLoader from "@/components/RouteTransitionLoader";
import CrestonCursor from "@/components/CrestonCursor";
import SiteEditorBridge from "@/components/SiteEditorBridge";
import SitePasswordGate from "@/components/SitePasswordGate";
import { Toaster } from "@/components/ui/sonner";
import { scrollToHashTarget, scrollToTopImmediate, setLenis } from "@/lib/scroll";
import { MOVED } from "@/data/nav";
import { isJournalLive } from "@/data/journal";
import Home from "@/pages/Home";

const Estate = lazy(() => import("@/pages/Estate"));
const Collections = lazy(() => import("@/pages/Collections"));
const CollectionDetail = lazy(() => import("@/pages/CollectionDetail"));
const LandPlots = lazy(() => import("@/pages/LandPlots"));
const Legacy = lazy(() => import("@/pages/Legacy"));
const Lifestyles = lazy(() => import("@/pages/Lifestyles"));
const Journal = lazy(() => import("@/pages/Journal"));
const JournalArticle = lazy(() => import("@/pages/JournalArticle"));
const Experiences = lazy(() => import("@/pages/Experiences"));
const Location = lazy(() => import("@/pages/Location"));
const Enquiry = lazy(() => import("@/pages/Enquiry"));
const CreativeStudio = lazy(() => import("@/pages/CreativeStudio"));
const AdminMedia = lazy(() => import("@/pages/AdminMedia"));
const AdminEnquiries = lazy(() => import("@/pages/AdminEnquiries"));
const SiteEditor = lazy(() => import("@/pages/SiteEditor"));
const Privacy = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.Terms })));
const NotFound = lazy(() => import("@/pages/Legal").then((m) => ({ default: m.NotFound })));

function performRouteScroll(hash) {
  if (hash) {
    if (!scrollToHashTarget(hash)) {
      requestAnimationFrame(() => {
        if (!scrollToHashTarget(hash)) scrollToTopImmediate();
      });
    }
    return;
  }
  scrollToTopImmediate();
  requestAnimationFrame(() => scrollToTopImmediate());
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const reduce = useReducedMotion();
  const basePath = stripLocale(pathname);
  const prevBasePathRef = useRef(basePath);

  useLayoutEffect(() => {
    const routeChanged = prevBasePathRef.current !== basePath;
    prevBasePathRef.current = basePath;

    // For animated route changes within LocaleSite, AnimatePresence.onExitComplete resets scroll
    // after the exiting page fades out cleanly (avoiding an abrupt jump before exit).
    const isAdminRoute =
      pathname.startsWith("/admin") || pathname.startsWith("/edit");
    if (routeChanged && !reduce && !isAdminRoute) {
      return undefined;
    }

    if (hash) {
      if (!scrollToHashTarget(hash)) {
        const raf = requestAnimationFrame(() => {
          if (!scrollToHashTarget(hash)) scrollToTopImmediate();
        });
        return () => cancelAnimationFrame(raf);
      }
      return undefined;
    }

    if (!routeChanged) return undefined;

    scrollToTopImmediate();
    const raf = requestAnimationFrame(() => scrollToTopImmediate());
    return () => cancelAnimationFrame(raf);
  }, [basePath, hash, pathname, reduce]);

  return null;
}

// Sends an earlier address to its new destination, keeping any query (e.g. ?interest=visit).
function Moved({ path }) {
  const { to } = useTranslation();
  const { key } = useParams();
  const { search, hash } = useLocation();
  return <Navigate to={to(path + (key ? `/${key}` : "")) + search + hash} replace />;
}

// One language's site. English is mounted at "/", Thai at "/th".
function LocaleSite() {
  const { lang } = useTranslation();
  const location = useLocation();
  const basePath = stripLocale(location.pathname);
  const mainRef = useRef(null);
  const hashRef = useRef(location.hash);
  hashRef.current = location.hash;

  useImmersiveMotion(mainRef, basePath);

  // CI v0.96 failsafe: ensure every section and footer becomes visible immediately under ?capture=1 and within 2500ms normally.
  useEffect(() => {
    const captureMode = new URLSearchParams(window.location.search).get("capture") === "1";
    const revealAll = () => {
      document.querySelectorAll("main section, main article, main figure, footer").forEach((el) => {
        if (el instanceof HTMLElement) {
          const computed = window.getComputedStyle(el);
          if (captureMode || parseFloat(computed.opacity) < 0.99 || computed.visibility === "hidden") {
            el.style.opacity = "1";
            el.style.visibility = "visible";
            el.style.transform = "none";
          }
        }
      });
    };

    if (captureMode) {
      document.documentElement.dataset.capture = "1";
      revealAll();
      const raf = window.requestAnimationFrame(revealAll);
      return () => window.cancelAnimationFrame(raf);
    }

    const timer = window.setTimeout(revealAll, 2000);
    return () => window.clearTimeout(timer);
  }, [basePath]);

  const handleExitComplete = useCallback(() => {
    performRouteScroll(hashRef.current);
  }, []);

  return (
    <HeaderToneProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-[max(1rem,env(safe-area-inset-top))] focus:z-[90] focus:bg-walnut focus:px-4 focus:py-3 focus:text-porcelain">
        {lang === "th" ? "ข้ามไปยังเนื้อหา" : "Skip to content"}
      </a>
      <ScrollProgressBar />
      <RouteTransitionLoader />
      <Header />
      <main id="main" ref={mainRef} className="min-h-dvh w-full overflow-x-clip">
        <ErrorBoundary resetKey={basePath}>
          <Suspense fallback={<PageLoader />}>
            <AnimatePresence mode="wait" initial={false} onExitComplete={handleExitComplete}>
              <PageTransition key={basePath} routeKey={basePath}>
                <Routes location={location}>
                  <Route index element={<Home />} />
                  <Route path="home" element={<Moved path="/" />} />
                  <Route path="immersive" element={<Moved path="/" />} />
                  <Route path="estate" element={<Estate />} />
                  <Route path="philosophy" element={<Legacy />} />
                  <Route path="legacy" element={<Moved path="/philosophy" />} />
                  <Route path="masterplan" element={<LandPlots />} />
                  <Route path="collections" element={<Collections />} />
                  <Route path="collections/land" element={<Moved path="/masterplan" />} />
                  <Route path="collections/architectural-language" element={<Moved path="/philosophy#architectural-language" />} />
                  <Route path="architectural-language" element={<Moved path="/philosophy#architectural-language" />} />
                  <Route path="collections/:key" element={<CollectionDetail />} />
                  <Route path="experiences" element={<Experiences />} />
                  <Route path="lifestyles" element={<Lifestyles />} />
                  <Route path="location" element={<Location />} />
                  {isJournalLive() && (
                    <>
                      <Route path="journal" element={<Journal />} />
                      <Route path="journal/:slug" element={<JournalArticle />} />
                    </>
                  )}
                  <Route path="enquiry" element={<Enquiry />} />
                  <Route path="enquire" element={<Enquiry />} />
                  <Route path="studio" element={<CreativeStudio />} />
                  <Route path="developments" element={<Moved path="/collections" />} />
                  <Route path="partnered-developments" element={<Moved path="/collections" />} />
                  {Object.entries(MOVED).map(([from, path]) => (
                    <Route key={from} path={from} element={<Moved path={path} />} />
                  ))}
                  <Route path="residences/:key" element={<Moved path="/collections" />} />
                  <Route path="privacy" element={<Privacy />} />
                  <Route path="terms" element={<Terms />} />
                  <Route path="design/*" element={<Moved path="/" />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </PageTransition>
            </AnimatePresence>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <VisualEditFloatingBar />
      <SiteEditorBridge />
    </HeaderToneProvider>
  );
}

function App() {
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const captureMode = new URLSearchParams(window.location.search).get("capture") === "1";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (captureMode || reduced || coarse) {
      setLenis(null);
      return undefined;
    }

    const lenis = new Lenis({
      lerp: 0.068,
      duration: 1.35,
      smoothWheel: true,
    });
    setLenis(lenis);

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  return (
    <LazyMotion features={domMax}>
      <MotionConfig
        reducedMotion="user"
        transition={{ ease: EDITORIAL_EASE, duration: IMMERSIVE_TOKENS.typeRevealDuration }}
      >
      <SitePasswordGate>
        <FirebaseProvider>
          <CookieConsentProvider>
            <MediaProvider>
              <BrowserRouter>
                <TranslationProvider>
                  <CrestonCursor />
                  <Preloader />
                  <ScrollToTop />
                  <div className="min-h-dvh w-full overflow-x-clip bg-canvas font-body text-walnut">
                    <Routes>
                      <Route
                        path="/admin/media"
                        element={
                          <ErrorBoundary resetKey="/admin/media">
                            <Suspense fallback={<PageLoader />}>
                              <AdminMedia />
                            </Suspense>
                          </ErrorBoundary>
                        }
                      />
                      <Route
                        path="/admin/enquiries"
                        element={
                          <ErrorBoundary resetKey="/admin/enquiries">
                            <Suspense fallback={<PageLoader />}>
                              <AdminEnquiries />
                            </Suspense>
                          </ErrorBoundary>
                        }
                      />
                      <Route
                        path="/edit"
                        element={
                          <ErrorBoundary resetKey="/edit">
                            <Suspense fallback={<PageLoader />}>
                              <SiteEditor />
                            </Suspense>
                          </ErrorBoundary>
                        }
                      />
                      <Route path="/admin/edit" element={<Navigate to="/edit" replace />} />
                      <Route path="/th/*" element={<LocaleSite />} />
                      <Route path="/*" element={<LocaleSite />} />
                    </Routes>
                    <Toaster position="top-center" />
                  </div>
                </TranslationProvider>
              </BrowserRouter>
            </MediaProvider>
          </CookieConsentProvider>
        </FirebaseProvider>
      </SitePasswordGate>
      </MotionConfig>
    </LazyMotion>
  );
}

export default App;
