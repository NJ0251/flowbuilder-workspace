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
