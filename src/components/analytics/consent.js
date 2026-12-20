export const CONSENT_KEY = "cda-cookie-consent";
export const REJECTION_KEY = "cda-cookie-rejected";
export const GA_ID = "G-3EQPRH578S";

export function readConsent() {
  let storage;
  let value;
  let rejected = false;
  let uncertain = false;
  try {
    storage = window.localStorage;
    value = storage.getItem(CONSENT_KEY);
    rejected = value === "rejected";
    rejected = storage.getItem(REJECTION_KEY) !== null || rejected;
  } catch { uncertain = true; }
  try {
    rejected = window.sessionStorage.getItem(REJECTION_KEY) !== null || rejected;
  } catch { uncertain = true; }
  if (rejected) return "rejected";
  if (uncertain || value !== "accepted") return null;
  // A readable old acceptance is insufficient when writes have stopped working.
  // Verify an actual mutation, not an idempotent rewrite: a silently ignored
  // write could otherwise appear to validate the old acceptance. Interrupted
  // verification leaves a non-acceptance value and therefore fails closed.
  try {
    storage.setItem(CONSENT_KEY, "verifying");
    if (storage.getItem(CONSENT_KEY) !== "verifying") return null;
    if (storage.getItem(REJECTION_KEY) !== null ||
        window.sessionStorage.getItem(REJECTION_KEY) !== null) return "rejected";
    storage.setItem(CONSENT_KEY, "accepted");
    return storage.getItem(CONSENT_KEY) === "accepted" ? "accepted" : null;
  } catch { return null; }
}

export function persistConsent(value) {
  // Never leave analytics enabled while a choice is being verified.
  setAnalyticsConsent(null);
  if (value === "rejected") {
    // Independent denial markers survive a failed primary write. Session storage
    // covers reloads in this tab; local storage covers future tabs/visits.
    for (const name of ["localStorage", "sessionStorage"]) {
      try { window[name].setItem(REJECTION_KEY, "1"); } catch { /* Best effort. */ }
    }
    try {
      const storage = window.localStorage;
      storage.setItem(CONSENT_KEY, "rejected");
      if (storage.getItem(CONSENT_KEY) === "rejected") return "rejected";
    } catch { /* Try to remove stale acceptance even when setItem is denied. */ }
    try { window.localStorage.removeItem(CONSENT_KEY); } catch { /* Markers remain. */ }
    return "rejected";
  }
  if (value !== "accepted") return null;
  try {
    const storage = window.localStorage;
    storage.setItem(CONSENT_KEY, "accepted");
    if (storage.getItem(CONSENT_KEY) !== "accepted") throw new Error("Unverified consent");
    // Only a new, verified explicit acceptance can clear a previous rejection.
    for (const name of ["localStorage", "sessionStorage"]) {
      window[name].removeItem(REJECTION_KEY);
      if (window[name].getItem(REJECTION_KEY) !== null) throw new Error("Rejection retained");
    }
    if (readConsent() !== "accepted") throw new Error("Uncertain consent");
    return "accepted";
  } catch {
    persistConsent("rejected");
    return null;
  }
}

export function setAnalyticsConsent(value) {
  window[`ga-disable-${GA_ID}`] = value !== "accepted";
}

export function clearAnalyticsCookies() {
  try {
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0].trim();

      if (name === "_ga" || name.startsWith("_ga_")) {
        document.cookie = `${name}=; Max-Age=0; path=/`;
        document.cookie = `${name}=; Max-Age=0; path=/; domain=casa-di-andrey.com`;
      }
    });
  } catch {
    // Cookie access may also be blocked; analytics has already been disabled.
  }
}
