import { useState } from "react";
import { getReactStyle, PAGE_HEIGHT, PAGE_WIDTH } from "../lib/elementStyle";

const NOT_DRAGGING = { isDragging: false, id: null, offsetX: 0, offsetY: 0 };

// Snap to a 10px grid and keep the element's origin on the canvas
const snap = (value, max) => Math.min(Math.max(Math.round(value / 10) * 10, 0), max);

export default function Canvas({ elements, setSiteData, activeRoute, selectedElementId, setSelectedElementId }) {
  const [dragInfo, setDragInfo] = useState(NOT_DRAGGING);
  const [editingId, setEditingId] = useState(null);

  // Skips no-op updates so that a plain click doesn't mark the project as unsaved
  const updateElement = (id, changes) => {
    const current = elements.find((el) => el.id === id);
    if (!current || Object.keys(changes).every((key) => current[key] === changes[key])) return;

    setSiteData((prev) => ({
      ...prev,
      routes: {
        ...prev.routes,
        [activeRoute]: prev.routes[activeRoute].map((el) => (el.id === id ? { ...el, ...changes } : el)),
      },
    }));
  };

  const handleMouseDown = (e, el) => {
    e.stopPropagation();
    setSelectedElementId(el.id);
    const rect = e.currentTarget.getBoundingClientRect();
    setDragInfo({
      isDragging: true,
      id: el.id,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
    });
  };

  const handleMouseMove = (e) => {
    if (!dragInfo.isDragging || editingId) return;
    const canvasRect = e.currentTarget.getBoundingClientRect();
    updateElement(dragInfo.id, {
      x: snap(e.clientX - canvasRect.left - dragInfo.offsetX, 920),
      y: snap(e.clientY - canvasRect.top - dragInfo.offsetY, 1460),
    });
  };

  const stopDragging = () => setDragInfo(NOT_DRAGGING);

  const finishEditing = (id, content) => {
    updateElement(id, { content });
    setEditingId(null);
  };

  return (
    <main
      data-testid="canvas"
      style={{ width: PAGE_WIDTH, height: PAGE_HEIGHT }}
      className="relative mx-auto bg-white ring-1 ring-slate-300"
      onMouseMove={handleMouseMove}
      onMouseUp={stopDragging}
      onMouseLeave={stopDragging}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setSelectedElementId(null);
      }}
    >
      {elements.map((el) => {
        const isSelected = selectedElementId === el.id;
        const style = { ...getReactStyle(el), zIndex: isSelected ? 100 : 1 };

        if (editingId === el.id) {
          return (
            <input
              key={el.id}
              type="text"
              autoFocus
              defaultValue={el.content}
              aria-label="Edit text"
              onBlur={(e) => finishEditing(el.id, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              style={style}
              className="cursor-text outline-2 outline-blue-600 outline-dashed"
            />
          );
        }

        const Tag = el.type === "button" ? "button" : el.type === "heading" ? "h1" : "p";
        const cursor = dragInfo.id === el.id ? "cursor-grabbing" : "cursor-grab";
        const outline = isSelected
          ? "outline-2 outline-blue-600"
          : "outline-1 outline-transparent hover:outline-blue-400";

        return (
          <Tag
            key={el.id}
            data-element-id={el.id}
            style={style}
            className={`${cursor} ${outline}`}
            onMouseDown={(e) => handleMouseDown(e, el)}
            onDoubleClick={(e) => {
              e.stopPropagation();
              setEditingId(el.id);
            }}
          >
            {el.content}
            {el.linkUrl && (
              // Positioned outside the text so it doesn't change the element's size
              <i
                className="fa-solid fa-link absolute -top-2 -right-2 rounded-full bg-blue-700 p-1 text-[8px] text-white"
                title={`Links to: ${el.linkUrl}`}
              ></i>
            )}
          </Tag>
        );
      })}
    </main>
  );
}
