export default function Sidebar({ addElement, searchTerm, setSearchTerm }) {
  return (
    <section className="p-[15px] border-b border-[#333] shrink-0">
      <div className="mb-[10px]">
        <input 
          type="text" 
          placeholder="Search elements (e.g., button)..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-[7px_10px] bg-[#1e1e1e] border border-[#333] rounded-[4px] text-white text-[12px] outline-none focus:border-[#2563eb]"
        />
      </div>
      
      <label className="text-[11px] text-[#bbb]">Basic Elements</label>
      <div className="grid grid-cols-1 gap-[6px] mt-[12px]">
        {[
          { type: 'heading', label: 'Add Heading' },
          { type: 'paragraph', label: 'Add Paragraph' },
          { type: 'button', label: 'Add Button' },
          { type: 'image', label: 'Add Image Placeholder' }
        ].filter(item => item.label.toLowerCase().includes(searchTerm.toLowerCase())).map(item => (
          <button
            key={item.type}
            onClick={() => addElement(item.type)}
            className="bg-[#333] text-[#ccc] border border-[#444] p-[8px_10px] text-[11px] text-center rounded-[4px] w-full hover:bg-[#444] hover:text-white transition-colors"
          >
            {item.label}
          </button>
        ))}
      </div>
    </section>
  );
}