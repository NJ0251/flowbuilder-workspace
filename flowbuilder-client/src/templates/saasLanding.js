import { ARTWORK } from "./artwork";

const saasNav = () => [
  {
    type: "box", x: 0, y: 0, width: 1000, height: 72,
    backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 0, content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
  },
  { type: "heading", x: 40, y: 21, content: "LaunchPad", color: "#0f172a", fontSize: 22, fontFamily: "inter", fontWeight: "800", linkUrl: "/" },
  { type: "paragraph", x: 610, y: 24, content: "Features", color: "#475569", fontSize: 14, fontWeight: "600", linkUrl: "/" },
  { type: "paragraph", x: 700, y: 24, content: "Pricing", color: "#475569", fontSize: 14, fontWeight: "600", linkUrl: "/pricing" },
  {
    type: "button", x: 790, y: 17, width: 170, height: 38, content: "Get Started",
    color: "#ffffff", backgroundColor: "#2563eb", borderWidth: 0, borderRadius: 8, fontSize: 14, fontWeight: "600", linkUrl: "/signup",
  },
];

const saasFooter = (y) => [
  {
    type: "box", x: 0, y, width: 1000, height: 112,
    backgroundColor: "#0f172a", borderWidth: 0, borderRadius: 0, content: "", color: "#94a3b8", fontSize: 13, linkUrl: "",
  },
  { type: "heading", x: 40, y: y + 28, content: "LaunchPad", color: "#f8fafc", fontSize: 18, fontFamily: "inter", fontWeight: "700", linkUrl: "/" },
  { type: "paragraph", x: 40, y: y + 62, content: "© 2026 LaunchPad Inc. Built for high-velocity product teams.", color: "#94a3b8", fontSize: 13, linkUrl: "" },
  { type: "paragraph", x: 760, y: y + 40, content: "Pricing", color: "#e2e8f0", fontSize: 13, fontWeight: "600", linkUrl: "/pricing" },
  { type: "paragraph", x: 840, y: y + 40, content: "Sign up", color: "#60a5fa", fontSize: 13, fontWeight: "600", linkUrl: "/signup" },
];

