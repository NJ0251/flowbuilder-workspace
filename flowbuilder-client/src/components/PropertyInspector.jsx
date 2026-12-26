import { TEXT_TYPES } from "../lib/elementStyle";

const INPUT = "w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs outline-none placeholder:text-slate-400 focus:border-blue-600";
const COLOR = "h-8 w-full cursor-pointer rounded-md border border-slate-300 bg-white p-1 outline-none focus:border-blue-600";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}

function SizeFields({ selected, updateElement, minHeight = 1 }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Field label="Width (px)">
        <input
          type="number"
          min="1"
          placeholder="Auto"
          value={selected.width ?? ""}
          onChange={(e) => updateElement("width", e.target.value === "" ? undefined : Number(e.target.value))}
          className={INPUT}
        />
      </Field>
      <Field label="Height (px)">
        <input
          type="number"
          min={minHeight}
          placeholder="Auto"
          value={selected.height ?? ""}
          onChange={(e) => updateElement("height", e.target.value === "" ? undefined : Number(e.target.value))}
          className={INPUT}
        />
      </Field>
    </div>
  );
}

export default function PropertyInspector({
  elements,
  setSiteData,
  selectedElementId,
  activeRoute,
  pageStyle,
  onUpdatePageStyle,
}) {
  const selected = elements.find((el) => el.id === selectedElementId);

  const updateElement = (field, value) => {
    setSiteData((prev) => ({
      ...prev,
      routes: {
        ...prev.routes,
        [activeRoute]: prev.routes[activeRoute].map((el) => {
          if (el.id !== selectedElementId) return el;
          if (value === undefined) {
            const next = { ...el };
            delete next[field];
            return next;
          }
          return { ...el, [field]: value };
        }),
      },
    }));
  };

  return (
    <section className="min-h-0 flex-1 overflow-y-auto p-3">
      <h2 className="mb-3 text-xs font-semibold text-slate-900">
        {selected ? "Properties" : "Page Settings"}
        {selected && <span className="ml-2 font-normal text-slate-500 capitalize">{selected.type}</span>}
      </h2>

      {!selected ? (
        <div className="space-y-3">
          <p className="text-xs leading-relaxed text-slate-500">
            Editing <span className="font-mono text-slate-700">{activeRoute}</span>. Select an element to edit its properties.
          </p>
          <Field label="Page background color">
            <input
              type="color"
              value={pageStyle.backgroundColor}
              onChange={(e) => onUpdatePageStyle({ backgroundColor: e.target.value })}
              className={COLOR}
            />
          </Field>
          <Field label="Page height (px)">
            <input
              type="number"
              min="100"
              step="10"
              value={pageStyle.height}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (Number.isFinite(value) && value >= 100) onUpdatePageStyle({ height: value });
              }}
              className={INPUT}
            />
          </Field>
        </div>
      ) : (
        <div className="space-y-3">
          {TEXT_TYPES.has(selected.type) && (
            <>
              <Field label="Text">
                <input
                  type="text"
                  value={selected.content}
                  onChange={(e) => updateElement("content", e.target.value)}
                  className={INPUT}
                />
              </Field>
              <Field label="Font size (px)">
                <input
                  type="number"
                  min="1"
                  value={selected.fontSize}
                  onChange={(e) => updateElement("fontSize", Number(e.target.value))}
                  className={INPUT}
                />
              </Field>
              <Field label="Text color">
                <input
                  type="color"
                  value={selected.color}
                  onChange={(e) => updateElement("color", e.target.value)}
                  className={COLOR}
                />
              </Field>
              <SizeFields selected={selected} updateElement={updateElement} />
              <Field label="Link">
                <input
                  type="text"
                  placeholder="/about or https://…"
                  value={selected.linkUrl || ""}
                  onChange={(e) => updateElement("linkUrl", e.target.value)}
                  className={INPUT}
                />
              </Field>
            </>
          )}

          {selected.type === "box" && (
            <>
              <SizeFields selected={selected} updateElement={updateElement} minHeight={10} />
              <Field label="Background color">
                <input
                  type="color"
                  value={selected.backgroundColor || "#f1f5f9"}
                  onChange={(e) => updateElement("backgroundColor", e.target.value)}
                  className={COLOR}
                />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Border radius (px)">
                  <input
                    type="number"
                    min="0"
                    value={selected.borderRadius ?? 8}
                    onChange={(e) => updateElement("borderRadius", Number(e.target.value))}
                    className={INPUT}
                  />
                </Field>
                <Field label="Border width (px)">
                  <input
                    type="number"
                    min="0"
                    value={selected.borderWidth ?? 1}
                    onChange={(e) => updateElement("borderWidth", Number(e.target.value))}
                    className={INPUT}
                  />
                </Field>
              </div>
              <Field label="Border color">
                <input
                  type="color"
                  value={selected.borderColor || "#cbd5e1"}
                  onChange={(e) => updateElement("borderColor", e.target.value)}
                  className={COLOR}
                />
              </Field>
              <Field label="Link">
                <input
                  type="text"
                  placeholder="/about or https://…"
                  value={selected.linkUrl || ""}
                  onChange={(e) => updateElement("linkUrl", e.target.value)}
                  className={INPUT}
                />
              </Field>
            </>
          )}

          {selected.type === "image" && (
            <>
              <SizeFields selected={selected} updateElement={updateElement} minHeight={10} />
              <Field label="Image URL">
                <input
                  type="text"
                  placeholder="https://… or data:image/…"
                  value={selected.imageUrl || ""}
                  onChange={(e) => updateElement("imageUrl", e.target.value)}
                  className={INPUT}
                />
              </Field>
              <Field label="Alt text">
                <input
                  type="text"
                  placeholder="Describe the image"
                  value={selected.altText || ""}
                  onChange={(e) => updateElement("altText", e.target.value)}
                  className={INPUT}
                />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Object fit">
                  <select
                    value={selected.objectFit || "cover"}
                    onChange={(e) => updateElement("objectFit", e.target.value)}
                    className={INPUT}
                  >
                    <option value="cover">Cover</option>
                    <option value="contain">Contain</option>
                    <option value="fill">Fill</option>
                  </select>
                </Field>
                <Field label="Border radius (px)">
                  <input
                    type="number"
                    min="0"
                    value={selected.borderRadius ?? 0}
                    onChange={(e) => updateElement("borderRadius", Number(e.target.value))}
                    className={INPUT}
                  />
                </Field>
              </div>
              <Field label="Link">
                <input
                  type="text"
                  placeholder="/about or https://…"
                  value={selected.linkUrl || ""}
                  onChange={(e) => updateElement("linkUrl", e.target.value)}
                  className={INPUT}
                />
              </Field>
            </>
          )}

          {selected.type === "input" && (
            <>
              <SizeFields selected={selected} updateElement={updateElement} minHeight={10} />
              <Field label="Placeholder">
                <input
                  type="text"
                  value={selected.placeholder || ""}
                  onChange={(e) => updateElement("placeholder", e.target.value)}
                  className={INPUT}
                />
              </Field>
              <Field label="Font size (px)">
                <input
                  type="number"
                  min="1"
                  value={selected.fontSize ?? 14}
                  onChange={(e) => updateElement("fontSize", Number(e.target.value))}
                  className={INPUT}
                />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Background color">
                  <input
                    type="color"
                    value={selected.backgroundColor || "#ffffff"}
                    onChange={(e) => updateElement("backgroundColor", e.target.value)}
                    className={COLOR}
                  />
                </Field>
                <Field label="Text color">
                  <input
                    type="color"
                    value={selected.color || "#0f172a"}
                    onChange={(e) => updateElement("color", e.target.value)}
                    className={COLOR}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Border color">
                  <input
                    type="color"
                    value={selected.borderColor || "#cbd5e1"}
                    onChange={(e) => updateElement("borderColor", e.target.value)}
                    className={COLOR}
                  />
                </Field>
                <Field label="Border radius (px)">
                  <input
                    type="number"
                    min="0"
                    value={selected.borderRadius ?? 6}
                    onChange={(e) => updateElement("borderRadius", Number(e.target.value))}
                    className={INPUT}
                  />
                </Field>
              </div>
            </>
          )}

          {selected.type === "divider" && (
            <>
              <SizeFields selected={selected} updateElement={updateElement} minHeight={1} />
              <Field label="Background color">
                <input
                  type="color"
                  value={selected.backgroundColor || "#cbd5e1"}
                  onChange={(e) => updateElement("backgroundColor", e.target.value)}
                  className={COLOR}
                />
              </Field>
            </>
          )}
        </div>
      )}
    </section>
  );
}
