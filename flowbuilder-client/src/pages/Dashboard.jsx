import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Brand from "../components/Brand";
import { api } from "../lib/api";

const PRIMARY = "rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800";

export default function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState(null); // null until loaded
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let ignore = false;
    api("/api/project")
      .then((data) => {
        if (!ignore) setProjects(data.projects);
      })
      .catch((err) => {
        if (ignore) return;
        if (err.status === 401) {
          navigate("/login", { replace: true, state: { sessionExpired: true } });
        } else {
          setError(err.message);
        }
      });
    return () => {
      ignore = true;
    };
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const handleDelete = async (e, project) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${project.projectName}"? This cannot be undone.`)) return;

    setDeletingId(project._id);
    setDeleteError("");
    try {
      await api(`/api/project/${project._id}`, { method: "DELETE" });
      setProjects((prev) => prev.filter((p) => p._id !== project._id));
    } catch (err) {
      if (err.status === 401) {
        navigate("/login", { replace: true, state: { sessionExpired: true } });
      } else {
        setDeleteError(err.message);
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <Brand to="/dashboard" />
          <button onClick={handleLogout} className="cursor-pointer text-sm font-medium text-slate-600 hover:text-slate-900">
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          {projects?.length > 0 && <Link to="/editor/new" className={PRIMARY}>New Project</Link>}
        </div>

        {error && (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            Couldn't load your projects. {error}
          </p>
        )}

        {deleteError && (
          <div role="alert" className="mb-4 flex items-center justify-between rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <span><strong className="font-semibold">Couldn't delete project.</strong> {deleteError}</span>
            <button
              type="button"
              onClick={() => setDeleteError("")}
              aria-label="Dismiss error"
              className="cursor-pointer px-2 text-red-700 hover:text-red-900"
            >
              <i aria-hidden="true" className="fa-solid fa-xmark"></i>
            </button>
          </div>
        )}

        {!projects && !error && <p role="status" className="text-sm text-slate-500">Loading projects…</p>}

        {projects?.length === 0 && (
          <div className="stage-grid rounded-lg border border-slate-200 px-6 py-20 text-center">
            <h2 className="text-lg font-semibold tracking-tight">No projects yet</h2>
            <p className="mt-1 mb-6 text-sm text-slate-600">Start with a blank page and add what you need.</p>
            <Link to="/editor/new" className={PRIMARY}>New Project</Link>
          </div>
        )}

        {projects?.length > 0 && (
          <ul className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
            {projects.map((project) => {
              const pageCount = Object.keys(project.routes).length;
              const isDeleting = deletingId === project._id;
              return (
                <li key={project._id} className="flex items-center justify-between gap-4 hover:bg-slate-50">
                  <Link to={`/editor/${project._id}`} className="flex min-w-0 flex-1 items-center justify-between gap-6 px-5 py-4">
                    <span className="min-w-0">
                      <span className="block truncate text-base font-medium">{project.projectName}</span>
                      <span className="text-sm text-slate-500">{pageCount} {pageCount === 1 ? "page" : "pages"}</span>
                    </span>
                    <span className="shrink-0 text-sm text-slate-500">
                      Updated {new Date(project.updatedAt).toLocaleDateString()}
                    </span>
                  </Link>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={(e) => handleDelete(e, project)}
                    aria-label={`Delete ${project.projectName}`}
                    className="mr-4 shrink-0 cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isDeleting ? "Deleting…" : "Delete"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
