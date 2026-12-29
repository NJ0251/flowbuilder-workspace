import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { getReactStyle, PAGE_WIDTH, resolveImageSrc, TEXT_TYPES } from "../lib/elementStyle";
import { compressImageFile } from "../lib/imageUpload";

const NOT_DRAGGING = { isDragging: false, id: null, offsetX: 0, offsetY: 0, width: 0, height: 0 };
const NOT_RESIZING = { isResizing: false, id: null, handle: "" };
const NO_GUIDES = { x: null, y: null };
const SNAP_THRESHOLD = 6;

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

// Snap a dragged edge/center to the nearest candidate guide within threshold
function findSnap(rawPos, size, candidates, maxPos) {
  const edges = [
    { offset: 0, value: rawPos },
    { offset: size / 2, value: rawPos + size / 2 },
    { offset: size, value: rawPos + size },
  ];
  let best = null;
  for (const candidate of candidates) {
    for (const edge of edges) {
      const dist = Math.abs(edge.value - candidate);
      if (dist <= SNAP_THRESHOLD && (!best || dist < best.dist)) {
        best = { dist, guide: Math.round(candidate), pos: clamp(Math.round(candidate - edge.offset), 0, maxPos) };
      }
    }
  }
  return best;
}

export default function Canvas({
  elements,
  setSiteData,
  activeRoute,
  pageStyle,
  zoom = 1,
  tool = "select",
  hideSelection = false,
  selectedElementId,
  setSelectedElementId,
  onGestureStart,
  onGestureEnd,
  onSelectedBoxChange,
}) {
  const canvasRef = useRef(null);
  const [dragInfo, setDragInfo] = useState(NOT_DRAGGING);
  const [resizeInfo, setResizeInfo] = useState(NOT_RESIZING);
  const [guides, setGuides] = useState(NO_GUIDES);
  const [editingId, setEditingId] = useState(null);
  const [measuredSize, setMeasuredSize] = useState(null);
  const [brokenSrcs, setBrokenSrcs] = useState({});
  const [dropTargetId, setDropTargetId] = useState(null);

  const selectedEl = elements.find((el) => el.id === selectedElementId) || null;
  const pageHeight = pageStyle.height;
  const isHandTool = tool === "hand";

  // Observe auto-sized visible elements so resize handles and rulers frame them accurately
  useLayoutEffect(() => {
    if (!selectedEl || selectedEl.hidden || editingId === selectedEl.id) return;
    if (selectedEl.width != null && selectedEl.height != null) return;
    const node = canvasRef.current?.querySelector(`[data-element-id="${CSS.escape(selectedEl.id)}"]`);
    if (!node) return;
    const observer = new ResizeObserver(() => {
      const rect = node.getBoundingClientRect();
      setMeasuredSize({ id: selectedEl.id, width: rect.width / zoom, height: rect.height / zoom });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [selectedEl, editingId, zoom]);

  const measuredBox =
    selectedEl && !selectedEl.hidden && editingId !== selectedEl.id
      ? selectedEl.width != null && selectedEl.height != null
        ? { x: selectedEl.x, y: selectedEl.y, width: selectedEl.width, height: selectedEl.height }
        : measuredSize?.id === selectedEl.id
          ? { x: selectedEl.x, y: selectedEl.y, width: measuredSize.width, height: measuredSize.height }
          : null
      : null;

  useEffect(() => {
    onSelectedBoxChange?.(measuredBox);
  }, [measuredBox?.x, measuredBox?.y, measuredBox?.width, measuredBox?.height, Boolean(measuredBox), onSelectedBoxChange]); // eslint-disable-line react-hooks/exhaustive-deps

  const overlayBox = !hideSelection && !isHandTool && !selectedEl?.locked ? measuredBox : null;

  // Stop drag/resize even if the pointer is released outside the canvas
  useEffect(() => {
    if (!dragInfo.isDragging && !resizeInfo.isResizing) return;
    const stop = () => {
      setDragInfo(NOT_DRAGGING);
      setResizeInfo(NOT_RESIZING);
      setGuides(NO_GUIDES);
      onGestureEnd?.();
    };
    window.addEventListener("mouseup", stop);
    return () => window.removeEventListener("mouseup", stop);
  }, [dragInfo.isDragging, resizeInfo.isResizing, onGestureEnd]);

  // Skips no-op updates so that a plain click doesn't mark the project as unsaved
  const updateElement = (id, changes, options) => {
    const current = elements.find((el) => el.id === id);
    if (!current || Object.keys(changes).every((key) => current[key] === changes[key])) return;

    setSiteData((prev) => ({
      ...prev,
      routes: {
        ...prev.routes,
        [activeRoute]: prev.routes[activeRoute].map((el) => (el.id === id ? { ...el, ...changes } : el)),
      },
    }), options);
  };

  const handleMouseDown = (e, el) => {
    if (isHandTool) return;
    e.stopPropagation();
    setSelectedElementId(el.id);
    if (el.locked) return;
    const rect = e.currentTarget.getBoundingClientRect();
    onGestureStart?.();
    // Ensure fast click-release always closes the gesture even before React commits state
    window.addEventListener("mouseup", () => onGestureEnd?.(), { once: true });
    setDragInfo({
      isDragging: true,
      id: el.id,
      offsetX: (e.clientX - rect.left) / zoom,
      offsetY: (e.clientY - rect.top) / zoom,
      width: rect.width / zoom,
      height: rect.height / zoom,
    });
  };

  const handleResizeStart = (e, el, handle) => {
    if (isHandTool || el.locked) return;
    e.stopPropagation();
    e.preventDefault();
    const node = canvasRef.current?.querySelector(`[data-element-id="${CSS.escape(el.id)}"]`);
    if (!node) return;
    const rect = node.getBoundingClientRect();
    onGestureStart?.();
    window.addEventListener("mouseup", () => onGestureEnd?.(), { once: true });
    setResizeInfo({
      isResizing: true,
      id: el.id,
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: Math.round(el.x),
      startY: Math.round(el.y),
      startW: Math.round(el.width ?? rect.width / zoom),
      startH: Math.round(el.height ?? rect.height / zoom),
      minW: 20,
      minH: el.type === "divider" ? 1 : 20,
      isDivider: el.type === "divider",
    });
  };

  const handleMouseMove = (e) => {
    if (isHandTool) return;
    if (resizeInfo.isResizing) {
      const { id, handle, startClientX, startClientY, startX, startY, startW, startH, minW, minH, isDivider } =
        resizeInfo;
      const dx = (e.clientX - startClientX) / zoom;
      const dy = (e.clientY - startClientY) / zoom;
      const changes = {};

      if (handle.includes("e")) {
        changes.width = Math.round(snapSize(startW + dx, minW, PAGE_WIDTH - startX));
      }
      if (handle.includes("w")) {
        const right = startX + startW;
        if (right <= minW) {
          changes.x = 0;
          changes.width = Math.round(right);
        } else {
          const nextWidth = Math.round(snapSize(right - (startX + dx), minW, right));
          changes.width = nextWidth;
          changes.x = Math.round(right - nextWidth);
        }
      }
      if (handle.includes("s")) {
        const rawH = startH + dy;
        changes.height = Math.round(
          isDivider
            ? clamp(Math.round(rawH), minH, pageHeight - startY)
            : snapSize(rawH, minH, pageHeight - startY),
        );
      }
      if (handle.includes("n")) {
        const bottom = startY + startH;
        if (bottom <= minH) {
          changes.y = 0;
          changes.height = Math.round(bottom);
        } else if (isDivider) {
          const nextH = clamp(Math.round(bottom - (startY + dy)), minH, bottom);
          changes.height = nextH;
          changes.y = Math.round(bottom - nextH);
        } else {
          const nextH = Math.round(snapSize(bottom - (startY + dy), minH, bottom));
          changes.height = nextH;
          changes.y = Math.round(bottom - nextH);
        }
      }

      updateElement(id, changes, { fromGesture: true });
      return;
    }

    if (!dragInfo.isDragging || editingId) return;
    const canvasRect = e.currentTarget.getBoundingClientRect();
    const rawX = (e.clientX - canvasRect.left) / zoom - dragInfo.offsetX;
    const rawY = (e.clientY - canvasRect.top) / zoom - dragInfo.offsetY;
    const maxX = PAGE_WIDTH - 20;
    const maxY = Math.max(pageHeight - 20, 0);

    // Collect guide candidates from canvas center and other visible elements
    const xCandidates = [PAGE_WIDTH / 2];
    const yCandidates = [pageHeight / 2];
    for (const other of elements) {
      if (other.id === dragInfo.id || other.hidden) continue;
      const node = canvasRef.current?.querySelector(`[data-element-id="${CSS.escape(other.id)}"]`);
      const rect = node?.getBoundingClientRect();
      const w = other.width ?? (rect ? rect.width / zoom : 0);
      const h = other.height ?? (rect ? rect.height / zoom : 0);
      xCandidates.push(other.x, other.x + w / 2, other.x + w);
      yCandidates.push(other.y, other.y + h / 2, other.y + h);
    }

    const snapX = findSnap(rawX, dragInfo.width, xCandidates, maxX);
    const snapY = findSnap(rawY, dragInfo.height, yCandidates, maxY);

    setGuides({ x: snapX ? snapX.guide : null, y: snapY ? snapY.guide : null });
    updateElement(
      dragInfo.id,
      {
        x: Math.round(snapX ? snapX.pos : snap(rawX, maxX)),
        y: Math.round(snapY ? snapY.pos : snap(rawY, maxY)),
      },
      { fromGesture: true },
    );
  };

  const stopInteraction = () => {
    if (dragInfo.isDragging || resizeInfo.isResizing) onGestureEnd?.();
    setDragInfo(NOT_DRAGGING);
    setResizeInfo(NOT_RESIZING);
    setGuides(NO_GUIDES);
  };

  const finishEditing = (id, content) => {
    updateElement(id, { content });
    setEditingId(null);
  };

  const handleImageDrop = async (e, el) => {
    e.preventDefault();
    e.stopPropagation();
    setDropTargetId(null);
    if (el.locked) return;
    const file = e.dataTransfer?.files?.[0];
    if (!file || !file.type?.startsWith("image/")) return;
    try {
      const dataUrl = await compressImageFile(file);
      updateElement(el.id, { imageUrl: dataUrl });
    } catch {
      // Ignore invalid dropped files
    }
  };

  const renderElement = (el, index) => {
    if (el.hidden) return null;
    const isSelected = !hideSelection && selectedElementId === el.id;
    // Array order is the stacking order, matching exported HTML DOM order
    const style = { ...getReactStyle(el), zIndex: index + 1 };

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

    const cursor = isHandTool
      ? "cursor-grab"
      : el.locked
        ? "cursor-not-allowed"
        : dragInfo.id === el.id
          ? "cursor-grabbing"
          : "cursor-grab";
    const outline = isSelected
      ? el.locked
        ? "outline-2 outline-amber-500"
        : "outline-2 outline-blue-600"
      : "outline-1 outline-transparent hover:outline-blue-400";
    const commonProps = {
      "data-element-id": el.id,
      style,
      className: `${cursor} ${outline}`,
      onMouseDown: (e) => handleMouseDown(e, el),
    };

    if (el.type === "box" || el.type === "divider") {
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
      const isBroken = Boolean(safeSrc && brokenSrcs[safeSrc]);
      const dropProps = {
        onDragOver: (e) => {
          if (el.locked) return;
          e.preventDefault();
          setDropTargetId(el.id);
        },
        onDragLeave: () => setDropTargetId((curr) => (curr === el.id ? null : curr)),
        onDrop: (e) => handleImageDrop(e, el),
      };
      const dropRing = dropTargetId === el.id ? "ring-2 ring-blue-500 ring-offset-1" : "";

      if (!safeSrc || isBroken) {
        return (
          <div
            key={el.id}
            {...commonProps}
            {...dropProps}
            className={`${commonProps.className} ${dropRing}`}
          >
            {isBroken
              ? "Could not load image — upload a file or paste a direct image URL"
              : "Image placeholder"}
          </div>
        );
      }
      return (
        <img
          key={el.id}
          src={safeSrc}
          alt={el.altText || ""}
          draggable={false}
          onError={() => setBrokenSrcs((prev) => ({ ...prev, [safeSrc]: true }))}
          {...commonProps}
          {...dropProps}
          className={`${commonProps.className} ${dropRing}`}
        />
      );
    }

    const Tag = el.type === "button" ? "button" : el.type === "heading" ? "h1" : "p";
    return (
      <Tag
        key={el.id}
        {...commonProps}
        onDoubleClick={(e) => {
          if (isHandTool || el.locked || !TEXT_TYPES.has(el.type)) return;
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
    <div
      data-testid="canvas-zoom-box"
      style={{ width: PAGE_WIDTH * zoom, height: pageHeight * zoom }}
      className="relative mx-auto"
    >
      <main
        ref={canvasRef}
        data-testid="canvas"
        style={{
          width: PAGE_WIDTH,
          height: pageHeight,
          backgroundColor: pageStyle.backgroundColor,
          ...(zoom !== 1 && { transform: `scale(${zoom})`, transformOrigin: "top left" }),
        }}
        className={`relative ring-1 ring-slate-300 ${isHandTool ? "cursor-grab active:cursor-grabbing" : ""}`}
        onMouseMove={handleMouseMove}
        onMouseUp={stopInteraction}
        onMouseLeave={() => {
          if (!resizeInfo.isResizing) {
            if (dragInfo.isDragging) onGestureEnd?.();
            setDragInfo(NOT_DRAGGING);
            setGuides(NO_GUIDES);
          }
        }}
        onMouseDown={(e) => {
          if (isHandTool) return;
          if (e.target === e.currentTarget) setSelectedElementId(null);
        }}
      >
        {elements.map(renderElement)}

        {/* Editor-only helper watermarks rendered as siblings so [data-element-id] textContent matches export */}
        {elements.map((el, index) => {
          if (el.hidden || el.type !== "box") return null;
          return (
            <div
              key={`helper-${el.id}`}
              data-box-helper="true"
              style={{
                position: "absolute",
                left: el.x,
                top: el.y,
                width: el.width ?? 240,
                height: el.height ?? 140,
                zIndex: index + 1,
                pointerEvents: "none",
              }}
              className="flex items-center justify-center px-2 text-center text-[11px] font-medium text-slate-400/60 select-none"
            >
              Box / Card — drop elements inside
            </div>
          );
        })}

        {guides.x !== null && (
          <div
            data-guide-axis="x"
            style={{ position: "absolute", left: guides.x, top: 0, width: 1, height: pageHeight, zIndex: 9999 }}
            className="pointer-events-none bg-rose-500/80"
          />
        )}
        {guides.y !== null && (
          <div
            data-guide-axis="y"
            style={{ position: "absolute", left: 0, top: guides.y, width: PAGE_WIDTH, height: 1, zIndex: 9999 }}
            className="pointer-events-none bg-rose-500/80"
          />
        )}

        {overlayBox && (
          <div
            data-resize-overlay="true"
            style={{
              position: "absolute",
              left: overlayBox.x,
              top: overlayBox.y,
              width: overlayBox.width,
              height: overlayBox.height,
              zIndex: 10000,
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
    </div>
  );
}
