// Single source of truth for how elements look, shared by the canvas and the HTML export.
export const PAGE_WIDTH = 1000;
export const PAGE_HEIGHT = 1500;
export const DEFAULT_PAGE_STYLE = { backgroundColor: "#ffffff", height: PAGE_HEIGHT };

export const TEXT_TYPES = new Set(["heading", "paragraph", "button"]);
export const TYPOGRAPHY_TYPES = new Set(["heading", "paragraph", "button", "input"]);

export const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Lato:wght@400;700;900&family=Lora:wght@400;500;600;700&family=Merriweather:wght@400;700;900&family=Montserrat:wght@400;500;600;700;800&family=Open+Sans:wght@400;500;600;700;800&family=Oswald:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&family=Roboto:wght@400;500;700;900&display=swap";

export const FONT_FAMILY_OPTIONS = [
  { id: "sans", label: "System Sans", css: "Arial, Helvetica, sans-serif" },
  { id: "serif", label: "Serif", css: "Georgia, 'Times New Roman', serif" },
  { id: "mono", label: "Monospace", css: "'Courier New', Courier, monospace" },
  { id: "inter", label: "Inter", css: "'Inter', Arial, sans-serif" },
  { id: "roboto", label: "Roboto", css: "'Roboto', Arial, sans-serif" },
  { id: "open-sans", label: "Open Sans", css: "'Open Sans', Arial, sans-serif" },
  { id: "poppins", label: "Poppins", css: "'Poppins', Arial, sans-serif" },
  { id: "montserrat", label: "Montserrat", css: "'Montserrat', Arial, sans-serif" },
  { id: "lato", label: "Lato", css: "'Lato', Arial, sans-serif" },
  { id: "playfair", label: "Playfair Display", css: "'Playfair Display', Georgia, serif" },
  { id: "merriweather", label: "Merriweather", css: "'Merriweather', Georgia, serif" },
  { id: "lora", label: "Lora", css: "'Lora', Georgia, serif" },
  { id: "oswald", label: "Oswald", css: "'Oswald', Arial, sans-serif" },
  { id: "jetbrains-mono", label: "JetBrains Mono", css: "'JetBrains Mono', 'Courier New', monospace" },
  { id: "fira-code", label: "Fira Code", css: "'Fira Code', 'Courier New', monospace" },
];
const FONT_FAMILIES = Object.fromEntries(FONT_FAMILY_OPTIONS.map((f) => [f.id, f.css]));

export const BORDER_STYLE_OPTIONS = ["solid", "dashed", "dotted"];
const BORDER_STYLES = new Set(BORDER_STYLE_OPTIONS);

export const FONT_WEIGHT_OPTIONS = ["400", "500", "600", "700", "800"];
const FONT_WEIGHTS = new Set(FONT_WEIGHT_OPTIONS);

export const TEXT_ALIGN_OPTIONS = ["left", "center", "right"];
const TEXT_ALIGNS = new Set(TEXT_ALIGN_OPTIONS);

export const OBJECT_FIT_OPTIONS = ["cover", "contain", "fill"];
const OBJECT_FITS = new Set(OBJECT_FIT_OPTIONS);

export const SHADOW_OPTIONS = [
  { id: "none", label: "None", css: "none" },
  { id: "sm", label: "Soft", css: "0 1px 3px rgba(0, 0, 0, 0.12)" },
  { id: "md", label: "Medium", css: "0 4px 12px rgba(0, 0, 0, 0.16)" },
  { id: "lg", label: "Strong", css: "0 10px 25px rgba(0, 0, 0, 0.22)" },
];
const SHADOWS = Object.fromEntries(SHADOW_OPTIONS.map((s) => [s.id, s.css]));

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

export function resolveFontFamily(value) {
  return FONT_FAMILIES[value] || FONT_FAMILIES.sans;
}

export function resolveFontWeight(value, fallback) {
  const str = String(value ?? "");
  return FONT_WEIGHTS.has(str) ? str : fallback;
}

