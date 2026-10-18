
export default function PropertyInspector({ elements, setSiteData, selectedElementId, activeRoute }) {
  const selectedObj = elements.find(el => el.id === selectedElementId);

  const updateElement = (field, value) => {
    setSiteData(prev => {
      const updatedElements = prev.routes[activeRoute].map(el => 
        el.id === selectedElementId ? { ...el, [field]: value } : el
      );
      return { ...prev, routes: { ...prev.routes, [activeRoute]: updatedElements } };
    });
  };

  return (
    <section className="flex-1 p-[15px] overflow-y-auto bg-[#1e1e1e]">
      <h3 className="text-[11px] uppercase tracking-[1px] text-[#888] mb-[12px]">Properties</h3>
      <hr className="border-none border-t border-[#333] mb-[15px]" />

      {!selectedObj ? (
        <p className="text-[12px] text-[#555]">Select an element to edit</p>
      ) : (
        <div className="space-y-[12px]">
          <div>
            <label className="block text-[#bbb] text-[11px] mb-[4px]">Text Content</label>
            <input
              type="text"
              value={selectedObj.content}
              onChange={(e) => updateElement('content', e.target.value)}
              className="bg-[#111] border border-[#333] text-white p-[6px_8px] rounded-[3px] w-full text-[12px] outline-none focus:border-[#2563eb]"
            />
          </div>

          <div>
            <label className="block text-[#bbb] text-[11px] mb-[4px]">Font Size (px)</label>
            <input
              type="number"
              value={selectedObj.fontSize}
              onChange={(e) => updateElement('fontSize', Number(e.target.value))}
              className="bg-[#111] border border-[#333] text-white p-[6px_8px] rounded-[3px] w-full text-[12px] outline-none focus:border-[#2563eb]"
            />
          </div>

          <div>
            <label className="block text-[#bbb] text-[11px] mb-[4px]">Text Color</label>
            <input
              type="color"
              value={selectedObj.color}
              onChange={(e) => updateElement('color', e.target.value)}
              className="bg-[#111] border border-[#333] text-white p-[2px] rounded-[3px] w-full h-[32px] cursor-pointer outline-none focus:border-[#2563eb]"
            />
          </div>

          {/* BUG 2 FIXED: Removed the button-only restriction. Now any tag can be linked. */}
          <div>
            <label className="block text-[#bbb] text-[11px] mb-[4px]">Route Path / Link URL (e.g., /about)</label>
            <input
              type="text"
              placeholder="/route-name or https://..."
              value={selectedObj.linkUrl || ""}
              onChange={(e) => updateElement('linkUrl', e.target.value)}
              className="bg-[#111] border border-[#333] text-white p-[6px_8px] rounded-[3px] w-full text-[12px] outline-none focus:border-[#2563eb] placeholder:text-zinc-700"
            />
          </div>
          
        </div>
      )}
    </section>
  );
}