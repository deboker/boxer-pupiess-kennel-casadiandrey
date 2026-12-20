import { Component, useEffect, useRef } from "react";
import "./ErrorBoundary.css";

function RecoveryScreen() {
  const headingRef = useRef(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <main className="app-recovery" aria-labelledby="recovery-title">
      <section className="app-recovery__panel">
        <p className="eyebrow">Casa di Andrey</p>
        <h1 id="recovery-title" ref={headingRef} tabIndex={-1}>
          Something went wrong.
        </h1>
        <p role="alert">
          We couldn&apos;t display this page. Please reload to try again, or return
          to the home page.
        </p>
        <div className="button-row">
          <button
            className="button button--primary"
            type="button"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
          <a className="button button--secondary" href="/">
            Return home
          </a>
        </div>
      </section>
    </main>
  );
}

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? <RecoveryScreen /> : this.props.children;
  }
}