export function resolveTextAlign(value, fallback) {
  return TEXT_ALIGNS.has(value) ? value : fallback;
}

export function resolveObjectFit(value) {
  return OBJECT_FITS.has(value) ? value : "cover";
}

export function resolveShadow(value) {
  return value && value !== "none" && SHADOWS[value] ? SHADOWS[value] : null;
}

export function resolveOpacity(value) {
  if (value === undefined || value === null || value === "") return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  const clamped = Math.min(Math.max(num, 0), 1);
  return clamped < 1 ? String(clamped) : null;
}

function resolvePadding(value, fallback) {
  if (value === undefined || value === null || value === "") return fallback;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? `${num}px` : fallback;
}

function resolveLineHeight(value, fallback) {
  if (value === undefined || value === null || value === "") return fallback;
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? String(num) : fallback;
}

function resolveLetterSpacing(value) {
  if (value === undefined || value === null || value === "") return "normal";
  const num = Number(value);
  return Number.isFinite(num) ? `${num}px` : "normal";
}

function resolveBackground(value, fallback) {
  if (value === "transparent") return "transparent";
  return value || fallback;
}

function optionalEffects(el) {
  const shadow = resolveShadow(el.boxShadow);
  const opacity = resolveOpacity(el.opacity);
  return {
    ...(shadow && { "box-shadow": shadow }),
    ...(opacity !== null && { opacity }),
  };
}

export function resolveBorderStyle(value, fallback = "solid") {
  return BORDER_STYLES.has(value) ? value : fallback;
}

