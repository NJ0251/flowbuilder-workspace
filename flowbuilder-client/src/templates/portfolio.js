import { ARTWORK } from "./artwork";

const folioNav = () => [
  {
    type: "box", x: 0, y: 0, width: 1000, height: 72,
    backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 0, content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
  },
  { type: "heading", x: 40, y: 20, content: "Folio.", color: "#0f172a", fontSize: 24, fontFamily: "playfair", fontWeight: "800", linkUrl: "/" },
  { type: "paragraph", x: 660, y: 24, content: "About", color: "#475569", fontSize: 14, fontWeight: "600", linkUrl: "/" },
  { type: "paragraph", x: 740, y: 24, content: "Work", color: "#475569", fontSize: 14, fontWeight: "600", linkUrl: "/projects" },
  {
    type: "button", x: 820, y: 17, width: 140, height: 38, content: "Contact",
    color: "#ffffff", backgroundColor: "#0f172a", borderWidth: 0, borderRadius: 20, fontSize: 14, fontWeight: "600", linkUrl: "/contact",
  },
];

const folioFooter = (y) => [
  { type: "divider", x: 40, y, width: 920, height: 1, backgroundColor: "#e2e8f0", content: "", color: "#000000", fontSize: 14, linkUrl: "" },
  { type: "paragraph", x: 40, y: y + 24, content: "© 2026 Alex Rivera — Product Designer & Frontend Engineer", color: "#64748b", fontSize: 13, linkUrl: "" },
  { type: "paragraph", x: 780, y: y + 24, content: "Work", color: "#0f172a", fontSize: 13, fontWeight: "600", linkUrl: "/projects" },
  { type: "paragraph", x: 850, y: y + 24, content: "Contact", color: "#0f172a", fontSize: 13, fontWeight: "600", linkUrl: "/contact" },
];

const projects = [
  { title: "Nebula Design System", tag: "UI Architecture · 2026", desc: "Tokenized component library serving 14 web apps.", img: ARTWORK.folioWork1 },
  { title: "Verdant Climate App", tag: "Product Design · 2025", desc: "Carbon tracking dashboard built for operations teams.", img: ARTWORK.folioWork2 },
  { title: "Kiosk POS Experience", tag: "Frontend Lead · 2025", desc: "Sub-second touchscreen checkout flow for retail.", img: ARTWORK.folioWork3 },
];

