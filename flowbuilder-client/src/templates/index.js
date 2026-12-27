import { ecommerceTemplate } from "./ecommerce";
import { musicAppTemplate } from "./musicApp";
import { saasLandingTemplate } from "./saasLanding";

export const TEMPLATE_CATEGORIES = ["All", "Starter", "E-Commerce", "Music & Media", "SaaS & Business"];

const blankTemplate = {
  id: "blank-canvas",
  name: "Blank Canvas",
  category: "Starter",
  description: "Start fresh with an empty home page and build freely with primitives or section presets.",
  pageStyles: {},
  routes: { "/": [] },
};

export const TEMPLATES = [blankTemplate, ecommerceTemplate, musicAppTemplate, saasLandingTemplate];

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
