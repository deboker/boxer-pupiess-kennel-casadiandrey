import { StrictMode } from "react";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { PassThrough } from "node:stream";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

export function render(pathname, day) {
  return new Promise((resolve, reject) => {
    const output = new PassThrough();
    const chunks = [];
    output.on("data", (chunk) => chunks.push(chunk));
    output.on("end", () => { clearTimeout(timer); resolve(Buffer.concat(chunks).toString()); });
    output.on("error", (error) => { clearTimeout(timer); reject(error); });
    const { pipe, abort } = renderToPipeableStream(
      <StrictMode><ErrorBoundary><App Router={StaticRouter} location={pathname} initialDay={day} /></ErrorBoundary></StrictMode>,
      {
        // Await every lazy route. Do not ship fallback HTML or streaming scripts.
        onAllReady() { pipe(output); },
        onError(error) { clearTimeout(timer); reject(error); },
      },
    );
    const timer = setTimeout(() => { abort(); reject(new Error(`Prerender timed out: ${pathname}`)); }, 15000);
  });
}
