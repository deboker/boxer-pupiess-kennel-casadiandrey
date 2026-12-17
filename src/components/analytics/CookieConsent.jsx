import { useState } from "react";
import "./CookieConsent.css";
import { Link } from "react-router-dom";
import { FaCookieBite } from "react-icons/fa";

const GA_ID = "G-3EQPRH578S";

export default function CookieConsent({ consent, setConsent }) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  function saveConsent(value) {
    window[`ga-disable-${GA_ID}`] = value !== "accepted";

    localStorage.setItem("cda-cookie-consent", value);
    setConsent(value);
    setSettingsOpen(false);

    if (value === "rejected") {
      document.cookie.split(";").forEach((cookie) => {
        const name = cookie.split("=")[0].trim();

        if (name === "_ga" || name.startsWith("_ga_")) {
          document.cookie = `${name}=; Max-Age=0; path=/`;
          document.cookie = `${name}=; Max-Age=0; path=/; domain=casa-di-andrey.com`;
        }
      });

      if (consent === "accepted") {
        window.location.reload();
      }
    }
  }

  return (
    <>
      {(!consent || settingsOpen) && (
        <section className="cda-cookie-banner" aria-label="Cookie preferences">
          <span className="cda-cookie-brand">Casa di Andrey</span>

          <h3>Your privacy matters</h3>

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
