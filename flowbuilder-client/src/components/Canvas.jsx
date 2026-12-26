import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getReactStyle, PAGE_WIDTH, resolveImageSrc, TEXT_TYPES } from "../lib/elementStyle";

const NOT_DRAGGING = { isDragging: false, id: null, offsetX: 0, offsetY: 0 };
const NOT_RESIZING = { isResizing: false, id: null, handle: "" };

const HANDLES = [
  { id: "nw", pos: "-top-1.5 -left-1.5", cursor: "cursor-nwse-resize" },
  { id: "n", pos: "-top-1.5 left-1/2 -translate-x-1/2", cursor: "cursor-ns-resize" },
  { id: "ne", pos: "-top-1.5 -right-1.5", cursor: "cursor-nesw-resize" },
  { id: "e", pos: "top-1/2 -right-1.5 -translate-y-1/2", cursor: "cursor-ew-resize" },
  { id: "se", pos: "-bottom-1.5 -right-1.5", cursor: "cursor-nwse-resize" },
  { id: "s", pos: "-bottom-1.5 left-1/2 -translate-x-1/2", cursor: "cursor-ns-resize" },
  { id: "sw", pos: "-bottom-1.5 -left-1.5", cursor: "cursor-nesw-resize" },
  { id: "w", pos: "top-1/2 -left-1.5 -translate-y-1/2", cursor: "cursor-ew-resize" },
];

const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
// Snap to a 10px grid and keep the element's origin on the canvas
const snap = (value, max) => clamp(Math.round(value / 10) * 10, 0, max);
const snapSize = (value, min, max) => clamp(Math.round(value / 10) * 10, min, max);

