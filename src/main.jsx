import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { setAnalyticsConsent } from "./components/analytics/consent.js";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import "./index.css";

const root = document.getElementById("root");
const state = document.getElementById("prerender-state");
const initialDay = state ? JSON.parse(state.textContent).day : undefined;

// No analytics may run before hydration restores an explicit choice.
setAnalyticsConsent(null);
const application = (
  <StrictMode>
    <ErrorBoundary>
      <App initialDay={initialDay} />
    </ErrorBoundary>
  </StrictMode>
);
if (root.dataset.prerendered === "true") ReactDOM.hydrateRoot(root, application);
else ReactDOM.createRoot(root).render(application);