export const portfolioTemplate = {
  id: "folio-portfolio",
  name: "Folio Portfolio",
  category: "Portfolio",
  description: "Minimalist personal portfolio & resume with case-study showcase, skills strip, and contact page.",
  pageStyles: {
    "/": { backgroundColor: "#fafaf9", height: 1120 },
    "/projects": { backgroundColor: "#fafaf9", height: 1020 },
    "/contact": { backgroundColor: "#fafaf9", height: 840 },
  },
  routes: {
    "/": [
      ...folioNav(),
      { type: "paragraph", x: 40, y: 126, content: "PRODUCT DESIGNER & FRONTEND ENGINEER", color: "#0f766e", fontSize: 12, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
      { type: "heading", x: 40, y: 156, width: 760, content: "Crafting calm, resilient digital products for ambitious teams.", color: "#0f172a", fontSize: 48, fontFamily: "playfair", fontWeight: "700", lineHeight: 1.15, linkUrl: "" },
      { type: "paragraph", x: 40, y: 312, width: 580, content: "I partner with startups to turn complex workflows into intuitive interfaces, clean React systems, and measurable user outcomes.", color: "#475569", fontSize: 17, lineHeight: 1.6, linkUrl: "" },
      {
        type: "button", x: 40, y: 400, width: 170, height: 46, content: "View Selected Work",
        color: "#ffffff", backgroundColor: "#0f172a", borderWidth: 0, borderRadius: 8, fontSize: 14, fontWeight: "600", linkUrl: "/projects",
      },
      {
        type: "button", x: 226, y: 400, width: 150, height: 46, content: "Get in Touch",
        color: "#0f172a", backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, fontSize: 14, fontWeight: "600", linkUrl: "/contact",
      },

      { type: "heading", x: 40, y: 500, content: "Selected Work", color: "#0f172a", fontSize: 26, fontFamily: "playfair", fontWeight: "700", linkUrl: "" },
      { type: "paragraph", x: 840, y: 508, content: "All projects →", color: "#0f766e", fontSize: 14, fontWeight: "600", linkUrl: "/projects" },

      ...projects.flatMap((p, idx) => {
        const x = 40 + idx * 316;
        return [
          {
            type: "box", x, y: 554, width: 288, height: 312,
            backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e7e5e4", borderRadius: 12, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "/projects",
          },
          {
            type: "image", x: x + 12, y: 566, width: 264, height: 168, imageUrl: p.img, altText: p.title,
            objectFit: "cover", borderRadius: 8, content: "", color: "#64748b", fontSize: 12, linkUrl: "/projects",
          },
          { type: "heading", x: x + 14, y: 748, width: 260, content: p.title, color: "#0f172a", fontSize: 17, fontWeight: "700", linkUrl: "/projects" },
          { type: "paragraph", x: x + 14, y: 780, width: 260, content: p.tag, color: "#0f766e", fontSize: 12, fontWeight: "600", linkUrl: "" },
          { type: "paragraph", x: x + 14, y: 806, width: 260, content: p.desc, color: "#64748b", fontSize: 13, lineHeight: 1.45, linkUrl: "" },
        ];
      }),

      // Skills / experience strip
      {
        type: "box", x: 40, y: 906, width: 920, height: 100,
        backgroundColor: "#0f172a", borderWidth: 0, borderRadius: 12, content: "", color: "#ffffff", fontSize: 14, linkUrl: "",
      },
      { type: "paragraph", x: 70, y: 928, content: "CORE CAPABILITIES", color: "#5eead4", fontSize: 11, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
      { type: "heading", x: 70, y: 952, width: 860, content: "React · TypeScript · Design Systems · Figma · Node.js · Accessibility", color: "#f8fafc", fontSize: 18, fontWeight: "600", linkUrl: "" },
      ...folioFooter(1040),
    ],

    "/projects": [
      ...folioNav(),
      { type: "heading", x: 40, y: 116, content: "Case Studies", color: "#0f172a", fontSize: 38, fontFamily: "playfair", fontWeight: "700", linkUrl: "" },
      { type: "paragraph", x: 40, y: 168, content: "A closer look at shipped design systems, dashboards, and web applications.", color: "#475569", fontSize: 16, linkUrl: "" },
      ...projects.flatMap((p, idx) => {
        const y = 224 + idx * 212;
        return [
          {
            type: "box", x: 40, y, width: 920, height: 190,
            backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e7e5e4", borderRadius: 14, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
          },
          {
            type: "image", x: 60, y: y + 18, width: 240, height: 154, imageUrl: p.img, altText: p.title,
            objectFit: "cover", borderRadius: 8, content: "", color: "#64748b", fontSize: 12, linkUrl: "",
          },
          { type: "paragraph", x: 332, y: y + 28, content: p.tag, color: "#0f766e", fontSize: 12, fontWeight: "700", linkUrl: "" },
          { type: "heading", x: 332, y: y + 54, content: p.title, color: "#0f172a", fontSize: 24, fontFamily: "playfair", fontWeight: "700", linkUrl: "" },
          { type: "paragraph", x: 332, y: y + 96, width: 460, content: `${p.desc} Led discovery, component architecture, and production rollout.`, color: "#475569", fontSize: 14, lineHeight: 1.55, linkUrl: "" },
          {
            type: "button", x: 804, y: y + 72, width: 130, height: 42, content: "Discuss Work",
            color: "#ffffff", backgroundColor: "#0f172a", borderWidth: 0, borderRadius: 8, fontSize: 13, fontWeight: "600", linkUrl: "/contact",
          },
        ];
      }),
      ...folioFooter(910),
    ],

    "/contact": [
      ...folioNav(),
      {
        type: "box", x: 40, y: 126, width: 340, height: 420,
        backgroundColor: "#0f172a", borderWidth: 0, borderRadius: 16, content: "", color: "#ffffff", fontSize: 14, linkUrl: "",
      },
      { type: "paragraph", x: 72, y: 164, content: "AVAILABILITY", color: "#5eead4", fontSize: 11, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
      { type: "heading", x: 72, y: 196, width: 276, content: "Open for freelance & advisory work.", color: "#ffffff", fontSize: 28, fontFamily: "playfair", fontWeight: "700", lineHeight: 1.2, linkUrl: "" },
      { type: "paragraph", x: 72, y: 316, width: 276, content: "Based in Berlin, collaborating with teams worldwide across Europe and North America.", color: "#cbd5e1", fontSize: 14, lineHeight: 1.6, linkUrl: "" },
      { type: "paragraph", x: 72, y: 420, content: "hello@folio-example.com", color: "#5eead4", fontSize: 14, fontWeight: "600", linkUrl: "mailto:hello@folio-example.com" },
      { type: "paragraph", x: 72, y: 454, content: "GitHub · LinkedIn · Resume PDF", color: "#94a3b8", fontSize: 13, linkUrl: "/" },

      {
        type: "box", x: 412, y: 126, width: 548, height: 420,
        backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e7e5e4", borderRadius: 16, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
      },
      { type: "heading", x: 448, y: 162, content: "Send a message", color: "#0f172a", fontSize: 24, fontFamily: "playfair", fontWeight: "700", linkUrl: "" },
      {
        type: "input", x: 448, y: 218, width: 476, height: 44, placeholder: "Your name",
        backgroundColor: "#fafaf9", color: "#0f172a", borderColor: "#cbd5e1", borderRadius: 8, fontSize: 14, content: "", linkUrl: "",
      },
      {
        type: "input", x: 448, y: 278, width: 476, height: 44, placeholder: "Your email address",
        backgroundColor: "#fafaf9", color: "#0f172a", borderColor: "#cbd5e1", borderRadius: 8, fontSize: 14, content: "", linkUrl: "",
      },
      {
        type: "input", x: 448, y: 338, width: 476, height: 108, placeholder: "Tell me about your project...",
        backgroundColor: "#fafaf9", color: "#0f172a", borderColor: "#cbd5e1", borderRadius: 8, fontSize: 14, content: "", linkUrl: "",
      },
      {
        type: "button", x: 448, y: 468, width: 180, height: 46, content: "Send Message",
        color: "#ffffff", backgroundColor: "#0f766e", borderWidth: 0, borderRadius: 8, fontSize: 14, fontWeight: "700", linkUrl: "/",
      },
      ...folioFooter(690),
    ],
  },
};
