import { useState } from "react";

const LABELS = {
  heading: "Heading",
  paragraph: "Paragraph",
  button: "Button",
  box: "Box / Card",
  image: "Image",
  input: "Input",
  divider: "Divider",
};

function layerLabel(el) {
  if (el.name && el.name.trim()) return el.name.trim();
  if (el.content && el.content.trim()) return el.content.trim();
  if (el.type === "input" && el.placeholder?.trim()) return el.placeholder.trim();
  if (el.type === "image" && el.altText?.trim()) return el.altText.trim();
  return LABELS[el.type] || el.type;
}

export default function LayersPanel({
  elements,
  selectedElementId,
  onSelect,
  onReorder,
  onRename,
  onToggleLock,
  onToggleHidden,
}) {
  const [draggingId, setDraggingId] = useState(null);
  const [dropTargetId, setDropTargetId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [nameDraft, setNameDraft] = useState("");

  // Show topmost layer (end of array) first, matching Figma/Canva convention
  const layers = [...elements].reverse();
  const btn =
    "flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[10px] hover:bg-slate-200 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent";

  const commitRename = (id) => {
    onRename?.(id, nameDraft.trim());
    setEditingId(null);
    setNameDraft("");
  };

  return (
    <section className="border-t border-slate-200 p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-semibold text-slate-900">Layers</h2>
        <span className="text-[11px] text-slate-400">{elements.length}</span>
      </div>

      {layers.length === 0 ? (
        <p className="text-xs text-slate-500">No layers on this page.</p>
      ) : (
        <ul className="space-y-0.5">
          {layers.map((el) => {
            const label = layerLabel(el);
            const isSelected = el.id === selectedElementId;
            const isDropTarget = dropTargetId === el.id && draggingId && draggingId !== el.id;
            const isEditing = editingId === el.id;

            return (
              <li
                key={el.id}
                data-layer-id={el.id}
                draggable={!isEditing}
                onDragStart={(e) => {
                  setDraggingId(el.id);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", el.id);
                }}
                onDragOver={(e) => {
                  if (!draggingId || draggingId === el.id) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  setDropTargetId(el.id);
                }}
                onDragLeave={() => setDropTargetId((curr) => (curr === el.id ? null : curr))}
                onDrop={(e) => {
                  e.preventDefault();
                  const sourceId = draggingId || e.dataTransfer.getData("text/plain");
                  if (sourceId && sourceId !== el.id) onReorder(sourceId, el.id);
                  setDraggingId(null);
                  setDropTargetId(null);
                }}
                onDragEnd={() => {
                  setDraggingId(null);
                  setDropTargetId(null);
                }}
                className={`flex items-center gap-0.5 rounded-md px-1 py-0.5 ${
                  isSelected ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-100"
                } ${draggingId === el.id ? "opacity-50" : ""} ${
                  isDropTarget ? "ring-1 ring-blue-500" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  title="Drag to reorder"
                  className="flex h-5 w-3.5 shrink-0 cursor-grab items-center justify-center text-[9px] text-slate-300"
                >
                  <i className="fa-solid fa-grip-vertical"></i>
                </span>

                {isEditing ? (
                  <input
                    autoFocus
                    type="text"
                    aria-label="Rename layer"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onBlur={() => commitRename(el.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitRename(el.id);
                      else if (e.key === "Escape") {
                        setEditingId(null);
                        setNameDraft("");
                      }
                    }}
                    className="min-w-0 flex-1 rounded border border-blue-500 bg-white px-1 py-0.5 text-xs text-slate-900 outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelect(el.id)}
                    onDoubleClick={() => {
                      setEditingId(el.id);
                      setNameDraft(el.name || label);
                    }}
                    aria-current={isSelected ? "true" : undefined}
                    className={`min-w-0 flex-1 cursor-pointer truncate px-1 py-1 text-left text-xs ${
                      el.hidden ? "text-slate-400 line-through" : ""
                    } ${isSelected ? "font-medium" : ""}`}
                    title={`${label} (double-click to rename)`}
                  >
                    {label}
                  </button>
                )}

                <button
                  type="button"
                  aria-pressed={Boolean(el.locked)}
                  onClick={() => onToggleLock(el.id)}
                  title={el.locked ? "Unlock layer" : "Lock layer"}
                  aria-label={el.locked ? `Unlock ${label}` : `Lock ${label}`}
                  className={`${btn} ${el.locked ? "text-amber-600" : "text-slate-400 hover:text-slate-800"}`}
                >
                  <i aria-hidden="true" className={`fa-solid ${el.locked ? "fa-lock" : "fa-lock-open"}`}></i>
                </button>
                <button
                  type="button"
                  aria-pressed={Boolean(el.hidden)}
                  onClick={() => onToggleHidden(el.id)}
                  title={el.hidden ? "Show layer" : "Hide layer"}
                  aria-label={el.hidden ? `Show ${label}` : `Hide ${label}`}
                  className={`${btn} ${el.hidden ? "text-slate-400" : "text-slate-500 hover:text-slate-800"}`}
                >
                  <i aria-hidden="true" className={`fa-solid ${el.hidden ? "fa-eye-slash" : "fa-eye"}`}></i>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
