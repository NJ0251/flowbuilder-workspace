const INPUT = "w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs outline-none placeholder:text-slate-400 focus:border-blue-600";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}

export default function PropertyInspector({ elements, setSiteData, selectedElementId, activeRoute }) {
  const selected = elements.find((el) => el.id === selectedElementId);

  const updateElement = (field, value) => {
    setSiteData((prev) => ({
      ...prev,
      routes: {
        ...prev.routes,
        [activeRoute]: prev.routes[activeRoute].map((el) =>
          el.id === selectedElementId ? { ...el, [field]: value } : el,
        ),
      },
    }));
  };

  return (
    <section className="min-h-0 flex-1 overflow-y-auto p-3">
      <h2 className="mb-3 text-xs font-semibold text-slate-900">
        Properties
        {selected && <span className="ml-2 font-normal text-slate-500 capitalize">{selected.type}</span>}
      </h2>

      {!selected ? (
        <p className="text-xs leading-relaxed text-slate-500">Select an element on the canvas to edit it.</p>
      ) : (
        <div className="space-y-3">
          <Field label="Text">
            <input type="text" value={selected.content} onChange={(e) => updateElement("content", e.target.value)} className={INPUT} />
          </Field>
          <Field label="Font size (px)">
            <input type="number" min="1" value={selected.fontSize} onChange={(e) => updateElement("fontSize", Number(e.target.value))} className={INPUT} />
          </Field>
          <Field label="Text color">
            <input type="color" value={selected.color} onChange={(e) => updateElement("color", e.target.value)} className="h-8 w-full cursor-pointer rounded-md border border-slate-300 bg-white p-1 outline-none focus:border-blue-600" />
          </Field>
          <Field label="Link">
            <input type="text" placeholder="/about or https://…" value={selected.linkUrl || ""} onChange={(e) => updateElement("linkUrl", e.target.value)} className={INPUT} />
          </Field>
        </div>
      )}
    </section>
  );
}
