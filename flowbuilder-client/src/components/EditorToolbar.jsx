const STATUS_DOTS = {
  "All changes saved": "bg-emerald-500",
  "Unsaved changes": "bg-amber-500",
  "Not saved": "bg-red-500",
};

export default function EditorToolbar({ projectName, onRename, onBack, onSave, canSave, status }) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3">
      <div className="flex items-center gap-2">
        <button
          onClick={onBack}
          title="Back to dashboard"
          aria-label="Back to dashboard"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <i aria-hidden="true" className="fa-solid fa-arrow-left text-xs"></i>
        </button>
        <input
          type="text"
          value={projectName}
          onChange={(e) => onRename(e.target.value)}
          placeholder="Name your project"
          aria-label="Project name"
          className="w-64 rounded-md border border-transparent px-2 py-1 text-sm font-semibold tracking-tight outline-none hover:border-slate-200 focus:border-blue-600"
        />
      </div>

      <div className="flex items-center gap-4">
        <span role="status" className="flex items-center gap-2 text-xs text-slate-500">
          <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[status] || "bg-slate-400"}`}></span>
          {status}
        </span>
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
