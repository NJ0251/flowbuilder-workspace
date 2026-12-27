import { blogTemplate } from "./blog";
import { dashboardTemplate } from "./dashboard";
import { ecommerceTemplate } from "./ecommerce";
import { musicAppTemplate } from "./musicApp";
import { portfolioTemplate } from "./portfolio";
import { restaurantTemplate } from "./restaurant";
import { saasLandingTemplate } from "./saasLanding";

const blankTemplate = {
  id: "blank-canvas",
  name: "Blank Canvas",
  category: "Starter",
  description: "Start fresh with an empty home page and build freely with primitives or section presets.",
  pageStyles: {},
  routes: { "/": [] },
};

export const TEMPLATES = [
  blankTemplate,
  ecommerceTemplate,
  musicAppTemplate,
  saasLandingTemplate,
  portfolioTemplate,
  dashboardTemplate,
  blogTemplate,
  restaurantTemplate,
];

export const TEMPLATE_CATEGORIES = ["All", ...new Set(TEMPLATES.map((t) => t.category))];

export function instantiateTemplate(templateId) {
  const template = TEMPLATES.find((t) => t.id === templateId);
  if (!template) return null;

  const stamp = Date.now();
  let seq = 0;
  const routes = {};
  for (const [route, elements] of Object.entries(template.routes)) {
    routes[route] = elements.map((el) => ({
      ...el,
      id: `el_${stamp}_${seq++}_${Math.random().toString(36).slice(2, 6)}`,
    }));
  }

  const pageStyles = {};
  for (const [route, style] of Object.entries(template.pageStyles || {})) {
    pageStyles[route] = { ...style };
  }

  return {
    projectName: template.id === "blank-canvas" ? "Untitled Project" : template.name,
    routes,
    pageStyles,
  };
}
