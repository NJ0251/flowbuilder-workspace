const makeId = (index) => `el_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}`;

const estimateHeight = (el) => {
  if (el.height != null) return el.height;
  if (el.type === "button") return 48;
  if (el.type === "heading") return Math.ceil((el.fontSize || 20) * 1.4) + 10;
  return Math.ceil((el.fontSize || 20) * 1.5) + 10;
};

export const SECTION_PRESETS = [
  {
    id: "navbar",
    label: "Navbar",
    icon: "fa-bars",
    height: 70,
    build: () => [
      {
        type: "box",
        x: 0,
        y: 0,
        width: 1000,
        height: 70,
        backgroundColor: "#ffffff",
        borderWidth: 1,
        borderColor: "#e2e8f0",
        borderRadius: 0,
        content: "",
        color: "#0f172a",
        fontSize: 16,
        linkUrl: "",
      },
      {
        type: "heading",
        x: 40,
        y: 20,
        content: "BrandName",
        color: "#0f172a",
        fontSize: 22,
        fontWeight: "700",
        linkUrl: "/",
      },
      {
        type: "paragraph",
        x: 680,
        y: 22,
        content: "Home",
        color: "#475569",
        fontSize: 15,
        linkUrl: "/",
      },
      {
        type: "paragraph",
        x: 750,
        y: 22,
        content: "About",
        color: "#475569",
        fontSize: 15,
        linkUrl: "/about",
      },
      {
        type: "button",
        x: 840,
        y: 15,
        content: "Get Started",
        color: "#ffffff",
        backgroundColor: "#1d4ed8",
        borderWidth: 0,
        borderRadius: 6,
        fontSize: 14,
        fontWeight: "600",
        padding: 10,
        linkUrl: "",
      },
    ],
  },
  {
    id: "hero",
    label: "Hero Banner",
    icon: "fa-star",
    height: 360,
    build: () => [
      {
        type: "box",
        x: 40,
        y: 0,
        width: 920,
        height: 360,
        backgroundColor: "#f1f5f9",
        borderWidth: 1,
        borderColor: "#e2e8f0",
        borderRadius: 16,
        content: "",
        color: "#0f172a",
        fontSize: 16,
        linkUrl: "",
      },
      {
        type: "heading",
        x: 140,
        y: 80,
        width: 720,
        content: "Build modern websites visually",
        color: "#0f172a",
        fontSize: 44,
        fontWeight: "800",
        textAlign: "center",
        lineHeight: 1.15,
        linkUrl: "",
      },
      {
        type: "paragraph",
        x: 220,
        y: 180,
        width: 560,
        content: "Drag sections onto the canvas, customize typography and colors, and export clean HTML in one click.",
        color: "#475569",
        fontSize: 18,
        textAlign: "center",
        lineHeight: 1.6,
        linkUrl: "",
      },
      {
        type: "button",
        x: 410,
        y: 260,
        width: 180,
        height: 48,
        content: "Start Building",
        color: "#ffffff",
        backgroundColor: "#1d4ed8",
        borderWidth: 0,
        borderRadius: 8,
        fontSize: 16,
        fontWeight: "600",
        textAlign: "center",
        padding: 12,
        boxShadow: "sm",
        linkUrl: "",
      },
    ],
  },
  {
    id: "cards",
    label: "3-Card Grid",
    icon: "fa-table-cells-large",
    height: 220,
    build: () => {
      const cards = [
        { title: "Fast Editing", text: "Arrange layouts directly on a snapping visual canvas." },
        { title: "Full Styling", text: "Tune typography, shadows, spacing, and page themes." },
        { title: "Clean Export", text: "Download lightweight HTML files ready to host anywhere." },
      ];
      return cards.flatMap((card, idx) => {
        const x = 40 + idx * 320;
        return [
          {
            type: "box",
            x,
            y: 0,
            width: 280,
            height: 220,
            backgroundColor: "#ffffff",
            borderWidth: 1,
            borderColor: "#e2e8f0",
            borderRadius: 12,
            boxShadow: "sm",
            content: "",
            color: "#0f172a",
            fontSize: 16,
            linkUrl: "",
          },
          {
            type: "heading",
            x: x + 20,
            y: 30,
            width: 240,
            content: card.title,
            color: "#0f172a",
            fontSize: 20,
            fontWeight: "700",
            linkUrl: "",
          },
          {
            type: "paragraph",
            x: x + 20,
            y: 80,
            width: 240,
            content: card.text,
            color: "#64748b",
            fontSize: 15,
            lineHeight: 1.5,
            linkUrl: "",
          },
        ];
      });
    },
  },
  {
    id: "footer",
    label: "Footer",
    icon: "fa-window-minimize",
    height: 140,
    build: () => [
      {
        type: "box",
        x: 0,
        y: 0,
        width: 1000,
        height: 140,
        backgroundColor: "#0f172a",
        borderWidth: 0,
        borderColor: "#0f172a",
        borderRadius: 0,
        content: "",
        color: "#f8fafc",
        fontSize: 14,
        linkUrl: "",
      },
      {
        type: "divider",
        x: 40,
        y: 80,
        width: 920,
        height: 1,
        backgroundColor: "#334155",
        content: "",
        color: "#f8fafc",
        fontSize: 14,
        linkUrl: "",
      },
      {
        type: "heading",
        x: 40,
        y: 25,
        content: "FlowBuilder",
        color: "#f8fafc",
        fontSize: 20,
        fontWeight: "700",
        linkUrl: "/",
      },
      {
        type: "paragraph",
        x: 40,
        y: 95,
        content: "© 2026 FlowBuilder. All rights reserved.",
        color: "#94a3b8",
        fontSize: 13,
        linkUrl: "",
      },
    ],
  },
];

export function instantiateSection(presetId, existingElements = [], currentPageHeight = 1500) {
  const preset = SECTION_PRESETS.find((p) => p.id === presetId);
  if (!preset) return { elements: [], nextHeight: currentPageHeight };

  let startY = preset.id === "navbar" ? 0 : 20;
  if (existingElements.length > 0) {
    const maxBottom = Math.max(...existingElements.map((el) => el.y + estimateHeight(el)));
    startY = Math.ceil((maxBottom + 20) / 10) * 10;
  }

  const elements = preset.build().map((el, index) => ({
    ...el,
    id: makeId(index),
    y: el.y + startY,
  }));

  const neededHeight = Math.ceil((startY + preset.height + 40) / 10) * 10;
  return {
    elements,
    nextHeight: Math.max(currentPageHeight, neededHeight),
  };
}
