import { useCallback, useEffect, useRef, useState } from "react";
import { generatePageHtml } from "../lib/exportHtml";
import { resolvePreviewLink } from "../lib/preview";

export default function PreviewModal({ siteData, initialRoute, onClose }) {
  const [previewRoute, setPreviewRoute] = useState(
    Object.hasOwn(siteData.routes, initialRoute) ? initialRoute : "/",
  );
  const iframeRef = useRef(null);
  const routes = Object.keys(siteData.routes);
  const html = generatePageHtml(siteData, previewRoute);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [onClose]);

  // Bind directly once each new srcDoc contentDocument exists (don't wait for slow external font stylesheets)
  const bindIframeListeners = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc || doc.__flowbuilderBound || !doc.body) return false;
    doc.__flowbuilderBound = true;
    const handleClick = (e) => {
      const anchor = e.target.closest?.("a[href]");
      if (!anchor) return;
      const resolved = resolvePreviewLink(anchor.getAttribute("href"), siteData.routes);
      if (resolved.kind === "route") {
        e.preventDefault();
        setPreviewRoute(resolved.route);
      } else if (resolved.kind === "external") {
        e.preventDefault();
        window.open(resolved.href, "_blank", "noopener,noreferrer");
      } else if (resolved.kind === "ignore") {
        e.preventDefault();
      }
    };
    const handleIframeKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    doc.addEventListener("click", handleClick);
    doc.addEventListener("keydown", handleIframeKeyDown);
    return true;
  }, [siteData.routes, onClose]);

  useEffect(() => {
    const timer = setInterval(() => {
      bindIframeListeners();
    }, 50);
    return () => clearInterval(timer);
  }, [previewRoute, bindIframeListeners]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live preview"
      className="fixed inset-0 z-[20000] flex flex-col bg-slate-900/95"
    >
      <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-slate-700 bg-slate-900 px-4 text-slate-100">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold tracking-wide text-slate-300 uppercase">Preview</span>
          <span
            data-testid="preview-route-badge"
            className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-200"
          >
            {previewRoute}
          </span>
          <select
            aria-label="Preview route"
            value={previewRoute}
            onChange={(e) => setPreviewRoute(e.target.value)}
            className="rounded-md border border-slate-600 bg-slate-800 px-2 py-1 font-mono text-xs text-slate-100 outline-none focus:border-blue-500"
          >
            {routes.map((route) => (
              <option key={route} value={route}>{route}</option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700"
        >
          <i aria-hidden="true" className="fa-solid fa-xmark"></i>
          Exit Preview
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-auto bg-slate-800 p-4">
        <iframe
          ref={iframeRef}
          title="Live preview"
          sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          srcDoc={html}
          onLoad={bindIframeListeners}
          className="h-full w-full rounded-md bg-white shadow-2xl"
        />
      </div>
    </div>
  );
}
