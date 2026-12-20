import { lazy, memo, startTransition, Suspense, useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import CalendarProvider from "./components/CalendarProvider.jsx";
import { publicRoutes } from "./seo/routes.js";
import Layout from "./components/layout/Layout";
import ScrollToTop from "./components/ScrollToTop";

import Analytics from "./components/analytics/Analytics";
import CookieConsent from "./components/analytics/CookieConsent";
import { readConsent } from "./components/analytics/consent";

const Home = lazy(() => import("./pages/Home"));
const OurBoxers = lazy(() => import("./pages/OurBoxers"));
const Litters = lazy(() => import("./pages/Litters"));
const Puppies = lazy(() => import("./pages/Puppies"));
const Gallery = lazy(() => import("./pages/Gallery"));
const About = lazy(() => import("./pages/About"));
const BoxerArt = lazy(() => import("./pages/BoxerArt"));
const ArtworkDetail = lazy(() => import("./pages/ArtworkDetail"));
const Contact = lazy(() => import("./pages/Contact"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const NotFound = lazy(() => import("./pages/NotFound"));

const pages = { Home, OurBoxers, Litters, Puppies, Gallery, About, BoxerArt, Contact, PrivacyPolicy };

function LegacyHashHandler() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.pathname !== "/" || !location.hash) return;

    if (location.hash === "#available") {
      navigate("/puppies", { replace: true });
      return;
    }

    if (location.hash === "#available-8weeks") {
      navigate("/puppies#available-8weeks", { replace: true });
      return;
    }

    if (location.hash === "#contact") {
      navigate("/contact", { replace: true });
      return;
    }
  }, [location, navigate]);

  return null;
}

// Consent changes must not reschedule a still-dehydrated lazy route boundary.
const AppRoutes = memo(function AppRoutes() {
  return (
    <>
      <LegacyHashHandler />
      <Suspense fallback={<div className="route-loading">Loading...</div>}>
        <ScrollToTop />
        <Routes>
          <Route element={<Layout />}>
            {publicRoutes.filter((route) => route.page !== "ArtworkDetail").map((route) => {
              const Page = pages[route.page];
              return <Route caseSensitive key={route.path} path={route.path} element={<Page />} />;
            })}
            <Route caseSensitive path="boxer-art/:slug" element={<ArtworkDetail />} />
            <Route caseSensitive path="home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
});

export default function App({ Router = BrowserRouter, location, initialDay }) {
  // Match the storage-independent build render, then restore the browser's
  // guarded choice in a transition so pending lazy boundaries can hydrate first.
  const [consent, setConsent] = useState(null);
  useEffect(() => {
    startTransition(() => setConsent(readConsent()));
  }, []);

  return (
    <CalendarProvider initialDay={initialDay}>
    <Router location={location}>
      <Analytics consent={consent} />

      <AppRoutes />

      <CookieConsent consent={consent} setConsent={(value) => startTransition(() => setConsent(value))} />
    </Router>
    </CalendarProvider>
  );
}
