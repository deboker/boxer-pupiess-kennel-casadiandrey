import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  CONSENT_KEY,
  REJECTION_KEY,
  GA_ID,
  clearAnalyticsCookies,
  persistConsent,
  readConsent,
  setAnalyticsConsent,
} from "../src/components/analytics/consent.js";

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document");

function memoryStorage(entries = []) {
  const values = new Map(entries);
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

afterEach(() => {
  for (const [name, descriptor] of [
    ["window", originalWindow],
    ["document", originalDocument],
  ]) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else delete globalThis[name];
  }
});

test("only explicit stored acceptance enables analytics", () => {
  for (const value of [null, "", "true", "invalid", "rejected", "accepted"]) {
    globalThis.window = {
      localStorage: memoryStorage(value === null ? [] : [[CONSENT_KEY, value]]),
      sessionStorage: memoryStorage(),
    };
    const consent = readConsent();
    assert.equal(consent, ["accepted", "rejected"].includes(value) ? value : null);
    setAnalyticsConsent(consent);
    assert.equal(window[`ga-disable-${GA_ID}`], value !== "accepted");
  }
});

test("blocked storage getter defaults to no consent and disabled analytics", () => {
  globalThis.window = {
    get localStorage() {
      throw new Error("Storage access denied");
    },
  };
  assert.equal(readConsent(), null);
  setAnalyticsConsent(readConsent());
  assert.equal(window[`ga-disable-${GA_ID}`], true);
  assert.doesNotThrow(() => persistConsent("rejected"));
});

test("throwing getItem defaults to disabled analytics", () => {
  globalThis.window = {
    localStorage: {
      getItem() {
        throw new Error("Storage read denied");
      },
    },
  };
  setAnalyticsConsent(readConsent());
  assert.equal(window[`ga-disable-${GA_ID}`], true);
});

test("valid choices are persisted under the existing key", () => {
  const writes = [];
  globalThis.window = {
    localStorage: memoryStorage(), sessionStorage: memoryStorage(),
  };
  const setItem = window.localStorage.setItem;
  window.localStorage.setItem = (...args) => { writes.push(args); setItem(...args); };
  persistConsent("accepted");
  persistConsent("rejected");
  assert.deepEqual(writes.filter(([key]) => key === CONSENT_KEY), [
    [CONSENT_KEY, "accepted"], [CONSENT_KEY, "verifying"],
    [CONSENT_KEY, "accepted"], [CONSENT_KEY, "rejected"],
  ]);
});

test("failed writes do not interrupt an explicit session choice or withdrawal", () => {
  globalThis.window = {
    localStorage: {
      setItem() {
        throw new Error("Quota exceeded");
      },
    },
  };
  for (const choice of ["accepted", "rejected"]) {
    setAnalyticsConsent(choice);
    assert.doesNotThrow(() => persistConsent(choice));
    assert.equal(window[`ga-disable-${GA_ID}`], true, "uncertain persistence must not enable analytics");
  }
});

test("withdrawal clears only analytics cookies at both existing scopes", () => {
  const writes = [];
  globalThis.document = {
    get cookie() {
      return "_ga=visitor; _ga_TEST=session; essential=keep";
    },
    set cookie(value) {
      writes.push(value);
    },
  };
  clearAnalyticsCookies();
  assert.deepEqual(writes, [
    "_ga=; Max-Age=0; path=/",
    "_ga=; Max-Age=0; path=/; domain=casa-di-andrey.com",
    "_ga_TEST=; Max-Age=0; path=/",
    "_ga_TEST=; Max-Age=0; path=/; domain=casa-di-andrey.com",
  ]);
});

test("blocked cookie reads or writes do not interrupt withdrawal", () => {
  for (const blockRead of [true, false]) {
    globalThis.document = {
      get cookie() {
        if (blockRead) throw new Error("Cookie read denied");
        return "_ga=visitor";
      },
      set cookie(_value) {
        throw new Error("Cookie write denied");
      },
    };
    assert.doesNotThrow(clearAnalyticsCookies);
  }
});

test("readable stale acceptance is not trusted when writes fail", () => {
  globalThis.window = { localStorage: memoryStorage([[CONSENT_KEY, "accepted"]]), sessionStorage: memoryStorage() };
  window.localStorage.setItem = () => { throw new Error("Writes denied"); };
  assert.equal(readConsent(), null);
});

test("silently ignored mutations cannot validate an old acceptance", () => {
  globalThis.window = { localStorage: memoryStorage([[CONSENT_KEY, "accepted"]]), sessionStorage: memoryStorage() };
  for (const storage of [window.localStorage, window.sessionStorage]) {
    storage.setItem = () => {};
    storage.removeItem = () => {};
  }
  assert.equal(persistConsent("rejected"), "rejected");
  assert.equal(window.localStorage.getItem(CONSENT_KEY), "accepted");
  assert.equal(readConsent(), null);
});

for (const markerStore of ["localStorage", "sessionStorage"]) {
  test(`rejection in ${markerStore} overrides stale acceptance after reload and write recovery`, () => {
    const localStorage = memoryStorage([[CONSENT_KEY, "accepted"]]);
    const sessionStorage = memoryStorage();
    const write = localStorage.setItem;
    localStorage.setItem = (key, value) => {
      if (key === CONSENT_KEY || markerStore === "sessionStorage") throw new Error("Primary write denied");
      write(key, value);
    };
    localStorage.removeItem = () => { throw new Error("Removal denied"); };
    if (markerStore === "localStorage") sessionStorage.setItem = () => { throw new Error("Session write denied"); };
    globalThis.window = { localStorage, sessionStorage };
    assert.equal(persistConsent("rejected"), "rejected");
    assert.equal(localStorage.getItem(CONSENT_KEY), "accepted");
    localStorage.setItem = write;
    // New window object simulates a new document; no module/session-memory flag.
    globalThis.window = { localStorage, sessionStorage };
    assert.equal(readConsent(), "rejected");
  });
}

test("failed rejection write removes stale acceptance when deletion still works", () => {
  globalThis.window = { localStorage: memoryStorage([[CONSENT_KEY, "accepted"]]), sessionStorage: memoryStorage() };
  window.localStorage.setItem = () => { throw new Error("Quota exceeded"); };
  persistConsent("rejected");
  assert.equal(window.localStorage.getItem(CONSENT_KEY), null);
  assert.equal(readConsent(), "rejected");
});

test("silent acceptance writes and uncleared rejection markers fail closed", () => {
  globalThis.window = { localStorage: memoryStorage(), sessionStorage: memoryStorage() };
  window.localStorage.setItem = () => {};
  assert.equal(persistConsent("accepted"), null);
  assert.equal(window[`ga-disable-${GA_ID}`], true);
  window.localStorage = memoryStorage([[REJECTION_KEY, "1"]]);
  window.localStorage.removeItem = () => {};
  assert.equal(persistConsent("accepted"), null);
  assert.equal(readConsent(), "rejected");
});

test("a new verified acceptance clears both rejection markers", () => {
  globalThis.window = { localStorage: memoryStorage(), sessionStorage: memoryStorage() };
  assert.equal(persistConsent("rejected"), "rejected");
  assert.equal(persistConsent("accepted"), "accepted");
  assert.equal(readConsent(), "accepted");
  assert.equal(window.localStorage.getItem(REJECTION_KEY), null);
  assert.equal(window.sessionStorage.getItem(REJECTION_KEY), null);
});
