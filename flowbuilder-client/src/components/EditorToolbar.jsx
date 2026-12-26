const STATUS_DOTS = {
  "All changes saved": "bg-emerald-500",
  "Unsaved changes": "bg-amber-500",
  "Not saved": "bg-red-500",
};

const ICON_BTN =
  "flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-default disabled:text-slate-300 disabled:hover:bg-transparent";

export default function EditorToolbar({
  projectName,
  onRename,
  onBack,
  onSave,
  canSave,
  status,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  zoom,
  canZoomOut,
  canZoomIn,
  onZoomOut,
  onZoomIn,
  onZoomReset,
  onPreview,
}) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3">
      <div className="flex min-w-0 items-center gap-2">
        <button
          onClick={onBack}
          title="Back to dashboard"
          aria-label="Back to dashboard"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <i aria-hidden="true" className="fa-solid fa-arrow-left text-xs"></i>
        </button>
        <input
          type="text"
          value={projectName}
          onChange={(e) => onRename(e.target.value)}
          placeholder="Name your project"
          aria-label="Project name"
          className="w-56 min-w-0 rounded-md border border-transparent px-2 py-1 text-sm font-semibold tracking-tight outline-none hover:border-slate-200 focus:border-blue-600"
        />
      </div>

      <div className="flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1 py-0.5">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          className={ICON_BTN}
        >
          <i aria-hidden="true" className="fa-solid fa-rotate-left text-xs"></i>
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Shift+Z)"
          aria-label="Redo"
          className={ICON_BTN}
        >
          <i aria-hidden="true" className="fa-solid fa-rotate-right text-xs"></i>
        </button>

        <span aria-hidden="true" className="mx-1 h-4 w-px bg-slate-200"></span>

        <button
          type="button"
          onClick={onZoomOut}
          disabled={!canZoomOut}
          title="Zoom out"
          aria-label="Zoom out"
          className={ICON_BTN}
        >
          <i aria-hidden="true" className="fa-solid fa-minus text-[10px]"></i>
        </button>
        <button
          type="button"
          onClick={onZoomReset}
          title="Reset zoom to 100%"
          aria-label="Reset zoom"
          className="min-w-12 cursor-pointer rounded-md px-1.5 py-1 text-center font-mono text-xs font-medium text-slate-700 hover:bg-slate-200"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={onZoomIn}
          disabled={!canZoomIn}
          title="Zoom in"
          aria-label="Zoom in"
          className={ICON_BTN}
        >
          <i aria-hidden="true" className="fa-solid fa-plus text-[10px]"></i>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span role="status" className="flex items-center gap-2 text-xs text-slate-500">
          <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[status] || "bg-slate-400"}`}></span>
          {status}
        </span>
        <button
          type="button"
          onClick={onPreview}
          className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <i aria-hidden="true" className="fa-solid fa-play text-[10px]"></i>
          Preview
        </button>
        <button
          onClick={onSave}
          disabled={!canSave}
          className="cursor-pointer rounded-md bg-blue-700 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-default disabled:bg-slate-100 disabled:text-slate-400"
        >
          Save
        </button>
      </div>
    </header>
  );
}
