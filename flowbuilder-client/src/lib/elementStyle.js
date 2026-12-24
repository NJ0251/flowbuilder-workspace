// Single source of truth for how elements look, shared by the canvas and the HTML export.
export const PAGE_WIDTH = 1000;
export const PAGE_HEIGHT = 1500;

export function getElementStyle(el) {
  const isButton = el.type === "button";
  const isHeading = el.type === "heading";
  return {
    position: "absolute",
    left: `${el.x}px`,
    top: `${el.y}px`,
    margin: "0",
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