export const saasLandingTemplate = {
  id: "launchpad-saas",
  name: "LaunchPad SaaS",
  category: "SaaS & Business",
  description: "Modern software startup landing page with hero dashboard graphic, feature cards, metrics strip, pricing tiers, and sign-up.",
  pageStyles: {
    "/": { backgroundColor: "#ffffff", height: 1140 },
    "/pricing": { backgroundColor: "#f8fafc", height: 920 },
    "/signup": { backgroundColor: "#f1f5f9", height: 780 },
  },
  routes: {
    "/": [
      ...saasNav(),
      // Hero section
      { type: "paragraph", x: 40, y: 122, content: "NEW · RELEASE 3.0", color: "#2563eb", fontSize: 12, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
      {
        type: "heading", x: 40, y: 152, width: 470, content: "Ship better software twice as fast",
        color: "#0f172a", fontSize: 44, fontFamily: "inter", fontWeight: "800", lineHeight: 1.12, linkUrl: "",
      },
      {
        type: "paragraph", x: 40, y: 274, width: 460, content: "Plan roadmaps, track live metrics, and automate deployments from one calm workspace designed for growing teams.",
        color: "#475569", fontSize: 17, lineHeight: 1.6, linkUrl: "",
      },
      {
        type: "button", x: 40, y: 378, width: 180, height: 46, content: "Start Free Trial",
        color: "#ffffff", backgroundColor: "#2563eb", borderWidth: 0, borderRadius: 8, fontSize: 15, fontWeight: "600", boxShadow: "sm", linkUrl: "/signup",
      },
      {
        type: "button", x: 236, y: 378, width: 150, height: 46, content: "View Pricing",
        color: "#0f172a", backgroundColor: "#f1f5f9", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, fontSize: 15, fontWeight: "600", linkUrl: "/pricing",
      },
      {
        type: "image", x: 540, y: 132, width: 420, height: 280, imageUrl: ARTWORK.saasPreview, altText: "LaunchPad analytics preview",
        objectFit: "cover", borderRadius: 14, boxShadow: "lg", content: "", color: "#64748b", fontSize: 13, linkUrl: "",
      },

      // Feature cards
      { type: "heading", x: 40, y: 492, content: "Everything your team needs to launch", color: "#0f172a", fontSize: 28, fontFamily: "inter", fontWeight: "800", linkUrl: "" },
      ...[
        { title: "Real-Time Sync", text: "Collaborate across specs, tasks, and releases with zero refresh lag." },
        { title: "Team Permissions", text: "Fine-grained roles keep staging, billing, and production safely locked down." },
        { title: "Instant Deploy", text: "Push previews directly from every pull request with automated rollbacks." },
      ].flatMap((feat, idx) => {
        const x = 40 + idx * 316;
        return [
          {
            type: "box", x, y: 556, width: 288, height: 196,
            backgroundColor: "#f8fafc", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 14, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
          },
          { type: "heading", x: x + 22, y: 584, width: 244, content: feat.title, color: "#0f172a", fontSize: 20, fontFamily: "inter", fontWeight: "700", linkUrl: "" },
          { type: "paragraph", x: x + 22, y: 628, width: 244, content: feat.text, color: "#64748b", fontSize: 14, lineHeight: 1.6, linkUrl: "" },
        ];
      }),

      // Metrics strip
      {
        type: "box", x: 40, y: 806, width: 920, height: 162,
        backgroundColor: "#eff6ff", borderWidth: 1, borderColor: "#bfdbfe", borderRadius: 16, content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
      },
      ...[
        { stat: "12k+", label: "Active Teams" },
        { stat: "99.98%", label: "API Uptime" },
        { stat: "4.9/5", label: "Customer Rating" },
        { stat: "140+", label: "Countries" },
      ].flatMap((m, idx) => {
        const x = 70 + idx * 224;
        return [
          { type: "heading", x, y: 844, width: 180, content: m.stat, color: "#1d4ed8", fontSize: 36, fontFamily: "inter", fontWeight: "800", textAlign: "center", linkUrl: "" },
          { type: "paragraph", x, y: 902, width: 180, content: m.label, color: "#334155", fontSize: 14, fontWeight: "600", textAlign: "center", linkUrl: "" },
        ];
      }),
      ...saasFooter(1028),
    ],

    "/pricing": [
      ...saasNav(),
      { type: "heading", x: 180, y: 120, width: 640, content: "Simple, transparent pricing", color: "#0f172a", fontSize: 38, fontFamily: "inter", fontWeight: "800", textAlign: "center", linkUrl: "" },
      { type: "paragraph", x: 220, y: 180, width: 560, content: "Start free and scale as your product grows. Cancel anytime.", color: "#64748b", fontSize: 16, textAlign: "center", linkUrl: "" },
      ...[
        { name: "Starter", price: "$0", note: "Up to 3 projects\nBasic analytics\nCommunity support", highlight: false },
        { name: "Pro", price: "$29", note: "Unlimited projects\nAdvanced workflows\nPriority support", highlight: true },
        { name: "Enterprise", price: "$99", note: "SSO & audit logs\nDedicated SLA\nCustom onboarding", highlight: false },
      ].flatMap((tier, idx) => {
        const x = 40 + idx * 316;
        return [
          {
            type: "box", x, y: 252, width: 288, height: 420,
            backgroundColor: "#ffffff", borderWidth: tier.highlight ? 2 : 1, borderColor: tier.highlight ? "#2563eb" : "#e2e8f0",
            borderRadius: 16, boxShadow: tier.highlight ? "md" : "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
          },
          { type: "heading", x: x + 28, y: 288, content: tier.name, color: tier.highlight ? "#1d4ed8" : "#0f172a", fontSize: 22, fontFamily: "inter", fontWeight: "700", linkUrl: "" },
          { type: "heading", x: x + 28, y: 334, content: `${tier.price}/mo`, color: "#0f172a", fontSize: 38, fontFamily: "inter", fontWeight: "800", linkUrl: "" },
          { type: "divider", x: x + 28, y: 400, width: 232, height: 1, backgroundColor: "#e2e8f0", content: "", color: "#000000", fontSize: 14, linkUrl: "" },
          { type: "paragraph", x: x + 28, y: 424, width: 232, content: tier.note, color: "#475569", fontSize: 15, lineHeight: 2, linkUrl: "" },
          {
            type: "button", x: x + 28, y: 590, width: 232, height: 44, content: tier.highlight ? "Start Pro Trial" : "Choose Plan",
            color: tier.highlight ? "#ffffff" : "#0f172a",
            backgroundColor: tier.highlight ? "#2563eb" : "#f1f5f9",
            borderWidth: 0, borderRadius: 8, fontSize: 14, fontWeight: "700", linkUrl: "/signup",
          },
        ];
      }),
      ...saasFooter(808),
    ],

    "/signup": [
      {
        type: "box", x: 280, y: 120, width: 440, height: 500,
        backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 16, boxShadow: "md", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
      },
      { type: "heading", x: 320, y: 164, width: 360, content: "LaunchPad", color: "#2563eb", fontSize: 22, fontFamily: "inter", fontWeight: "800", textAlign: "center", linkUrl: "/" },
      { type: "heading", x: 320, y: 210, width: 360, content: "Create your free account", color: "#0f172a", fontSize: 24, fontFamily: "inter", fontWeight: "700", textAlign: "center", linkUrl: "" },
      { type: "paragraph", x: 320, y: 256, width: 360, content: "No credit card required. Start shipping in minutes.", color: "#64748b", fontSize: 14, textAlign: "center", linkUrl: "" },
      {
        type: "input", x: 320, y: 314, width: 360, height: 44, placeholder: "Work email address",
        backgroundColor: "#f8fafc", color: "#0f172a", borderColor: "#cbd5e1", borderRadius: 8, fontSize: 14, content: "", linkUrl: "",
      },
      {
        type: "input", x: 320, y: 374, width: 360, height: 44, placeholder: "Create a password",
        backgroundColor: "#f8fafc", color: "#0f172a", borderColor: "#cbd5e1", borderRadius: 8, fontSize: 14, content: "", linkUrl: "",
      },
      {
        type: "button", x: 320, y: 440, width: 360, height: 46, content: "Create Account",
        color: "#ffffff", backgroundColor: "#2563eb", borderWidth: 0, borderRadius: 8, fontSize: 15, fontWeight: "700", linkUrl: "/",
      },
      { type: "paragraph", x: 320, y: 526, width: 360, content: "← Back to Home", color: "#2563eb", fontSize: 14, fontWeight: "600", textAlign: "center", linkUrl: "/" },
    ],
  },
};
