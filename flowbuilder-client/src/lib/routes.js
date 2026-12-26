// Mirrors the backend rule: flat, lowercase paths, one exported HTML file each.
export function normalizeRoute(input) {
  const path = input.trim().toLowerCase();
  return path.startsWith("/") ? path : `/${path}`;
}

export function getRouteError(path, routes) {
  if (path === "/") return "Enter a name, such as /about.";
  if (!/^\/[a-z0-9_-]+$/.test(path)) return "Use letters, numbers, - or _ only.";
  if (path === "/index") return "/index is reserved for the home page.";
  if (Object.hasOwn(routes, path)) return "That route already exists.";
  return null;
}

export function getRenameRouteError(input, oldRoute, routes) {
  const trimmed = input.trim();
  if (!trimmed.startsWith("/")) return "Path must start with /.";
  if (/\s/.test(trimmed)) return "Spaces are not allowed.";
  const path = trimmed.toLowerCase();
  if (path === oldRoute) return null;
  return getRouteError(path, routes);
}

function rewriteLinkUrl(linkUrl, oldRoute, newRoute) {
  const link = (linkUrl || "").trim();
  if (!link || link.startsWith("//")) return linkUrl;
  if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(link)) return linkUrl;
  const match = link.match(/^([^?#]*)(.*)$/s);
  if (!match) return linkUrl;
  const [, path, suffix] = match;
  if (!path) return linkUrl;
  if (!path.startsWith("/") && path.includes("/")) return linkUrl;
  const normalized = `/${path.replace(/^\/|\/$/g, "").toLowerCase()}`;
  return normalized === oldRoute ? `${newRoute}${suffix}` : linkUrl;
}

export function renameRoute(routes, oldRoute, newRoute) {
  if (oldRoute === "/" || !Object.hasOwn(routes, oldRoute) || oldRoute === newRoute) return routes;
  return Object.fromEntries(
    Object.entries(routes).map(([route, elements]) => [
      route === oldRoute ? newRoute : route,
      elements.map((el) => {
        const nextLink = rewriteLinkUrl(el.linkUrl, oldRoute, newRoute);
        return nextLink === el.linkUrl ? el : { ...el, linkUrl: nextLink };
      }),
    ]),
  );
}

export function deleteRoute(routes, route) {
  if (route === "/" || !Object.hasOwn(routes, route)) return routes;
  return Object.fromEntries(Object.entries(routes).filter(([key]) => key !== route));
}
