import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Brand from "../components/Brand";
import PreviewModal from "../components/PreviewModal";
import { api } from "../lib/api";
import { instantiateTemplate, TEMPLATE_CATEGORIES, TEMPLATES } from "../templates";

const PRIMARY = "rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800";

const TEMPLATE_ACCENT = {
  "blank-canvas": "bg-slate-100 text-slate-600",
  "shopflow-ecommerce": "bg-slate-900 text-amber-300",
  "pulse-music-app": "bg-zinc-950 text-emerald-400",
  "launchpad-saas": "bg-blue-600 text-white",
  "folio-portfolio": "bg-stone-900 text-teal-300",
  "pulseops-dashboard": "bg-slate-800 text-sky-300",
  "chronicle-blog": "bg-stone-800 text-red-300",
  "bistro-restaurant": "bg-amber-950 text-amber-300",
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState(null); // null until loaded
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [creatingTemplateId, setCreatingTemplateId] = useState(null);
  const [templateError, setTemplateError] = useState("");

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

  const handleUseTemplate = async (template) => {
    const payload = instantiateTemplate(template.id);
    if (!payload) return;
    setCreatingTemplateId(template.id);
    setTemplateError("");
    try {
      const { project } = await api("/api/project/create", { method: "POST", body: payload });
      navigate(`/editor/${project._id}`);
    } catch (err) {
      if (err.status === 401) {
        navigate("/login", { replace: true, state: { sessionExpired: true } });
      } else {
        setTemplateError(err.message);
      }
    } finally {
      setCreatingTemplateId(null);
    }
  };

  const visibleTemplates =
    selectedCategory === "All"
      ? TEMPLATES
      : TEMPLATES.filter((template) => template.category === selectedCategory);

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

        <section aria-labelledby="templates-heading" className="mt-12">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="templates-heading" className="text-xl font-semibold tracking-tight">Start from a Template</h2>
              <p className="mt-1 text-sm text-slate-600">Preview multi-page starter sites and launch directly into the editor.</p>
            </div>
            <div role="group" aria-label="Filter templates by category" className="flex flex-wrap gap-1.5">
              {TEMPLATE_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium ${
                      active
                        ? "border-blue-700 bg-blue-700 text-white"
                        : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {templateError && (
            <div role="alert" className="mb-4 flex items-center justify-between rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <span><strong className="font-semibold">Couldn't create from template.</strong> {templateError}</span>
              <button
                type="button"
                onClick={() => setTemplateError("")}
                aria-label="Dismiss template error"
                className="cursor-pointer px-2 text-red-700 hover:text-red-900"
              >
                <i aria-hidden="true" className="fa-solid fa-xmark"></i>
              </button>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleTemplates.map((template) => {
              const pageCount = Object.keys(template.routes).length;
              const isCreating = creatingTemplateId === template.id;
              const accent = TEMPLATE_ACCENT[template.id] || "bg-slate-800 text-white";
              return (
                <article
                  key={template.id}
                  data-template-id={template.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs"
                >
                  <div className={`flex h-24 items-end justify-between p-3 ${accent}`}>
                    <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase backdrop-blur-xs">
                      {template.category}
                    </span>
                    <span className="font-mono text-[11px] opacity-85">
                      {pageCount} {pageCount === 1 ? "page" : "pages"}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-sm font-semibold text-slate-900">{template.name}</h3>
                    <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-600">{template.description}</p>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewTemplate(template)}
                        aria-label={`Preview ${template.name}`}
                        className="flex-1 cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(creatingTemplateId)}
                        onClick={() => handleUseTemplate(template)}
                        aria-label={`Use ${template.name}`}
                        className="flex-1 cursor-pointer rounded-md bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isCreating ? "Creating…" : "Use Template"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {previewTemplate && (
        <PreviewModal
          siteData={{
            projectName: previewTemplate.name,
            routes: previewTemplate.routes,
            pageStyles: previewTemplate.pageStyles || {},
          }}
          initialRoute="/"
          onClose={() => setPreviewTemplate(null)}
        />
      )}
    </div>
  );
}
