import { useContext, useSyncExternalStore } from "react";
import { CalendarContext } from "./calendar-context.js";
import { localCalendarDay } from "../data/age.js";

function subscribe(onChange) {
  // Refresh at calendar changes, after a suspended/background tab, and during
  // long visits. Only a changed date triggers a React update.
  const timer = setInterval(onChange, 60000);
  window.addEventListener("focus", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(timer);
    window.removeEventListener("focus", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

export default function useCalendarDay() {
  const initialDay = useContext(CalendarContext);
  return useSyncExternalStore(subscribe, localCalendarDay, () => initialDay ?? localCalendarDay());
}
