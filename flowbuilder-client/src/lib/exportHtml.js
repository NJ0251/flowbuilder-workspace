import { getElementStyle, getPageStyle, GOOGLE_FONTS_URL, PAGE_WIDTH, resolveImageSrc, resolveObjectFit } from "./elementStyle";

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ESCAPES[char]);

export const routeToFilename = (route) => (route === "/" ? "index.html" : `${route.slice(1)}.html`);

// "/about" -> "about.html", "example.com" -> "https://example.com".
// Returns null when there is no link, or for script-running schemes such as "javascript:".
export function resolveHref(linkUrl, routes) {
  const link = (linkUrl || "").trim();
  if (!link) return null;
  if (link.startsWith("//")) return `https:${link}`;

  const [, path, suffix] = link.match(/^([^?#]*)(.*)$/s);
  const route = `/${path.replace(/^\/|\/$/g, "").toLowerCase()}`;
  if (path && (path.startsWith("/") || Object.hasOwn(routes, route))) return routeToFilename(route) + suffix;

  if (/^(https?:|mailto:|tel:|#)/i.test(link)) return link;
  if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(link)) return null;
  return `https://${link}`;
}

function renderElement(el, routes) {
  const style = escapeHtml(
    Object.entries(getElementStyle(el))
      .map(([key, value]) => `${key}: ${value}`)
      .join("; "),
  );
  const text = escapeHtml(el.content);
  const resolved = resolveHref(el.linkUrl, routes);
  const href = resolved && escapeHtml(resolved);

  if (el.type === "box") {
    return href ? `<a href="${href}" style="${style}"></a>` : `<div style="${style}"></div>`;
  }
  if (el.type === "divider") {
    return `<div style="${style}"></div>`;
  }
  if (el.type === "input") {
    const placeholder = escapeHtml(el.placeholder || "");
    return `<input type="text" placeholder="${placeholder}" style="${style}" />`;
  }
  if (el.type === "image") {
    const safeSrc = resolveImageSrc(el.imageUrl);
    if (!safeSrc) return `<div style="${style}">Image placeholder</div>`;
    const alt = escapeHtml(el.altText || "");
    if (!href) return `<img src="${escapeHtml(safeSrc)}" alt="${alt}" style="${style}" />`;
    const innerStyle = escapeHtml(
      `width: 100%; height: 100%; display: block; object-fit: ${resolveObjectFit(el.objectFit)}; border-radius: ${el.borderRadius ?? 0}px`,
    );
    return `<a href="${href}" style="${style}"><img src="${escapeHtml(safeSrc)}" alt="${alt}" style="${innerStyle}" /></a>`;
  }
  if (el.type === "button") {
    const buttonStyle = `${style}; cursor: pointer`;
    return href
      ? `<a href="${href}" style="${buttonStyle}">${text}</a>`
      : `<button type="button" style="${buttonStyle}">${text}</button>`;
  }
  const tag = el.type === "heading" ? "h1" : "p";
  return `<${tag} style="${style}">${href ? `<a href="${href}">${text}</a>` : text}</${tag}>`;
}

export function generatePageHtml(siteData, route) {
  const elements = (siteData.routes[route] || []).filter((el) => !el.hidden);
  const pageStyle = getPageStyle(siteData, route);
  const bg = escapeHtml(pageStyle.backgroundColor);
  const body = elements.map((el) => `    ${renderElement(el, siteData.routes)}\n`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(siteData.projectName)}</title>
  <link rel="stylesheet" href="${escapeHtml(GOOGLE_FONTS_URL)}">
  <style>
    body { margin: 0; background-color: ${bg}; }
    a { color: inherit; text-decoration: none; }
    .page { position: relative; width: ${PAGE_WIDTH}px; height: ${pageStyle.height}px; margin: 0 auto; background-color: ${bg}; }
  </style>
</head>
<body>
  <main class="page">
${body}  </main>
</body>
</html>
`;
}

export function getZipFilename(projectName) {
  const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${slug || "site"}.zip`;
}
