import { ARTWORK } from "./artwork";

const chronicleNav = () => [
  {
    type: "box", x: 0, y: 0, width: 1000, height: 76,
    backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e7e5e4", borderRadius: 0, content: "", color: "#1c1917", fontSize: 14, linkUrl: "",
  },
  { type: "heading", x: 40, y: 20, content: "Chronicle", color: "#1c1917", fontSize: 28, fontFamily: "merriweather", fontWeight: "900", linkUrl: "/" },
  { type: "paragraph", x: 640, y: 26, content: "Latest", color: "#57534e", fontSize: 14, fontWeight: "600", linkUrl: "/" },
  { type: "paragraph", x: 720, y: 26, content: "Essays", color: "#57534e", fontSize: 14, fontWeight: "600", linkUrl: "/article" },
  {
    type: "button", x: 812, y: 19, width: 148, height: 38, content: "Subscribe",
    color: "#ffffff", backgroundColor: "#b91c1c", borderWidth: 0, borderRadius: 6, fontSize: 14, fontWeight: "600", linkUrl: "/subscribe",
  },
];

const chronicleFooter = (y) => [
  {
    type: "box", x: 0, y, width: 1000, height: 112,
    backgroundColor: "#1c1917", borderWidth: 0, borderRadius: 0, content: "", color: "#a8a29e", fontSize: 13, linkUrl: "",
  },
  { type: "heading", x: 40, y: y + 26, content: "Chronicle", color: "#fafaf9", fontSize: 20, fontFamily: "merriweather", fontWeight: "700", linkUrl: "/" },
  { type: "paragraph", x: 40, y: y + 62, content: "Independent journalism on design, engineering, and culture.", color: "#a8a29e", fontSize: 13, linkUrl: "" },
  { type: "paragraph", x: 810, y: y + 40, content: "Subscribe →", color: "#fca5a5", fontSize: 14, fontWeight: "600", linkUrl: "/subscribe" },
];

const stories = [
  { title: "The Return of Calm Software", meta: "Design · 6 min read", img: ARTWORK.blogCard1 },
  { title: "Inside Browser Rendering Engines", meta: "Engineering · 9 min read", img: ARTWORK.blogCard2 },
  { title: "Why Small Teams Ship Faster", meta: "Culture · 5 min read", img: ARTWORK.blogCard3 },
];

