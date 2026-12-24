import { useState } from "react";
import { getRouteError, normalizeRoute } from "../lib/routes";

export default function RouteList({ routes, activeRoute, onSelect, onAdd }) {
  const [draft, setDraft] = useState(null); // null while the form is closed
  const [error, setError] = useState("");

  const close = () => {
    setDraft(null);
    setError("");
  };

  const submit = (e) => {
    e.preventDefault();
    const path = normalizeRoute(draft);
    const routeError = getRouteError(path, routes);
    if (routeError) return setError(routeError);
    onAdd(path);
    close();
  };

  return (
    <section className="border-b border-slate-200 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold text-slate-900">Pages</h2>
        <button
          onClick={() => (draft === null ? setDraft("/") : close())}
          title="Add page"
          aria-label="Add page"
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <i aria-hidden="true" className={`fa-solid ${draft === null ? "fa-plus" : "fa-xmark"} text-xs`}></i>
        </button>
      </div>

      <ul className="space-y-0.5">
        {Object.keys(routes).map((route) => (
          <li key={route}>
            <button
              onClick={() => onSelect(route)}
              aria-current={activeRoute === route ? "page" : undefined}
              className={`w-full cursor-pointer truncate rounded-md px-2 py-1.5 text-left font-mono text-xs ${
                activeRoute === route ? "bg-blue-50 font-medium text-blue-800" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {route}
            </button>
          </li>
        ))}
      </ul>

      {draft !== null && (
        <form onSubmit={submit} className="mt-2">
          <input
            autoFocus
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => e.key === "Escape" && close()}
            aria-label="New page path"
            aria-invalid={Boolean(error)}
            placeholder="/about"
            className="w-full rounded-md border border-slate-300 px-2 py-1.5 font-mono text-xs outline-none focus:border-blue-600 aria-invalid:border-red-500"
          />
          <p role={error ? "alert" : undefined} className={`mt-1 text-xs ${error ? "text-red-700" : "text-slate-500"}`}>
            {error || "Press Enter to add"}
          </p>
        </form>
      )}
    </section>
  );
}
