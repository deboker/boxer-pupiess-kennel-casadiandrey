import { useEffect, useRef, useState } from "react";
import "./CookieConsent.css";
import { Link } from "react-router-dom";
import { FaCookieBite } from "react-icons/fa";
import { clearAnalyticsCookies, persistConsent, setAnalyticsConsent } from "./consent";

export default function CookieConsent({ consent, setConsent }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const bannerRef = useRef(null);
  const headingRef = useRef(null);
  const settingsRef = useRef(null);
  const restoreFocusRef = useRef(false);
  const bannerOpen = !consent || settingsOpen;

  useEffect(() => {
    if (settingsOpen) headingRef.current?.focus({ preventScroll: true });
    else if (!bannerOpen && restoreFocusRef.current) {
      settingsRef.current?.focus({ preventScroll: true });
      restoreFocusRef.current = false;
    }
  }, [settingsOpen, bannerOpen]);

  useEffect(() => {
    if (!bannerOpen) return undefined;
    const banner = bannerRef.current;
    const root = document.documentElement;
    let frame;
    const measure = () => {
      const bounds = banner.getBoundingClientRect();
      root.style.setProperty("--cookie-clearance", `${window.innerHeight - bounds.top + 16}px`);
    };
    const keepFocusVisible = (event) => {
      if (!(event.target instanceof HTMLElement) || banner.contains(event.target)) return;
      const target = event.target;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!target.isConnected || target !== document.activeElement) return;
        const field = target.getBoundingClientRect();
        const notice = banner.getBoundingClientRect();
        if (field.right > notice.left && field.left < notice.right &&
            field.bottom > notice.top && field.top < notice.bottom) {
          target.scrollIntoView({ block: "start", behavior: "instant" });
        }
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(banner);
    measure();
    window.addEventListener("resize", measure);
    document.addEventListener("focusin", keepFocusVisible);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      document.removeEventListener("focusin", keepFocusVisible);
      root.style.removeProperty("--cookie-clearance");
    };
  }, [bannerOpen]);

  function saveConsent(value) {
    const verified = persistConsent(value);
    const effective = verified === "accepted" ? "accepted" : "rejected";
    setAnalyticsConsent(effective);
    restoreFocusRef.current = true;
    setConsent(effective);
    setSettingsOpen(false);

    if (effective === "rejected") {
      clearAnalyticsCookies();
    }
  }

  return (
    <>
      {bannerOpen && (
        <section ref={bannerRef} className="cda-cookie-banner" aria-label="Cookie preferences">
          <span className="cda-cookie-brand">Casa di Andrey</span>

          <h3 ref={headingRef} tabIndex={-1}>Your privacy matters</h3>

          <p>
            We use optional Google Analytics cookies to understand how visitors
            use our website and improve their experience. You can accept or
            decline analytics cookies.
          </p>

          <Link to="/privacy-policy" className="cda-cookie-policy-link">
            Privacy & Cookie Policy
          </Link>

          <div className="cda-cookie-actions">
            <button type="button" onClick={() => saveConsent("rejected")}>
              Reject
            </button>

            <button type="button" onClick={() => saveConsent("accepted")}>
              Accept
            </button>
          </div>
        </section>
      )}

      {consent && !settingsOpen && (
        <button
          ref={settingsRef}
          type="button"
          className="cda-cookie-settings"
          aria-label="Cookie settings"
          title="Cookie settings"
          onClick={() => setSettingsOpen(true)}
        >
          <FaCookieBite aria-hidden="true" focusable="false" />
        </button>
      )}
    </>
  );
}
