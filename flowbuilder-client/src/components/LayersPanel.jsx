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
  if (el.content && el.content.trim()) return el.content.trim();
  if (el.type === "input" && el.placeholder?.trim()) return el.placeholder.trim();
  if (el.type === "image" && el.altText?.trim()) return el.altText.trim();
  return LABELS[el.type] || el.type;
}

export default function LayersPanel({
  elements,
  selectedElementId,
  onSelect,
  onMove,
  onToggleLock,
  onToggleHidden,
}) {
  // Show topmost layer (end of array) first, matching Figma/Canva convention
  const layers = elements.map((el, index) => ({ el, index })).reverse();
  const btn =
    "flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[10px] hover:bg-slate-200 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent";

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
          {layers.map(({ el, index }) => {
            const label = layerLabel(el);
            const isSelected = el.id === selectedElementId;
            const isTop = index === elements.length - 1;
            const isBottom = index === 0;
            return (
              <li
                key={el.id}
                className={`flex items-center gap-0.5 rounded-md px-1 py-0.5 ${
                  isSelected ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(el.id)}
                  aria-current={isSelected ? "true" : undefined}
                  className={`min-w-0 flex-1 cursor-pointer truncate px-1 py-1 text-left text-xs ${
                    el.hidden ? "text-slate-400 line-through" : ""
                  } ${isSelected ? "font-medium" : ""}`}
                  title={label}
                >
                  {label}
                </button>
                <button
                  type="button"
                  disabled={isTop}
                  onClick={() => onMove(el.id, 1)}
                  title="Bring forward"
                  aria-label={`Move ${label} up`}
                  className={`${btn} text-slate-400 hover:text-slate-800`}
                >
                  <i aria-hidden="true" className="fa-solid fa-arrow-up"></i>
                </button>
                <button
                  type="button"
                  disabled={isBottom}
                  onClick={() => onMove(el.id, -1)}
                  title="Send backward"
                  aria-label={`Move ${label} down`}
                  className={`${btn} text-slate-400 hover:text-slate-800`}
                >
                  <i aria-hidden="true" className="fa-solid fa-arrow-down"></i>
                </button>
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
