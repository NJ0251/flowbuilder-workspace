import { useCallback, useEffect, useRef, useState } from "react";
import { useBlocker, useNavigate, useParams } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import LayersPanel from "./components/LayersPanel";
import RouteList from "./components/RouteList";
import EditorToolbar from "./components/EditorToolbar";
import Canvas from "./components/Canvas";
import { HorizontalRuler, RULER_SIZE, VerticalRuler } from "./components/CanvasRulers";
import PropertyInspector from "./components/PropertyInspector";
import LiveCodePanel from "./components/LiveCodePanel";
import PreviewModal from "./components/PreviewModal";
import { api } from "./lib/api";
import { ELEMENT_DEFAULTS, getPageStyle, PAGE_WIDTH } from "./lib/elementStyle";
import { deleteRoute as removeRoute, renameRoute as moveRoute } from "./lib/routes";
import { instantiateSection } from "./lib/sectionPresets";

const BLANK_PROJECT = { projectName: "Untitled Project", routes: { "/": [] }, pageStyles: {} };
const SESSION_EXPIRED = { replace: true, state: { sessionExpired: true } };
const MAX_HISTORY = 50;
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 2;
const ZOOM_PRESETS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];
const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

function isEditableTarget(el) {
  if (!el) return false;
  if (el.isContentEditable) return true;
  return ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
}

