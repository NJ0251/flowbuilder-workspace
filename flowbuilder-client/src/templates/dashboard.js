import { ARTWORK } from "./artwork";

const opsSidebar = (active, height) => [
  {
    type: "box", x: 0, y: 0, width: 220, height,
    backgroundColor: "#0f172a", borderWidth: 0, borderRadius: 0, content: "", color: "#ffffff", fontSize: 14, linkUrl: "",
  },
  { type: "heading", x: 24, y: 24, content: "PulseOps", color: "#38bdf8", fontSize: 22, fontFamily: "inter", fontWeight: "800", linkUrl: "/" },
  { type: "paragraph", x: 24, y: 80, content: "Overview", color: active === "/" ? "#ffffff" : "#94a3b8", fontSize: 14, fontWeight: "600", linkUrl: "/" },
  { type: "paragraph", x: 24, y: 118, content: "Users", color: active === "/users" ? "#ffffff" : "#94a3b8", fontSize: 14, fontWeight: "600", linkUrl: "/users" },
  { type: "paragraph", x: 24, y: 156, content: "Settings", color: active === "/settings" ? "#ffffff" : "#94a3b8", fontSize: 14, fontWeight: "600", linkUrl: "/settings" },
  { type: "divider", x: 24, y: 204, width: 172, height: 1, backgroundColor: "#1e293b", content: "", color: "#000000", fontSize: 14, linkUrl: "" },
  { type: "paragraph", x: 24, y: 228, content: "WORKSPACE", color: "#64748b", fontSize: 11, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
  { type: "paragraph", x: 24, y: 258, content: "Production US-East", color: "#cbd5e1", fontSize: 13, linkUrl: "/" },
  { type: "paragraph", x: 24, y: 288, content: "Billing: Pro Plan", color: "#38bdf8", fontSize: 13, linkUrl: "/settings" },
];

const opsHeader = (title) => [
  {
    type: "box", x: 220, y: 0, width: 780, height: 68,
    backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 0, content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
  },
  { type: "heading", x: 248, y: 19, content: title, color: "#0f172a", fontSize: 21, fontFamily: "inter", fontWeight: "700", linkUrl: "" },
  {
    type: "input", x: 640, y: 16, width: 220, height: 36, placeholder: "Search metrics, users...",
    backgroundColor: "#f8fafc", color: "#0f172a", borderColor: "#cbd5e1", borderRadius: 8, fontSize: 13, content: "", linkUrl: "",
  },
  {
    type: "button", x: 876, y: 16, width: 96, height: 36, content: "Invite",
    color: "#ffffff", backgroundColor: "#2563eb", borderWidth: 0, borderRadius: 8, fontSize: 13, fontWeight: "600", linkUrl: "/users",
  },
];

export const dashboardTemplate = {
  id: "pulseops-dashboard",
  name: "PulseOps Dashboard",
  category: "Dashboard",
  description: "Analytics & admin portal with sidebar nav, KPI cards, revenue chart, user directory, and workspace settings.",
  pageStyles: {
    "/": { backgroundColor: "#f1f5f9", height: 920 },
    "/users": { backgroundColor: "#f1f5f9", height: 840 },
    "/settings": { backgroundColor: "#f1f5f9", height: 840 },
  },
  routes: {
    "/": [
      ...opsSidebar("/", 920),
      ...opsHeader("Overview"),
      ...[
        { label: "Monthly Revenue", val: "$84,210", delta: "+14.2%" },
        { label: "Active Users", val: "18,492", delta: "+8.6%" },
        { label: "Conversion", val: "4.82%", delta: "+0.9%" },
        { label: "API Uptime", val: "99.98%", delta: "Stable" },
      ].flatMap((kpi, idx) => {
        const x = 248 + idx * 184;
        return [
          {
            type: "box", x, y: 94, width: 170, height: 112,
            backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
          },
          { type: "paragraph", x: x + 16, y: 110, content: kpi.label, color: "#64748b", fontSize: 12, fontWeight: "600", linkUrl: "" },
          { type: "heading", x: x + 16, y: 136, content: kpi.val, color: "#0f172a", fontSize: 24, fontFamily: "inter", fontWeight: "800", linkUrl: "" },
          { type: "paragraph", x: x + 16, y: 172, content: kpi.delta, color: "#059669", fontSize: 12, fontWeight: "700", linkUrl: "" },
        ];
      }),

      {
        type: "box", x: 248, y: 230, width: 724, height: 296,
        backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
      },
      { type: "heading", x: 270, y: 250, content: "Revenue & Traffic Growth", color: "#0f172a", fontSize: 16, fontFamily: "inter", fontWeight: "700", linkUrl: "" },
      {
        type: "image", x: 270, y: 288, width: 680, height: 220, imageUrl: ARTWORK.opsChart, altText: "Revenue growth chart",
        objectFit: "cover", borderRadius: 10, content: "", color: "#64748b", fontSize: 12, linkUrl: "",
      },

      {
        type: "box", x: 248, y: 550, width: 724, height: 320,
        backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
      },
      { type: "heading", x: 270, y: 572, content: "Recent Transactions", color: "#0f172a", fontSize: 16, fontFamily: "inter", fontWeight: "700", linkUrl: "" },
      { type: "paragraph", x: 850, y: 574, content: "View users →", color: "#2563eb", fontSize: 13, fontWeight: "600", linkUrl: "/users" },
      ...[
        { name: "Acme Corp — Pro Annual", date: "Dec 26, 2026", amt: "$1,490.00" },
        { name: "Northstar Labs — Team", date: "Dec 25, 2026", amt: "$290.00" },
        { name: "Harbor Studio — Enterprise", date: "Dec 24, 2026", amt: "$4,200.00" },
        { name: "Pixel Forge — Starter", date: "Dec 23, 2026", amt: "$49.00" },
      ].flatMap((tx, idx) => {
        const y = 622 + idx * 58;
        return [
          { type: "divider", x: 270, y: y - 8, width: 680, height: 1, backgroundColor: "#f1f5f9", content: "", color: "#000000", fontSize: 14, linkUrl: "" },
          { type: "paragraph", x: 270, y: y + 6, content: tx.name, color: "#0f172a", fontSize: 14, fontWeight: "600", linkUrl: "" },
          { type: "paragraph", x: 640, y: y + 6, content: tx.date, color: "#64748b", fontSize: 13, linkUrl: "" },
          { type: "paragraph", x: 850, y: y + 6, content: tx.amt, color: "#059669", fontSize: 14, fontWeight: "700", linkUrl: "" },
        ];
      }),
    ],

    "/users": [
      ...opsSidebar("/users", 840),
      ...opsHeader("Team Directory"),
      {
        type: "box", x: 248, y: 94, width: 724, height: 640,
        backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
      },
      { type: "heading", x: 270, y: 118, content: "Members (4)", color: "#0f172a", fontSize: 18, fontFamily: "inter", fontWeight: "700", linkUrl: "" },
      {
        type: "button", x: 814, y: 110, width: 136, height: 38, content: "Invite Member",
        color: "#ffffff", backgroundColor: "#2563eb", borderWidth: 0, borderRadius: 8, fontSize: 13, fontWeight: "600", linkUrl: "/settings",
      },
      ...[
        { name: "Maya Patel", email: "maya@pulseops.io", role: "Owner" },
        { name: "Lucas Weber", email: "lucas@pulseops.io", role: "Admin" },
        { name: "Sora Tanaka", email: "sora@pulseops.io", role: "Editor" },
        { name: "Elena Rostova", email: "elena@pulseops.io", role: "Viewer" },
      ].flatMap((u, idx) => {
        const y = 184 + idx * 88;
        return [
          { type: "divider", x: 270, y: y - 10, width: 680, height: 1, backgroundColor: "#e2e8f0", content: "", color: "#000000", fontSize: 14, linkUrl: "" },
          { type: "heading", x: 270, y: y + 6, content: u.name, color: "#0f172a", fontSize: 16, fontWeight: "700", linkUrl: "" },
          { type: "paragraph", x: 270, y: y + 32, content: u.email, color: "#64748b", fontSize: 13, linkUrl: "" },
          {
            type: "box", x: 830, y: y + 16, width: 100, height: 28,
            backgroundColor: "#eff6ff", borderWidth: 1, borderColor: "#bfdbfe", borderRadius: 14, content: "", color: "#1d4ed8", fontSize: 12, linkUrl: "",
          },
          { type: "paragraph", x: 840, y: y + 19, width: 80, content: u.role, color: "#1d4ed8", fontSize: 12, fontWeight: "700", textAlign: "center", linkUrl: "" },
        ];
      }),
    ],

    "/settings": [
      ...opsSidebar("/settings", 840),
      ...opsHeader("Workspace Settings"),
      {
        type: "box", x: 248, y: 94, width: 724, height: 420,
        backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
      },
      { type: "heading", x: 276, y: 122, content: "Workspace Profile", color: "#0f172a", fontSize: 18, fontFamily: "inter", fontWeight: "700", linkUrl: "" },
      { type: "paragraph", x: 276, y: 164, content: "Organization Name", color: "#475569", fontSize: 13, fontWeight: "600", linkUrl: "" },
      {
        type: "input", x: 276, y: 190, width: 664, height: 42, placeholder: "PulseOps Inc.",
        backgroundColor: "#f8fafc", color: "#0f172a", borderColor: "#cbd5e1", borderRadius: 8, fontSize: 14, content: "", linkUrl: "",
      },
      { type: "paragraph", x: 276, y: 252, content: "Billing Email", color: "#475569", fontSize: 13, fontWeight: "600", linkUrl: "" },
      {
        type: "input", x: 276, y: 278, width: 664, height: 42, placeholder: "billing@pulseops.io",
        backgroundColor: "#f8fafc", color: "#0f172a", borderColor: "#cbd5e1", borderRadius: 8, fontSize: 14, content: "", linkUrl: "",
      },
      { type: "paragraph", x: 276, y: 342, content: "Weekly digest & downtime alerts enabled for all admins.", color: "#059669", fontSize: 13, fontWeight: "600", linkUrl: "" },
      {
        type: "button", x: 276, y: 396, width: 160, height: 42, content: "Save Changes",
        color: "#ffffff", backgroundColor: "#2563eb", borderWidth: 0, borderRadius: 8, fontSize: 14, fontWeight: "600", linkUrl: "/",
      },
    ],
  },
};