function optionalBorder(el, fallbackWidth, fallbackColor, fallbackStyle = "solid") {
  const hasWidth = el.borderWidth !== undefined && el.borderWidth !== null;
  const hasColor = el.borderColor !== undefined && el.borderColor !== null && el.borderColor !== "";
  const hasStyle = el.borderStyle !== undefined && el.borderStyle !== null && el.borderStyle !== "";
  if (!hasWidth && !hasColor && !hasStyle && fallbackWidth === undefined) return {};
  const width = hasWidth ? Math.max(0, Number(el.borderWidth) || 0) : fallbackWidth ?? 1;
  const color = el.borderColor || fallbackColor || (width > 0 ? "#111827" : "#cbd5e1");
  const style = resolveBorderStyle(el.borderStyle, fallbackStyle);
  return { border: `${width}px ${style} ${color}` };
}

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

  // Auto-normalize Google Drive share links into direct embeddable image URLs
  const driveFileMatch = src.match(/^https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveFileMatch) return `https://drive.google.com/uc?export=view&id=${driveFileMatch[1]}`;
  const driveIdMatch = src.match(/^https?:\/\/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/i);
  if (driveIdMatch) return `https://drive.google.com/uc?export=view&id=${driveIdMatch[1]}`;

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
  const effects = optionalEffects(el);

  if (el.type === "box") {
    return {
      ...base,
      width: `${el.width ?? 240}px`,
      height: `${el.height ?? 140}px`,
      display: "block",
      "box-sizing": "border-box",
      ...(el.padding != null && { padding: resolvePadding(el.padding, "0px") }),
      color: el.color || "#0f172a",
      "background-color": resolveBackground(el.backgroundColor, "#f1f5f9"),
      ...optionalBorder(el, 1, "#cbd5e1"),
      "border-radius": `${el.borderRadius ?? 8}px`,
      "font-family": resolveFontFamily(el.fontFamily),
      "font-size": `${el.fontSize ?? 16}px`,
      "line-height": resolveLineHeight(el.lineHeight, "1.5"),
      ...effects,
    };
  }

  if (el.type === "image") {
    const hasImage = Boolean(resolveImageSrc(el.imageUrl));
    const hasCustomBorder = el.borderWidth != null || (el.borderColor != null && el.borderColor !== "");
    return {
      ...base,
      width: `${el.width ?? 240}px`,
      height: `${el.height ?? 160}px`,
      "box-sizing": "border-box",
      "border-radius": `${el.borderRadius ?? 0}px`,
      ...(el.padding != null && { padding: resolvePadding(el.padding, "0px") }),
      ...(hasImage
        ? {
            display: "block",
            "object-fit": resolveObjectFit(el.objectFit),
            ...(el.backgroundColor && { "background-color": resolveBackground(el.backgroundColor, "transparent") }),
            ...(hasCustomBorder && optionalBorder(el, 0, "#cbd5e1")),
          }
        : {
            display: "flex",
            "align-items": "center",
            "justify-content": "center",
            padding: resolvePadding(el.padding, "0 8px"),
            "text-align": "center",
            "background-color": resolveBackground(el.backgroundColor, "#f1f5f9"),
            border: hasCustomBorder
              ? `${Math.max(0, Number(el.borderWidth) || 0)}px ${resolveBorderStyle(el.borderStyle, "solid")} ${el.borderColor || "#111827"}`
              : "1px dashed #94a3b8",
            color: "#64748b",
            "font-family": "Arial, Helvetica, sans-serif",
            "font-size": "13px",
            "line-height": "1.5",
          }),
      ...effects,
    };
  }

  if (el.type === "input") {
    return {
      ...base,
      width: `${el.width ?? 240}px`,
      height: `${el.height ?? 40}px`,
      "box-sizing": "border-box",
      padding: resolvePadding(el.padding, "0 12px"),
      color: el.color || "#0f172a",
      "background-color": resolveBackground(el.backgroundColor, "#ffffff"),
      ...optionalBorder(el, 1, "#cbd5e1"),
      "border-radius": `${el.borderRadius ?? 6}px`,
      "font-family": resolveFontFamily(el.fontFamily),
      "font-size": `${el.fontSize ?? 14}px`,
      "font-weight": resolveFontWeight(el.fontWeight, "400"),
      "line-height": resolveLineHeight(el.lineHeight, "1.2"),
      "letter-spacing": resolveLetterSpacing(el.letterSpacing),
      ...(el.textAlign && { "text-align": resolveTextAlign(el.textAlign, "left") }),
      ...effects,
    };
  }

  if (el.type === "divider") {
    return {
      ...base,
      width: `${el.width ?? 320}px`,
      height: `${el.height ?? 2}px`,
      color: el.color || "#000000",
      "background-color": resolveBackground(el.backgroundColor, "#cbd5e1"),
      ...(el.borderWidth != null && optionalBorder(el, 0, "#cbd5e1")),
      ...(el.borderRadius != null && { "border-radius": `${el.borderRadius}px` }),
      "font-family": "Arial, Helvetica, sans-serif",
      "font-size": `${el.fontSize ?? 14}px`,
      "line-height": "1.5",
      ...effects,
    };
  }

  const isButton = el.type === "button";
  const isHeading = el.type === "heading";
  return {
    ...base,
    padding: resolvePadding(el.padding, isButton ? "8px 16px" : "5px"),
    color: el.color,
    "font-family": resolveFontFamily(el.fontFamily),
    "font-size": `${el.fontSize}px`,
    "font-weight": resolveFontWeight(el.fontWeight, isHeading ? "700" : "400"),
    "line-height": resolveLineHeight(el.lineHeight, isHeading ? "1.2" : "1.5"),
    "letter-spacing": resolveLetterSpacing(el.letterSpacing),
    "text-align": resolveTextAlign(el.textAlign, isButton ? "center" : "left"),
    ...(isButton
      ? {
          "background-color": resolveBackground(el.backgroundColor, "#333333"),
          ...optionalBorder(el, 1, "#555555"),
          "border-radius": `${el.borderRadius ?? 4}px`,
        }
      : {
          ...(el.backgroundColor && { "background-color": resolveBackground(el.backgroundColor, "transparent") }),
          ...optionalBorder(el, undefined, undefined),
          ...(el.borderRadius != null && { "border-radius": `${el.borderRadius}px` }),
        }),
    ...effects,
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