export default function Canvas({
  elements,
  setSiteData,
  activeRoute,
  pageStyle,
  selectedElementId,
  setSelectedElementId,
}) {
  const canvasRef = useRef(null);
  const [dragInfo, setDragInfo] = useState(NOT_DRAGGING);
  const [resizeInfo, setResizeInfo] = useState(NOT_RESIZING);
  const [editingId, setEditingId] = useState(null);
  const [measuredSize, setMeasuredSize] = useState(null);

  const selectedEl = elements.find((el) => el.id === selectedElementId) || null;
  const pageHeight = pageStyle.height;

  // Observe auto-sized elements so resize handles frame them accurately without synchronous setState
  useLayoutEffect(() => {
    if (!selectedEl || editingId === selectedEl.id) return;
    if (selectedEl.width != null && selectedEl.height != null) return;
    const node = canvasRef.current?.querySelector(`[data-element-id="${CSS.escape(selectedEl.id)}"]`);
    if (!node) return;
    const observer = new ResizeObserver(() => {
      const rect = node.getBoundingClientRect();
      setMeasuredSize({ id: selectedEl.id, width: rect.width, height: rect.height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [selectedEl, editingId]);

  const overlayBox =
    selectedEl && editingId !== selectedEl.id
      ? selectedEl.width != null && selectedEl.height != null
        ? { x: selectedEl.x, y: selectedEl.y, width: selectedEl.width, height: selectedEl.height }
        : measuredSize?.id === selectedEl.id
          ? { x: selectedEl.x, y: selectedEl.y, width: measuredSize.width, height: measuredSize.height }
          : null
      : null;

  // Stop drag/resize even if the pointer is released outside the canvas
  useEffect(() => {
    if (!dragInfo.isDragging && !resizeInfo.isResizing) return;
    const stop = () => {
      setDragInfo(NOT_DRAGGING);
      setResizeInfo(NOT_RESIZING);
    };
    window.addEventListener("mouseup", stop);
    return () => window.removeEventListener("mouseup", stop);
  }, [dragInfo.isDragging, resizeInfo.isResizing]);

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

  const handleResizeStart = (e, el, handle) => {
    e.stopPropagation();
    e.preventDefault();
    const node = canvasRef.current?.querySelector(`[data-element-id="${CSS.escape(el.id)}"]`);
    if (!node) return;
    const rect = node.getBoundingClientRect();
    setResizeInfo({
      isResizing: true,
      id: el.id,
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: el.x,
      startY: el.y,
      startW: Math.round(el.width ?? rect.width),
      startH: Math.round(el.height ?? rect.height),
      minW: 20,
      minH: el.type === "divider" ? 1 : 20,
      isDivider: el.type === "divider",
    });
  };

  const handleMouseMove = (e) => {
    if (resizeInfo.isResizing) {
      const { id, handle, startClientX, startClientY, startX, startY, startW, startH, minW, minH, isDivider } =
        resizeInfo;
      const dx = e.clientX - startClientX;
      const dy = e.clientY - startClientY;
      const changes = {};

      if (handle.includes("e")) {
        changes.width = snapSize(startW + dx, minW, PAGE_WIDTH - startX);
      }
      if (handle.includes("w")) {
        const right = startX + startW;
        const nextX = snap(startX + dx, right - minW);
        changes.x = nextX;
        changes.width = right - nextX;
      }
      if (handle.includes("s")) {
        const rawH = startH + dy;
        changes.height = isDivider ? clamp(Math.round(rawH), minH, pageHeight - startY) : snapSize(rawH, minH, pageHeight - startY);
      }
      if (handle.includes("n")) {
        const bottom = startY + startH;
        if (isDivider) {
          const nextH = clamp(Math.round(startH - dy), minH, bottom);
          changes.y = bottom - nextH;
          changes.height = nextH;
        } else {
          const nextY = snap(startY + dy, bottom - minH);
          changes.y = nextY;
          changes.height = bottom - nextY;
        }
      }

      updateElement(id, changes);
      return;
    }

    if (!dragInfo.isDragging || editingId) return;
    const canvasRect = e.currentTarget.getBoundingClientRect();
    updateElement(dragInfo.id, {
      x: snap(e.clientX - canvasRect.left - dragInfo.offsetX, PAGE_WIDTH - 20),
      y: snap(e.clientY - canvasRect.top - dragInfo.offsetY, Math.max(pageHeight - 20, 0)),
    });
  };

  const stopInteraction = () => {
    setDragInfo(NOT_DRAGGING);
    setResizeInfo(NOT_RESIZING);
  };

  const finishEditing = (id, content) => {
    updateElement(id, { content });
    setEditingId(null);
  };

  const renderElement = (el) => {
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

    const cursor = dragInfo.id === el.id ? "cursor-grabbing" : "cursor-grab";
    const outline = isSelected
      ? "outline-2 outline-blue-600"
      : "outline-1 outline-transparent hover:outline-blue-400";
    const commonProps = {
      "data-element-id": el.id,
      style,
      className: `${cursor} ${outline}`,
      onMouseDown: (e) => handleMouseDown(e, el),
    };

    if (el.type === "box") {
      return <div key={el.id} {...commonProps} />;
    }

    if (el.type === "divider") {
      return <div key={el.id} {...commonProps} />;
    }

    if (el.type === "input") {
      return (
        <input
          key={el.id}
          type="text"
          readOnly
          value=""
          placeholder={el.placeholder || ""}
          onFocus={(e) => e.currentTarget.blur()}
          {...commonProps}
        />
      );
    }

    if (el.type === "image") {
      const safeSrc = resolveImageSrc(el.imageUrl);
      if (!safeSrc) {
        return (
          <div key={el.id} {...commonProps}>
            Image placeholder
          </div>
        );
      }
      return (
        <img
          key={el.id}
          src={safeSrc}
          alt={el.altText || ""}
          draggable={false}
          {...commonProps}
        />
      );
    }

    const Tag = el.type === "button" ? "button" : el.type === "heading" ? "h1" : "p";
    return (
      <Tag
        key={el.id}
        {...commonProps}
        onDoubleClick={(e) => {
          if (!TEXT_TYPES.has(el.type)) return;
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
  };

  return (
    <main
      ref={canvasRef}
      data-testid="canvas"
      style={{
        width: PAGE_WIDTH,
        height: pageHeight,
        backgroundColor: pageStyle.backgroundColor,
      }}
      className="relative mx-auto ring-1 ring-slate-300"
      onMouseMove={handleMouseMove}
      onMouseUp={stopInteraction}
      onMouseLeave={() => {
        if (!resizeInfo.isResizing) setDragInfo(NOT_DRAGGING);
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setSelectedElementId(null);
      }}
    >
      {elements.map(renderElement)}

      {overlayBox && (
        <div
          data-resize-overlay="true"
          style={{
            position: "absolute",
            left: overlayBox.x,
            top: overlayBox.y,
            width: overlayBox.width,
            height: overlayBox.height,
            zIndex: 101,
            pointerEvents: "none",
          }}
        >
          {HANDLES.map((h) => (
            <button
              key={h.id}
              type="button"
              data-resize-handle={h.id}
              aria-label={`Resize ${h.id}`}
              onMouseDown={(e) => handleResizeStart(e, selectedEl, h.id)}
              className={`pointer-events-auto absolute h-3 w-3 rounded-sm border border-blue-600 bg-white shadow-sm ${h.pos} ${h.cursor}`}
            />
          ))}
        </div>
      )}
    </main>
  );
}
