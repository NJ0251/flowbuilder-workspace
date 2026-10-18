import { useState } from 'react';

export default function Canvas({ elements, setSiteData, activeRoute, selectedElementId, setSelectedElementId }) {
  const [dragInfo, setDragInfo] = useState({ isDragging: false, id: null, offsetX: 0, offsetY: 0 });
  const [editingId, setEditingId] = useState(null);

  const handleMouseDown = (e, el) => {
    e.stopPropagation();
    setSelectedElementId(el.id);
    const rect = e.target.getBoundingClientRect();
    setDragInfo({ isDragging: true, id: el.id, offsetX: e.clientX - rect.left, offsetY: e.clientY - rect.top });
  };

  const handleMouseMove = (e) => {
    if (!dragInfo.isDragging || editingId) return;
    
    const canvasRect = e.currentTarget.getBoundingClientRect();
    let newX = e.clientX - canvasRect.left - dragInfo.offsetX;
    let newY = e.clientY - canvasRect.top - dragInfo.offsetY;

    newX = Math.round(newX / 10) * 10;
    newY = Math.round(newY / 10) * 10;

    if (newX < 0) newX = 0;
    if (newY < 0) newY = 0;
    if (newX > 920) newX = 920;    
    if (newY > 1460) newY = 1460;  

    // BUG 1 FIXED: Safely updates the specific active route in the dictionary
    setSiteData(prev => ({
      ...prev,
      routes: {
        ...prev.routes,
        [activeRoute]: prev.routes[activeRoute].map(el => 
          el.id === dragInfo.id ? { ...el, x: newX, y: newY } : el
        )
      }
    }));
  };

  const handleMouseUp = () => setDragInfo({ isDragging: false, id: null, offsetX: 0, offsetY: 0 });

  const handleInlineEdit = (id, newText) => {
    // BUG 1 FIXED: Safely saves the text edit to the specific active route
    setSiteData(prev => ({
      ...prev,
      routes: {
        ...prev.routes,
        [activeRoute]: prev.routes[activeRoute].map(el => 
          el.id === id ? { ...el, content: newText } : el
        )
      }
    }));
    setEditingId(null);
  };

  return (
    <main 
      className="min-w-[1000px] min-h-[1500px] bg-white relative border border-[#444] shadow-[0_0_40px_rgba(0,0,0,0.5)]"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          setSelectedElementId(null);
          setEditingId(null);
        }
      }}
    >
      {elements.map((el) => {
        const isEditing = editingId === el.id;
        
        const baseStyle = {
          position: 'absolute',
          left: `${el.x}px`,
          top: `${el.y}px`,
          color: el.color,
          fontSize: `${el.fontSize}px`,
          cursor: dragInfo.isDragging && dragInfo.id === el.id ? 'grabbing' : 'grab',
          outline: selectedElementId === el.id ? '2px solid #3b82f6' : 'none',
          padding: '5px',
          margin: 0,
          userSelect: 'none',
          zIndex: selectedElementId === el.id ? 100 : 1
        };

        if (isEditing) {
          return (
            <input
              key={el.id}
              type="text"
              autoFocus
              defaultValue={el.content}
              onBlur={(e) => handleInlineEdit(el.id, e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleInlineEdit(el.id, e.target.value) }}
              style={{
                ...baseStyle,
                backgroundColor: el.type === 'button' ? '#333' : 'transparent',
                borderRadius: el.type === 'button' ? '4px' : '0px',
                border: '1px dashed #2563eb',
                cursor: 'text',
                color: el.type === 'button' ? '#fff' : el.color
              }}
            />
          );
        }

        const LinkIndicator = () => el.linkUrl ? <span className="ml-2 text-[0.6em] opacity-60" title={`Links to: ${el.linkUrl}`}>🔗</span> : null;

        if (el.type === 'button') {
          return (
            <button 
              key={el.id} 
              style={{ ...baseStyle, backgroundColor: '#333', borderRadius: '4px', border: '1px solid #555', color: '#fff' }} 
              onMouseDown={(e) => handleMouseDown(e, el)}
              onDoubleClick={(e) => { e.stopPropagation(); setEditingId(el.id); }}
            >
              {el.content} <LinkIndicator />
            </button>
          );
        }

        const Tag = el.type === 'heading' ? 'h1' : 'p';
        return (
          <Tag 
            key={el.id} 
            style={baseStyle} 
            onMouseDown={(e) => handleMouseDown(e, el)}
            onDoubleClick={(e) => { e.stopPropagation(); setEditingId(el.id); }}
          >
            {el.content} <LinkIndicator />
          </Tag>
        );
      })}
    </main>
  );
}