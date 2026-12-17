import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Render inside the route Suspense boundary so lazy pages exist before scrolling.
export default function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map());

  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    // Native fragment links can reuse the router key; include their URL as well.
    const key = `${location.key}:${location.pathname}${location.search}${location.hash}`;
    const saved = navigationType === "POP" && positions.current.get(key);
    let resizeObserver;

    const stopRestoring = () => resizeObserver?.disconnect();
    const scrollToPosition = ({ x, y }) => {
      window.scrollTo({ left: x, top: y, behavior: "instant" });
    };

    if (saved) {
      // Images may expand a returning page after its lazy route has mounted.
      const restore = () => {
        scrollToPosition(saved);
        if (document.documentElement.scrollHeight - window.innerHeight >= saved.y) {
          stopRestoring();
        }
      };
      resizeObserver = new ResizeObserver(restore);
      resizeObserver.observe(document.body);
      restore();
    } else if (location.hash) {
      let id;
      try {
        id = decodeURIComponent(location.hash.slice(1));
      } catch {
        id = location.hash.slice(1);
      }
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "instant", block: "start" });
      } else if (id === "top") {
        scrollToPosition({ x: 0, y: 0 });
      }
    } else if (navigationType !== "POP") {
      scrollToPosition({ x: 0, y: 0 });
    }

    const remember = () => {
      positions.current.set(key, { x: window.scrollX, y: window.scrollY });
    };
    remember();
    window.addEventListener("scroll", remember, { passive: true });
    window.addEventListener("pagehide", remember);
    // Never keep pulling the viewport back after the visitor starts interacting.
    const interrupts = ["wheel", "touchstart", "pointerdown", "keydown"];
    interrupts.forEach((event) =>
      window.addEventListener(event, stopRestoring, { passive: true }),
    );

    return () => {
      stopRestoring();
      window.removeEventListener("scroll", remember);
      window.removeEventListener("pagehide", remember);
      interrupts.forEach((event) => window.removeEventListener(event, stopRestoring));
    };
  }, [location, navigationType]);

  return null;
}