export const blogTemplate = {
  id: "chronicle-blog",
  name: "Chronicle Magazine",
  category: "Blog & Media",
  description: "Editorial blog & magazine featuring masthead, hero story, 3-column article grid, reading column, and newsletter page.",
  pageStyles: {
    "/": { backgroundColor: "#ffffff", height: 1080 },
    "/article": { backgroundColor: "#ffffff", height: 1060 },
    "/subscribe": { backgroundColor: "#fafaf9", height: 820 },
  },
  routes: {
    "/": [
      ...chronicleNav(),
      // Featured story card
      {
        type: "box", x: 40, y: 112, width: 920, height: 340,
        backgroundColor: "#fafaf9", borderWidth: 1, borderColor: "#e7e5e4", borderRadius: 16, boxShadow: "sm", content: "", color: "#1c1917", fontSize: 14, linkUrl: "",
      },
      { type: "paragraph", x: 74, y: 148, content: "FEATURED ESSAY", color: "#b91c1c", fontSize: 11, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
      { type: "heading", x: 74, y: 176, width: 410, content: "Designing Tools People Love to Use Every Day", color: "#1c1917", fontSize: 34, fontFamily: "merriweather", fontWeight: "700", lineHeight: 1.2, linkUrl: "/article" },
      { type: "paragraph", x: 74, y: 312, width: 400, content: "How speed, visual clarity, and restraint define the next generation of creative web software.", color: "#57534e", fontSize: 15, lineHeight: 1.6, linkUrl: "" },
      {
        type: "button", x: 74, y: 382, width: 160, height: 42, content: "Read Story",
        color: "#ffffff", backgroundColor: "#1c1917", borderWidth: 0, borderRadius: 6, fontSize: 14, fontWeight: "600", linkUrl: "/article",
      },
      {
        type: "image", x: 500, y: 142, width: 440, height: 280, imageUrl: ARTWORK.blogHero, altText: "Featured essay illustration",
        objectFit: "cover", borderRadius: 12, content: "", color: "#64748b", fontSize: 12, linkUrl: "/article",
      },

      { type: "heading", x: 40, y: 494, content: "Recent Articles", color: "#1c1917", fontSize: 24, fontFamily: "merriweather", fontWeight: "700", linkUrl: "" },
      ...stories.flatMap((s, idx) => {
        const x = 40 + idx * 316;
        return [
          {
            type: "box", x, y: 548, width: 288, height: 320,
            backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e7e5e4", borderRadius: 12, boxShadow: "sm", content: "", color: "#1c1917", fontSize: 14, linkUrl: "/article",
          },
          {
            type: "image", x: x + 12, y: 560, width: 264, height: 156, imageUrl: s.img, altText: s.title,
            objectFit: "cover", borderRadius: 8, content: "", color: "#64748b", fontSize: 12, linkUrl: "/article",
          },
          { type: "paragraph", x: x + 14, y: 730, content: s.meta, color: "#b91c1c", fontSize: 12, fontWeight: "700", linkUrl: "" },
          { type: "heading", x: x + 14, y: 758, width: 260, content: s.title, color: "#1c1917", fontSize: 18, fontFamily: "merriweather", fontWeight: "700", linkUrl: "/article" },
          { type: "paragraph", x: x + 14, y: 822, content: "Read article →", color: "#1c1917", fontSize: 13, fontWeight: "600", linkUrl: "/article" },
        ];
      }),
      ...chronicleFooter(968),
    ],

    "/article": [
      ...chronicleNav(),
      { type: "paragraph", x: 180, y: 102, content: "← Back to Latest", color: "#b91c1c", fontSize: 13, fontWeight: "600", linkUrl: "/" },
      { type: "heading", x: 180, y: 132, width: 640, content: "Designing Tools People Love to Use Every Day", color: "#1c1917", fontSize: 38, fontFamily: "merriweather", fontWeight: "900", lineHeight: 1.2, linkUrl: "" },
      { type: "paragraph", x: 180, y: 242, content: "By Clara Novak · December 27, 2026 · 7 min read", color: "#78716c", fontSize: 14, linkUrl: "" },
      {
        type: "image", x: 180, y: 280, width: 640, height: 280, imageUrl: ARTWORK.blogHero, altText: "Article cover",
        objectFit: "cover", borderRadius: 12, content: "", color: "#64748b", fontSize: 12, linkUrl: "",
      },
      { type: "paragraph", x: 180, y: 590, width: 640, content: "Great creative software gets out of your way. Every millisecond saved on dragging, snapping, or undoing compounds into hours of uninterrupted flow.", color: "#292524", fontSize: 17, fontFamily: "lora", lineHeight: 1.75, linkUrl: "" },
      { type: "paragraph", x: 180, y: 696, width: 640, content: "When typography, spacing, and hierarchy are treated as first-class primitives, beginners build cleaner layouts and experts move faster without fighting rigid templates.", color: "#292524", fontSize: 17, fontFamily: "lora", lineHeight: 1.75, linkUrl: "" },
      {
        type: "button", x: 180, y: 820, width: 220, height: 44, content: "Subscribe to Chronicle",
        color: "#ffffff", backgroundColor: "#b91c1c", borderWidth: 0, borderRadius: 6, fontSize: 14, fontWeight: "600", linkUrl: "/subscribe",
      },
      ...chronicleFooter(948),
    ],

    "/subscribe": [
      ...chronicleNav(),
      { type: "heading", x: 160, y: 124, width: 680, content: "Weekly essays delivered to your inbox.", color: "#1c1917", fontSize: 36, fontFamily: "merriweather", fontWeight: "900", textAlign: "center", linkUrl: "" },
      { type: "paragraph", x: 220, y: 186, width: 560, content: "Join 42,000 designers and engineers reading Chronicle every Sunday morning.", color: "#57534e", fontSize: 16, textAlign: "center", linkUrl: "" },
      {
        type: "box", x: 240, y: 256, width: 520, height: 320,
        backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e7e5e4", borderRadius: 16, boxShadow: "md", content: "", color: "#1c1917", fontSize: 14, linkUrl: "",
      },
      { type: "heading", x: 280, y: 292, width: 440, content: "Free Newsletter", color: "#1c1917", fontSize: 22, fontFamily: "merriweather", fontWeight: "700", linkUrl: "" },
      { type: "paragraph", x: 280, y: 332, width: 440, content: "One deep-dive essay plus three curated links. Zero spam, unsubscribe anytime.", color: "#57534e", fontSize: 14, lineHeight: 1.6, linkUrl: "" },
      {
        type: "input", x: 280, y: 400, width: 440, height: 46, placeholder: "you@domain.com",
        backgroundColor: "#fafaf9", color: "#1c1917", borderColor: "#d6d3d1", borderRadius: 8, fontSize: 15, content: "", linkUrl: "",
      },
      {
        type: "button", x: 280, y: 466, width: 440, height: 46, content: "Join Free",
        color: "#ffffff", backgroundColor: "#b91c1c", borderWidth: 0, borderRadius: 8, fontSize: 15, fontWeight: "700", linkUrl: "/",
      },
      { type: "paragraph", x: 360, y: 616, width: 280, content: "← Back to Chronicle", color: "#1c1917", fontSize: 14, fontWeight: "600", textAlign: "center", linkUrl: "/" },
      ...chronicleFooter(708),
    ],
  },
};
