import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const GA_ID = "G-3EQPRH578S";

let initialized = false;
let lastPage = null;

export default function Analytics({ consent }) {
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (!import.meta.env.PROD) return;

    window[`ga-disable-${GA_ID}`] = consent !== "accepted";

    if (consent !== "accepted") {
      lastPage = null;
      return;
    }

    if (!initialized) {
      window.dataLayer = window.dataLayer || [];

      window.gtag = function () {
        window.dataLayer.push(arguments);
      };

      window.gtag("js", new Date());

      window.gtag("config", GA_ID, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });

      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
      document.head.appendChild(script);

      initialized = true;
    }

    const page = pathname + search;

    if (lastPage === page) return;

    lastPage = page;

    window.gtag("event", "page_view", {
      send_to: GA_ID,
      page_path: pathname,
      page_location: window.location.origin + page,
    });
  }, [pathname, search, consent]);

  return null;
}
