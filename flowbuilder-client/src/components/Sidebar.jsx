const ELEMENTS = [
  { type: "heading", label: "Heading", icon: "fa-heading" },
  { type: "paragraph", label: "Paragraph", icon: "fa-paragraph" },
  { type: "button", label: "Button", icon: "fa-square" },
  { type: "box", label: "Box / Card", icon: "fa-regular fa-square" },
  { type: "image", label: "Image", icon: "fa-image" },
  { type: "input", label: "Input", icon: "fa-i-cursor" },
  { type: "divider", label: "Divider", icon: "fa-minus" },
];

export default function Sidebar({ addElement, searchTerm, setSearchTerm }) {
  const matches = ELEMENTS.filter((item) => item.label.toLowerCase().includes(searchTerm.trim().toLowerCase()));

  return (
    <section className="p-3">
      <h2 className="mb-2 text-xs font-semibold text-slate-900">Add element</h2>
      <input
        type="text"
        placeholder="Search elements"
        aria-label="Search elements"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="mb-2 w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs outline-none placeholder:text-slate-400 focus:border-blue-600"
      />
      <div className="space-y-1">
        {matches.map((item) => (
          <button
            key={item.type}
            onClick={() => addElement(item.type)}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-md border border-slate-200 px-2.5 py-2 text-left text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50"
          >
            <i aria-hidden="true" className={`fa-solid ${item.icon} w-3.5 text-center text-slate-400`}></i>
            {item.label}
          </button>
        ))}
        {matches.length === 0 && <p className="text-xs text-slate-500">No matching elements.</p>}
      </div>
    </section>
  );
}
