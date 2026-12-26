// Resolves clicks inside the live preview iframe against the project's routes.
export function resolvePreviewLink(rawHref, routes) {
  const href = String(rawHref || "").trim();
  if (!href) return { kind: "ignore" };
  if (href.startsWith("#")) return { kind: "anchor", href };
  if (/^(https?:|mailto:|tel:)/i.test(href)) return { kind: "external", href };
  if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(href)) return { kind: "ignore" };

  const match = href.match(/^([^?#]*)/);
  const pathPart = (match?.[1] || "").trim().toLowerCase();
  if (!pathPart) return { kind: "ignore" };

  const normalized =
    pathPart === "/" || pathPart === "index.html" || pathPart === "/index.html"
      ? "/"
      : `/${pathPart.replace(/^\//, "").replace(/\.html$/, "").replace(/\/$/, "")}`;

  if (Object.hasOwn(routes || {}, normalized)) {
    return { kind: "route", route: normalized };
  }
  return { kind: "ignore" };
}
