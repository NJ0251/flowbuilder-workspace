import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import RouteList from "./components/RouteList";
import EditorToolbar from "./components/EditorToolbar";
import Canvas from "./components/Canvas";
import PropertyInspector from "./components/PropertyInspector";
import LiveCodePanel from "./components/LiveCodePanel";
import { api } from "./lib/api";
import { ELEMENT_DEFAULTS, getPageStyle } from "./lib/elementStyle";
import { deleteRoute as removeRoute, renameRoute as moveRoute } from "./lib/routes";

const BLANK_PROJECT = { projectName: "Untitled Project", routes: { "/": [] }, pageStyles: {} };
const SESSION_EXPIRED = { replace: true, state: { sessionExpired: true } };

export default function App() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const isNew = projectId === "new";

  const [siteData, setSiteData] = useState(BLANK_PROJECT);
  // The exact object last loaded or saved; any edit replaces siteData, making it dirty.
  const [savedData, setSavedData] = useState(BLANK_PROJECT);
  const isDirty = siteData !== savedData;

  const [isLoading, setIsLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [activeRoute, setActiveRoute] = useState("/");
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const loadedIdRef = useRef(null);
  const isMountedRef = useRef(false);

  const currentElements = siteData.routes[activeRoute] || [];
  const currentPageStyle = getPageStyle(siteData, activeRoute);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Load the project named in the URL, unless this editor just created it
  useEffect(() => {
    if (isNew || loadedIdRef.current === projectId) return;
    let ignore = false;

    api(`/api/project/${projectId}`)
      .then(({ project }) => {
        if (ignore) return;
        const loaded = {
          projectName: project.projectName,
          routes: { "/": [], ...project.routes },
          pageStyles: project.pageStyles || {},
        };
        loadedIdRef.current = projectId;
        setSiteData(loaded);
        setSavedData(loaded);
        setIsLoading(false);
      })
      .catch((err) => {
        if (ignore) return;
        if (err.status === 401) return navigate("/login", SESSION_EXPIRED);
        setLoadError(err.message);
        setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [projectId, isNew, navigate]);

  // Warn before a refresh or tab close discards edits
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  // Keyboard deletion
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.key !== "Delete" && e.key !== "Backspace") || !selectedElementId) return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;

      setSiteData((prev) => ({
        ...prev,
        routes: {
          ...prev.routes,
          [activeRoute]: prev.routes[activeRoute].filter((el) => el.id !== selectedElementId),
        },
      }));
      setSelectedElementId(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedElementId, activeRoute]);

  const saveProject = async () => {
    if (!siteData.projectName.trim()) return setSaveError("Give your project a name before saving.");

    const snapshot = siteData;
    setIsSaving(true);
    setSaveError("");
    try {
      const { project } = await api("/api/project/save", {
        method: "POST",
        body: { projectId: isNew ? undefined : projectId, ...snapshot },
      });
      if (!isMountedRef.current) return;
      setSavedData(snapshot); // edits made while saving stay marked as unsaved
      if (isNew) {
        loadedIdRef.current = project._id;
        navigate(`/editor/${project._id}`, { replace: true });
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      if (err.status === 401) return navigate("/login", SESSION_EXPIRED);
      setSaveError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const goToDashboard = () => {
    if (isDirty && !window.confirm("Leave without saving? Your unsaved changes will be lost.")) return;
    navigate("/dashboard");
  };

  const addElement = (type) => {
    const newElement = {
      id: `el_${Date.now()}`,
      type,
      x: 50,
      y: 50,
      ...ELEMENT_DEFAULTS[type],
    };
    setSiteData((prev) => ({
      ...prev,
      routes: {
        ...prev.routes,
        [activeRoute]: [...(prev.routes[activeRoute] || []), newElement],
      },
    }));
    setSelectedElementId(newElement.id);
  };

  const updatePageStyle = (changes) => {
    setSiteData((prev) => {
      const existing = getPageStyle(prev, activeRoute);
      return {
        ...prev,
        pageStyles: {
          ...(prev.pageStyles || {}),
          [activeRoute]: { ...existing, ...changes },
        },
      };
    });
  };

  const selectRoute = (route) => {
    setActiveRoute(route);
    setSelectedElementId(null);
  };

  const addRoute = (route) => {
    setSiteData((prev) => ({ ...prev, routes: { ...prev.routes, [route]: [] } }));
    selectRoute(route);
  };

  const renameRoute = (oldRoute, newRoute) => {
    if (oldRoute === "/" || oldRoute === newRoute) return;
    setSiteData((prev) => {
      const nextPageStyles = { ...(prev.pageStyles || {}) };
      if (Object.hasOwn(nextPageStyles, oldRoute)) {
        nextPageStyles[newRoute] = nextPageStyles[oldRoute];
        delete nextPageStyles[oldRoute];
      }
      return {
        ...prev,
        routes: moveRoute(prev.routes, oldRoute, newRoute),
        pageStyles: nextPageStyles,
      };
    });
    if (activeRoute === oldRoute) setActiveRoute(newRoute);
  };

  const deleteRoute = (route) => {
    if (route === "/") return;
    setSiteData((prev) => {
      const nextPageStyles = { ...(prev.pageStyles || {}) };
      delete nextPageStyles[route];
      return {
        ...prev,
        routes: removeRoute(prev.routes, route),
        pageStyles: nextPageStyles,
      };
    });
    if (activeRoute === route) {
      setActiveRoute("/");
      setSelectedElementId(null);
    }
  };

  if (isLoading || loadError) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-slate-50 text-sm text-slate-600">
        {isLoading ? (
          <p role="status">Loading project…</p>
        ) : (
          <>
            <p role="alert" className="text-base font-medium text-slate-900">{loadError}</p>
            <button
              onClick={() => navigate("/dashboard")}
              className="cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
            >
              Back to dashboard
            </button>
          </>
        )}
      </div>
    );
  }

  let status = "All changes saved";
  if (isSaving) status = "Saving…";
  else if (saveError) status = "Not saved";
  else if (isDirty) status = "Unsaved changes";
  else if (isNew) status = "Not saved yet";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white text-slate-900 select-none">
      <EditorToolbar
        projectName={siteData.projectName}
        onRename={(projectName) => setSiteData((prev) => ({ ...prev, projectName }))}
        onBack={goToDashboard}
        onSave={saveProject}
        canSave={!isSaving && (isDirty || isNew)}
        status={status}
      />

      {saveError && (
        <div role="alert" className="flex shrink-0 items-center justify-between border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
          <span><strong className="font-semibold">Couldn't save.</strong> {saveError}</span>
          <button onClick={() => setSaveError("")} aria-label="Dismiss error" className="cursor-pointer px-2 text-red-700 hover:text-red-900">
            <i aria-hidden="true" className="fa-solid fa-xmark"></i>
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-56 shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-white">
          <RouteList
            routes={siteData.routes}
            activeRoute={activeRoute}
            onSelect={selectRoute}
            onAdd={addRoute}
            onRename={renameRoute}
            onDelete={deleteRoute}
          />
          <Sidebar addElement={addElement} searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </aside>

        {/* w-max lets the stage grow with the canvas, so centering never cuts off the left edge */}
        <div data-testid="stage" className="min-w-0 flex-1 overflow-auto bg-slate-100">
          <div className="stage-grid w-max min-w-full p-10">
            <Canvas
              elements={currentElements}
              setSiteData={setSiteData}
              activeRoute={activeRoute}
              pageStyle={currentPageStyle}
              selectedElementId={selectedElementId}
              setSelectedElementId={setSelectedElementId}
            />
          </div>
        </div>

        <aside className="flex w-72 shrink-0 flex-col border-l border-slate-200 bg-white">
          <PropertyInspector
            elements={currentElements}
            setSiteData={setSiteData}
            selectedElementId={selectedElementId}
            activeRoute={activeRoute}
            pageStyle={currentPageStyle}
            onUpdatePageStyle={updatePageStyle}
          />
          <LiveCodePanel siteData={siteData} activeRoute={activeRoute} />
        </aside>
      </div>
    </div>
  );
}
