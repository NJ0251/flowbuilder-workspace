// Single source of truth for how elements look, shared by the canvas and the HTML export.
export const PAGE_WIDTH = 1000;
export const PAGE_HEIGHT = 1500;
export const DEFAULT_PAGE_STYLE = { backgroundColor: "#ffffff", height: PAGE_HEIGHT };

export const TEXT_TYPES = new Set(["heading", "paragraph", "button"]);

export const ELEMENT_DEFAULTS = {
  heading: { content: "New heading", color: "#000000", fontSize: 20, linkUrl: "" },
  paragraph: { content: "New paragraph", color: "#000000", fontSize: 20, linkUrl: "" },
  button: { content: "Click Me", color: "#ffffff", fontSize: 20, linkUrl: "" },
  box: {
    content: "",
    color: "#0f172a",
    fontSize: 16,
    linkUrl: "",
    width: 240,
    height: 140,
    backgroundColor: "#f1f5f9",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  image: {
    content: "",
    color: "#64748b",
    fontSize: 13,
    linkUrl: "",
    width: 240,
    height: 160,
    imageUrl: "",
    altText: "",
    objectFit: "cover",
    borderRadius: 0,
  },
  input: {
    content: "",
    color: "#0f172a",
    fontSize: 14,
    linkUrl: "",
    width: 240,
    height: 40,
    placeholder: "Enter text...",
    backgroundColor: "#ffffff",
    borderColor: "#cbd5e1",
    borderRadius: 6,
  },
  divider: {
    content: "",
    color: "#000000",
    fontSize: 14,
    linkUrl: "",
    width: 320,
    height: 2,
    backgroundColor: "#cbd5e1",
  },
};

export function getPageStyle(siteData, route) {
  const raw = siteData?.pageStyles?.[route];
  const height = Number(raw?.height);
  return {
    backgroundColor: raw?.backgroundColor || DEFAULT_PAGE_STYLE.backgroundColor,
    height: Number.isFinite(height) && height >= 100 ? height : DEFAULT_PAGE_STYLE.height,
  };
}

export function resolveImageSrc(imageUrl) {
  const src = String(imageUrl || "").trim();
  if (!src) return null;
  if (src.startsWith("//")) return `https:${src}`;
  if (/^(https?:|\/)/i.test(src)) return src;
  if (/^data:image\/[a-z0-9.+-]+;base64,/i.test(src)) return src;
  return null;
}

export function getElementStyle(el) {
  const base = {
    position: "absolute",
    left: `${el.x}px`,
    top: `${el.y}px`,
    margin: "0",
    ...(el.width != null && { width: `${el.width}px` }),
    ...(el.height != null && { height: `${el.height}px` }),
  };

  if (el.type === "box") {
    const borderWidth = el.borderWidth ?? 1;
    return {
      ...base,
      width: `${el.width ?? 240}px`,
      height: `${el.height ?? 140}px`,
      display: "block",
      "box-sizing": "border-box",
      color: el.color || "#0f172a",
      "background-color": el.backgroundColor || "#f1f5f9",
      border: `${borderWidth}px solid ${el.borderColor || "#cbd5e1"}`,
      "border-radius": `${el.borderRadius ?? 8}px`,
      "font-family": "Arial, Helvetica, sans-serif",
      "font-size": `${el.fontSize ?? 16}px`,
      "line-height": "1.5",
    };
  }

  if (el.type === "image") {
    const hasImage = Boolean(resolveImageSrc(el.imageUrl));
    return {
      ...base,
      width: `${el.width ?? 240}px`,
      height: `${el.height ?? 160}px`,
      "box-sizing": "border-box",
      "border-radius": `${el.borderRadius ?? 0}px`,
      ...(hasImage
        ? {
            display: "block",
            "object-fit": el.objectFit || "cover",
          }
        : {
            display: "flex",
            "align-items": "center",
            "justify-content": "center",
            "background-color": "#f1f5f9",
            border: "1px dashed #94a3b8",
            color: "#64748b",
            "font-family": "Arial, Helvetica, sans-serif",
            "font-size": "13px",
            "line-height": "1.5",
          }),
    };
  }

  if (el.type === "input") {
    return {
      ...base,
      width: `${el.width ?? 240}px`,
      height: `${el.height ?? 40}px`,
      "box-sizing": "border-box",
      padding: "0 12px",
      color: el.color || "#0f172a",
      "background-color": el.backgroundColor || "#ffffff",
      border: `1px solid ${el.borderColor || "#cbd5e1"}`,
      "border-radius": `${el.borderRadius ?? 6}px`,
      "font-family": "Arial, Helvetica, sans-serif",
      "font-size": `${el.fontSize ?? 14}px`,
      "line-height": "1.2",
    };
  }

  if (el.type === "divider") {
    return {
      ...base,
      width: `${el.width ?? 320}px`,
      height: `${el.height ?? 2}px`,
      color: el.color || "#000000",
      "background-color": el.backgroundColor || "#cbd5e1",
      "font-family": "Arial, Helvetica, sans-serif",
      "font-size": `${el.fontSize ?? 14}px`,
      "line-height": "1.5",
    };
  }

  const isButton = el.type === "button";
  const isHeading = el.type === "heading";
  return {
    ...base,
    padding: isButton ? "8px 16px" : "5px",
    color: el.color,
    "font-family": "Arial, Helvetica, sans-serif",
    "font-size": `${el.fontSize}px`,
    "font-weight": isHeading ? "700" : "400",
    "line-height": isHeading ? "1.2" : "1.5",
    "letter-spacing": "normal",
    "text-align": isButton ? "center" : "left",
    ...(isButton && {
      "background-color": "#333333",
      border: "1px solid #555555",
      "border-radius": "4px",
    }),
  };
}

// The same styles with the camelCase keys React expects
export function getReactStyle(el) {
  return Object.fromEntries(
    Object.entries(getElementStyle(el)).map(([key, value]) => [
      key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()),
      value,
    ]),
  );
}
