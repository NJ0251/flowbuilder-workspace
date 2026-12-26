import { useState } from "react";
import { getRenameRouteError, getRouteError, normalizeRoute } from "../lib/routes";

export default function RouteList({ routes, activeRoute, onSelect, onAdd, onRename, onDelete }) {
  const [draft, setDraft] = useState(null); // null while the add form is closed
  const [error, setError] = useState("");
  const [renamingRoute, setRenamingRoute] = useState(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [renameError, setRenameError] = useState("");

  const close = () => {
    setDraft(null);
    setError("");
  };

  const closeRename = () => {
    setRenamingRoute(null);
    setRenameDraft("");
    setRenameError("");
  };

  const startRename = (route) => {
    close();
    setRenamingRoute(route);
    setRenameDraft(route);
    setRenameError("");
  };

  const submit = (e) => {
    e.preventDefault();
    const path = normalizeRoute(draft);
    const routeError = getRouteError(path, routes);
    if (routeError) return setError(routeError);
    onAdd(path);
    close();
  };

  const submitRename = (e) => {
    e.preventDefault();
    const routeError = getRenameRouteError(renameDraft, renamingRoute, routes);
    if (routeError) return setRenameError(routeError);
    const nextPath = renameDraft.trim().toLowerCase();
    if (nextPath !== renamingRoute) onRename(renamingRoute, nextPath);
    closeRename();
  };

  const handleDelete = (route) => {
    const count = routes[route]?.length || 0;
    if (count > 0 && !window.confirm(`Delete ${route} and its ${count} ${count === 1 ? "element" : "elements"}?`)) {
      return;
    }
    if (renamingRoute === route) closeRename();
    onDelete(route);
  };

  return (
    <section className="border-b border-slate-200 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold text-slate-900">Pages</h2>
        <button
          onClick={() => {
            if (draft === null) {
              closeRename();
              setDraft("/");
            } else {
              close();
            }
          }}
          title="Add page"
          aria-label="Add page"
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <i aria-hidden="true" className={`fa-solid ${draft === null ? "fa-plus" : "fa-xmark"} text-xs`}></i>
        </button>
      </div>

      <ul className="space-y-0.5">
        {Object.keys(routes).map((route) => {
          const isHome = route === "/";
          const isRenaming = renamingRoute === route;
          return (
            <li key={route}>
              {isRenaming ? (
                <form onSubmit={submitRename} className="py-1">
                  <input
                    autoFocus
                    value={renameDraft}
                    onChange={(e) => {
                      setRenameDraft(e.target.value);
                      setRenameError("");
                    }}
                    onKeyDown={(e) => e.key === "Escape" && closeRename()}
                    aria-label="Rename page path"
                    aria-invalid={Boolean(renameError)}
                    className="w-full rounded-md border border-slate-300 px-2 py-1.5 font-mono text-xs outline-none focus:border-blue-600 aria-invalid:border-red-500"
                  />
                  <p role={renameError ? "alert" : undefined} className={`mt-1 text-xs ${renameError ? "text-red-700" : "text-slate-500"}`}>
                    {renameError || "Press Enter to rename"}
                  </p>
                </form>
              ) : (
                <div
                  className={`flex items-center gap-1 rounded-md ${
                    activeRoute === route ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <button
                    onClick={() => onSelect(route)}
                    aria-current={activeRoute === route ? "page" : undefined}
                    className={`min-w-0 flex-1 cursor-pointer truncate rounded-md px-2 py-1.5 text-left font-mono text-xs ${
                      activeRoute === route ? "font-medium" : ""
                    }`}
                  >
                    {route}
                  </button>
                  {!isHome && (
                    <div className="flex shrink-0 items-center pr-1">
                      <button
                        type="button"
                        onClick={() => startRename(route)}
                        title="Rename page"
                        aria-label={`Rename ${route}`}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-slate-400 hover:bg-slate-200 hover:text-slate-800"
                      >
                        <i aria-hidden="true" className="fa-solid fa-pen text-[10px]"></i>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(route)}
                        title="Delete page"
                        aria-label={`Delete ${route}`}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-slate-400 hover:bg-red-100 hover:text-red-700"
                      >
                        <i aria-hidden="true" className="fa-solid fa-trash text-[10px]"></i>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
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