export default function App() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const isNew = projectId === "new";

  const [siteData, setSiteDataRaw] = useState(BLANK_PROJECT);
  const siteDataRef = useRef(BLANK_PROJECT);
  // The exact object last loaded or saved; any edit replaces siteData, making it dirty.
  const [savedData, setSavedData] = useState(BLANK_PROJECT);
  const isDirty = siteData !== savedData;

  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const pastRef = useRef([]);
  const futureRef = useRef([]);
  const inGestureRef = useRef(false);
  const gestureRecordedRef = useRef(false);

  const [zoom, setZoom] = useState(1);
  const [activeTool, setActiveTool] = useState("select");
  const [isSpacePanning, setIsSpacePanning] = useState(false);
  const [scrollPos, setScrollPos] = useState({ left: 0, top: 0 });
  const [canvasOffsetX, setCanvasOffsetX] = useState(40);
  const [selectedBox, setSelectedBox] = useState(null);

  const stageRef = useRef(null);
  const panRef = useRef(null);
  const clipboardRef = useRef(null);
  const effectiveTool = isSpacePanning ? "hand" : activeTool;

  const setClampedZoom = useCallback((nextZoom) => {
    setZoom(clamp(Math.round(nextZoom * 100) / 100, ZOOM_MIN, ZOOM_MAX));
  }, []);

  const stepZoomOut = useCallback(() => {
    setZoom((current) => {
      const lower = [...ZOOM_PRESETS].reverse().find((z) => z < current - 0.001);
      return lower ?? ZOOM_MIN;
    });
  }, []);

  const stepZoomIn = useCallback(() => {
    setZoom((current) => {
      const higher = ZOOM_PRESETS.find((z) => z > current + 0.001);
      return higher ?? ZOOM_MAX;
    });
  }, []);

  const [isLoading, setIsLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [activeRoute, setActiveRoute] = useState("/");
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const loadedIdRef = useRef(null);
  const isMountedRef = useRef(false);
  const allowNavRef = useRef(false);

  const currentElements = siteData.routes[activeRoute] || [];
  const currentPageStyle = getPageStyle(siteData, activeRoute);

  const replaceHistory = useCallback((nextPast, nextFuture) => {
    pastRef.current = nextPast;
    futureRef.current = nextFuture;
    setPast(nextPast);
    setFuture(nextFuture);
  }, []);

  const setSiteData = useCallback(
    (updater, { recordHistory = true, fromGesture = false } = {}) => {
      const prev = siteDataRef.current;
      const next = typeof updater === "function" ? updater(prev) : updater;
      if (next === prev) return;

      const contentChanged = next.routes !== prev.routes || next.pageStyles !== prev.pageStyles;
      if (recordHistory && contentChanged) {
        const shouldCoalesce = fromGesture && inGestureRef.current && gestureRecordedRef.current;
        if (!shouldCoalesce) {
          const snapshot = { routes: prev.routes, pageStyles: prev.pageStyles };
          const nextPast = [...pastRef.current, snapshot].slice(-MAX_HISTORY);
          replaceHistory(nextPast, []);
          if (fromGesture && inGestureRef.current) gestureRecordedRef.current = true;
          else if (!fromGesture) {
            inGestureRef.current = false;
            gestureRecordedRef.current = false;
          }
        }
      }

      siteDataRef.current = next;
      setSiteDataRaw(next);
    },
    [replaceHistory],
  );

  const startGesture = useCallback(() => {
    inGestureRef.current = true;
    gestureRecordedRef.current = false;
  }, []);

  const endGesture = useCallback(() => {
    inGestureRef.current = false;
    gestureRecordedRef.current = false;
  }, []);

  const undo = useCallback(() => {
    const prevPast = pastRef.current;
    if (prevPast.length === 0) return;
    const current = siteDataRef.current;
    const snapshot = prevPast[prevPast.length - 1];
    const nextPast = prevPast.slice(0, -1);
    const nextFuture = [{ routes: current.routes, pageStyles: current.pageStyles }, ...futureRef.current].slice(
      0,
      MAX_HISTORY,
    );
    const next = { ...current, routes: snapshot.routes, pageStyles: snapshot.pageStyles };
    siteDataRef.current = next;
    setSiteDataRaw(next);
    replaceHistory(nextPast, nextFuture);
    if (!Object.hasOwn(snapshot.routes, activeRoute)) {
      setActiveRoute("/");
      setSelectedElementId(null);
    } else if (selectedElementId && !snapshot.routes[activeRoute].some((el) => el.id === selectedElementId)) {
      setSelectedElementId(null);
    }
  }, [activeRoute, selectedElementId, replaceHistory]);

  const redo = useCallback(() => {
    const prevFuture = futureRef.current;
    if (prevFuture.length === 0) return;
    const current = siteDataRef.current;
    const snapshot = prevFuture[0];
    const nextFuture = prevFuture.slice(1);
    const nextPast = [...pastRef.current, { routes: current.routes, pageStyles: current.pageStyles }].slice(
      -MAX_HISTORY,
    );
    const next = { ...current, routes: snapshot.routes, pageStyles: snapshot.pageStyles };
    siteDataRef.current = next;
    setSiteDataRaw(next);
    replaceHistory(nextPast, nextFuture);
    if (!Object.hasOwn(snapshot.routes, activeRoute)) {
      setActiveRoute("/");
      setSelectedElementId(null);
    } else if (selectedElementId && !snapshot.routes[activeRoute].some((el) => el.id === selectedElementId)) {
      setSelectedElementId(null);
    }
  }, [activeRoute, selectedElementId, replaceHistory]);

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
        siteDataRef.current = loaded;
        setSiteDataRaw(loaded);
        setSavedData(loaded);
        replaceHistory([], []);
        setIsLoading(false);
      })
      .catch((err) => {
        if (ignore) return;
        if (err.status === 401) {
          allowNavRef.current = true;
          return navigate("/login", SESSION_EXPIRED);
        }
        setLoadError(err.message);
        setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [projectId, isNew, navigate, replaceHistory]);

  // Reset navigation bypass once the route param settles (e.g. after creating a new project)
  useEffect(() => {
    allowNavRef.current = false;
  }, [projectId]);

  // Guard browser Back and in-app navigation when there are unsaved changes
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    if (allowNavRef.current || !isDirty) return false;
    return currentLocation.pathname !== nextLocation.pathname;
  });

  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (window.confirm("Leave without saving? Your unsaved changes will be lost.")) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker]);

  // Warn before a refresh or tab close discards edits
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  // Keep ruler origin synced with canvas centering and stage scroll
  const syncRulers = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const zoomBox = stage.querySelector('[data-testid="canvas-zoom-box"]');
    setScrollPos({ left: stage.scrollLeft, top: stage.scrollTop });
    if (zoomBox) {
      const stageRect = stage.getBoundingClientRect();
      const boxRect = zoomBox.getBoundingClientRect();
      setCanvasOffsetX(Math.round(boxRect.left - stageRect.left + stage.scrollLeft));
    }
  }, []);

  useEffect(() => {
    syncRulers();
    window.addEventListener("resize", syncRulers);
    return () => window.removeEventListener("resize", syncRulers);
  }, [zoom, isLoading, loadError, syncRulers]);

  // Hand tool / spacebar panning
  const handleStageMouseDown = (e) => {
    if (effectiveTool !== "hand") return;
    const stage = stageRef.current;
    if (!stage) return;
    e.preventDefault();
    panRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: stage.scrollLeft,
      scrollTop: stage.scrollTop,
    };
  };

  useEffect(() => {
    const handleMove = (e) => {
      if (!panRef.current || !stageRef.current) return;
      stageRef.current.scrollLeft = panRef.current.scrollLeft - (e.clientX - panRef.current.startX);
      stageRef.current.scrollTop = panRef.current.scrollTop - (e.clientY - panRef.current.startY);
    };
    const handleUp = () => {
      panRef.current = null;
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, []);

  // Spacebar temporary Hand tool
  useEffect(() => {
    if (isPreviewOpen) return;
    const onDown = (e) => {
      if (e.code === "Space" && !e.repeat && !isEditableTarget(document.activeElement)) {
        e.preventDefault();
        setIsSpacePanning(true);
      }
    };
    const onUp = (e) => {
      if (e.code === "Space") setIsSpacePanning(false);
    };
    const onBlur = () => setIsSpacePanning(false);
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [isPreviewOpen]);

  // Keyboard shortcuts: tools, zoom, undo/redo, copy/paste, duplicate, delete, arrow nudge, escape
  useEffect(() => {
    if (isPreviewOpen) return;
    const handleKeyDown = (e) => {
      if (isEditableTarget(document.activeElement)) return;
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (mod && (key === "=" || key === "+")) {
        e.preventDefault();
        stepZoomIn();
        return;
      }
      if (mod && (key === "-" || key === "_")) {
        e.preventDefault();
        stepZoomOut();
        return;
      }
      if (mod && key === "0") {
        e.preventDefault();
        setZoom(1);
        return;
      }

      if (!mod && key === "v") {
        setActiveTool("select");
        return;
      }
      if (!mod && key === "h") {
        setActiveTool("hand");
        return;
      }

      if (mod && key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }
      if ((mod && key === "z" && e.shiftKey) || (e.ctrlKey && key === "y")) {
        e.preventDefault();
        redo();
        return;
      }

      if (mod && key === "v" && clipboardRef.current) {
        e.preventDefault();
        const source = clipboardRef.current;
        const maxX = PAGE_WIDTH - 20;
        const maxY = Math.max(getPageStyle(siteDataRef.current, activeRoute).height - 20, 0);
        const pasted = {
          ...source,
          id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          x: clamp(source.x + 20, 0, maxX),
          y: clamp(source.y + 20, 0, maxY),
        };
        delete pasted.locked;
        // Advance clipboard origin slightly so repeated pastes cascade cleanly
        clipboardRef.current = { ...source, x: pasted.x, y: pasted.y };
        setSiteData((prev) => ({
          ...prev,
          routes: { ...prev.routes, [activeRoute]: [...(prev.routes[activeRoute] || []), pasted] },
        }));
        setSelectedElementId(pasted.id);
        return;
      }

      if (e.key === "Escape") {
        setSelectedElementId(null);
        return;
      }

      if (!selectedElementId) return;
      const routeElements = siteDataRef.current.routes[activeRoute] || [];
      const selected = routeElements.find((el) => el.id === selectedElementId);
      if (!selected) return;

      if (mod && key === "c") {
        e.preventDefault();
        clipboardRef.current = { ...selected };
        return;
      }

      if (mod && key === "d") {
        e.preventDefault();
        const maxX = PAGE_WIDTH - 20;
        const maxY = Math.max(getPageStyle(siteDataRef.current, activeRoute).height - 20, 0);
        const copy = {
          ...selected,
          id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          x: clamp(selected.x + 20, 0, maxX),
          y: clamp(selected.y + 20, 0, maxY),
        };
        delete copy.locked;
        setSiteData((prev) => ({
          ...prev,
          routes: { ...prev.routes, [activeRoute]: [...(prev.routes[activeRoute] || []), copy] },
        }));
        setSelectedElementId(copy.id);
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        if (selected.locked) return;
        setSiteData((prev) => ({
          ...prev,
          routes: {
            ...prev.routes,
            [activeRoute]: prev.routes[activeRoute].filter((el) => el.id !== selectedElementId),
          },
        }));
        setSelectedElementId(null);
        return;
      }

      const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (arrows[e.key]) {
        e.preventDefault();
        if (selected.locked) return;
        const step = e.shiftKey ? 10 : 1;
        const [dx, dy] = arrows[e.key];
        const maxX = PAGE_WIDTH - 20;
        const maxY = Math.max(getPageStyle(siteDataRef.current, activeRoute).height - 20, 0);
        const nextX = clamp(selected.x + dx * step, 0, maxX);
        const nextY = clamp(selected.y + dy * step, 0, maxY);
        if (nextX === selected.x && nextY === selected.y) return;
        setSiteData((prev) => ({
          ...prev,
          routes: {
            ...prev.routes,
            [activeRoute]: prev.routes[activeRoute].map((el) =>
              el.id === selectedElementId ? { ...el, x: nextX, y: nextY } : el,
            ),
          },
        }));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPreviewOpen, selectedElementId, activeRoute, undo, redo, setSiteData, stepZoomIn, stepZoomOut]);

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
        allowNavRef.current = true;
        navigate(`/editor/${project._id}`, { replace: true });
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      if (err.status === 401) {
        allowNavRef.current = true;
        return navigate("/login", SESSION_EXPIRED);
      }
      setSaveError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const goToDashboard = () => {
    if (isDirty && !window.confirm("Leave without saving? Your unsaved changes will be lost.")) return;
    allowNavRef.current = true;
    navigate("/dashboard");
  };

  const addElement = (type) => {
    const newElement = {
      id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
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

  const addSection = (presetId) => {
    const existing = siteDataRef.current.routes[activeRoute] || [];
    const currentStyle = getPageStyle(siteDataRef.current, activeRoute);
    const { elements, nextHeight } = instantiateSection(presetId, existing, currentStyle.height);
    if (elements.length === 0) return;
    setSiteData((prev) => {
      const next = {
        ...prev,
        routes: {
          ...prev.routes,
          [activeRoute]: [...(prev.routes[activeRoute] || []), ...elements],
        },
      };
      if (nextHeight > currentStyle.height) {
        next.pageStyles = {
          ...(prev.pageStyles || {}),
          [activeRoute]: { ...currentStyle, height: nextHeight },
        };
      }
      return next;
    });
    setSelectedElementId(elements[0].id);
  };

  const reorderLayer = (sourceId, targetId) => {
    setSiteData((prev) => {
      const list = [...(prev.routes[activeRoute] || [])];
      const from = list.findIndex((el) => el.id === sourceId);
      const to = list.findIndex((el) => el.id === targetId);
      if (from === -1 || to === -1 || from === to) return prev;
      const [moved] = list.splice(from, 1);
      list.splice(to, 0, moved);
      return { ...prev, routes: { ...prev.routes, [activeRoute]: list } };
    });
  };

  const renameLayer = (id, name) => {
    setSiteData((prev) => ({
      ...prev,
      routes: {
        ...prev.routes,
        [activeRoute]: prev.routes[activeRoute].map((el) => {
          if (el.id !== id) return el;
          if (!name) {
            const next = { ...el };
            delete next.name;
            return next;
          }
          return { ...el, name };
        }),
      },
    }));
  };

  const toggleElementFlag = (id, flag) => {
    setSiteData((prev) => ({
      ...prev,
      routes: {
        ...prev.routes,
        [activeRoute]: prev.routes[activeRoute].map((el) => {
          if (el.id !== id) return el;
          if (el[flag]) {
            const next = { ...el };
            delete next[flag];
            return next;
          }
          return { ...el, [flag]: true };
        }),
      },
    }));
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
        onRename={(projectName) => setSiteData((prev) => ({ ...prev, projectName }), { recordHistory: false })}
        onBack={goToDashboard}
        onSave={saveProject}
        canSave={!isSaving && (isDirty || isNew)}
        status={status}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onUndo={undo}
        onRedo={redo}
        activeTool={effectiveTool}
        onSelectTool={setActiveTool}
        zoom={zoom}
        canZoomOut={zoom > ZOOM_MIN}
        canZoomIn={zoom < ZOOM_MAX}
        onZoomOut={stepZoomOut}
        onZoomIn={stepZoomIn}
        onZoomSet={setClampedZoom}
        onZoomReset={() => setZoom(1)}
        onPreview={() => setIsPreviewOpen(true)}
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
        <aside className="flex w-60 shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-white">
          <RouteList
            routes={siteData.routes}
            activeRoute={activeRoute}
            onSelect={selectRoute}
            onAdd={addRoute}
            onRename={renameRoute}
            onDelete={deleteRoute}
          />
          <Sidebar
            addElement={addElement}
            addSection={addSection}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
          />
          <LayersPanel
            elements={currentElements}
            selectedElementId={selectedElementId}
            onSelect={setSelectedElementId}
            onReorder={reorderLayer}
            onRename={renameLayer}
            onToggleLock={(id) => toggleElementFlag(id, "locked")}
            onToggleHidden={(id) => toggleElementFlag(id, "hidden")}
          />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-slate-100">
          <div className="flex shrink-0">
            <div
              style={{ width: RULER_SIZE, height: RULER_SIZE }}
              className="shrink-0 border-r border-b border-slate-200 bg-slate-50"
            />
            <HorizontalRuler
              zoom={zoom}
              scrollLeft={scrollPos.left}
              selectedBox={selectedBox}
              canvasOffsetX={canvasOffsetX}
            />
          </div>
          <div className="flex min-h-0 flex-1">
            <VerticalRuler
              pageHeight={currentPageStyle.height}
              zoom={zoom}
              scrollTop={scrollPos.top}
              selectedBox={selectedBox}
            />
            {/* w-max lets the stage grow with the canvas, so centering never cuts off the left edge */}
            <div
              ref={stageRef}
              data-testid="stage"
              onScroll={syncRulers}
              onMouseDown={handleStageMouseDown}
              className={`min-w-0 flex-1 overflow-auto bg-slate-100 ${
                effectiveTool === "hand" ? "cursor-grab active:cursor-grabbing" : ""
              }`}
            >
              <div className="stage-grid w-max min-w-full p-10">
                <Canvas
                  elements={currentElements}
                  setSiteData={setSiteData}
                  activeRoute={activeRoute}
                  pageStyle={currentPageStyle}
                  zoom={zoom}
                  tool={effectiveTool}
                  hideSelection={isPreviewOpen}
                  selectedElementId={selectedElementId}
                  setSelectedElementId={setSelectedElementId}
                  onGestureStart={startGesture}
                  onGestureEnd={endGesture}
                  onSelectedBoxChange={setSelectedBox}
                />
              </div>
            </div>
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

      {isPreviewOpen && (
        <PreviewModal
          siteData={siteData}
          initialRoute={activeRoute}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </div>
  );
}
