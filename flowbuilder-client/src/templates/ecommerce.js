import { ARTWORK } from "./artwork";

const shopHeader = () => [
  {
    type: "box", x: 0, y: 0, width: 1000, height: 68,
    backgroundColor: "#0f172a", borderWidth: 0, borderRadius: 0, content: "", color: "#ffffff", fontSize: 14, linkUrl: "",
  },
  {
    type: "heading", x: 28, y: 18, content: "ShopFlow", color: "#ffffff", fontSize: 24, fontFamily: "poppins", fontWeight: "700", linkUrl: "/",
  },
  {
    type: "input", x: 190, y: 15, width: 520, height: 38, placeholder: "Search electronics, audio, workspace gear...",
    backgroundColor: "#ffffff", color: "#0f172a", borderColor: "#cbd5e1", borderRadius: 8, fontSize: 14, content: "", linkUrl: "",
  },
  {
    type: "paragraph", x: 740, y: 21, content: "Deals", color: "#e2e8f0", fontSize: 14, fontWeight: "500", linkUrl: "/",
  },
  {
    type: "paragraph", x: 800, y: 21, content: "Featured", color: "#e2e8f0", fontSize: 14, fontWeight: "500", linkUrl: "/product",
  },
  {
    type: "button", x: 882, y: 14, width: 92, height: 40, content: "Cart (2)",
    color: "#0f172a", backgroundColor: "#facc15", borderWidth: 0, borderRadius: 8, fontSize: 14, fontWeight: "700", linkUrl: "/cart",
  },
];

const shopFooter = (y) => [
  {
    type: "box", x: 0, y, width: 1000, height: 110,
    backgroundColor: "#0f172a", borderWidth: 0, borderRadius: 0, content: "", color: "#94a3b8", fontSize: 13, linkUrl: "",
  },
  {
    type: "heading", x: 40, y: y + 26, content: "ShopFlow", color: "#f8fafc", fontSize: 18, fontWeight: "700", linkUrl: "/",
  },
  {
    type: "paragraph", x: 40, y: y + 60, content: "© 2026 ShopFlow Marketplace. Free shipping on orders over $50.",
    color: "#94a3b8", fontSize: 13, linkUrl: "",
  },
  {
    type: "paragraph", x: 780, y: y + 40, content: "View Cart", color: "#facc15", fontSize: 14, fontWeight: "600", linkUrl: "/cart",
  },
];

const products = [
  { title: "Studio Headphones", rating: "4.9 (1,420)", price: "$149.00", img: ARTWORK.productHeadphones },
  { title: "Pulse Smart Watch", rating: "4.8 (980)", price: "$199.00", img: ARTWORK.productWatch },
  { title: "Mech Keyboard 75%", rating: "4.9 (640)", price: "$129.00", img: ARTWORK.productKeyboard },
  { title: "LED Desk Lamp", rating: "4.7 (410)", price: "$59.00", img: ARTWORK.productLamp },
];

export const ecommerceTemplate = {
  id: "shopflow-ecommerce",
  name: "ShopFlow Storefront",
  category: "E-Commerce",
  description: "Multi-page online marketplace with promo hero, 4-column product grid, product details, and shopping cart.",
  pageStyles: {
    "/": { backgroundColor: "#f8fafc", height: 1080 },
    "/product": { backgroundColor: "#f8fafc", height: 1020 },
    "/cart": { backgroundColor: "#f8fafc", height: 900 },
  },
  routes: {
    "/": [
      ...shopHeader(),
      // Category strip
      {
        type: "box", x: 0, y: 68, width: 1000, height: 42,
        backgroundColor: "#1e293b", borderWidth: 0, borderRadius: 0, content: "", color: "#e2e8f0", fontSize: 13, linkUrl: "",
      },
      { type: "paragraph", x: 30, y: 77, content: "Electronics", color: "#f8fafc", fontSize: 13, fontWeight: "600", linkUrl: "/product" },
      { type: "paragraph", x: 135, y: 77, content: "Audio", color: "#cbd5e1", fontSize: 13, linkUrl: "/product" },
      { type: "paragraph", x: 205, y: 77, content: "Accessories", color: "#cbd5e1", fontSize: 13, linkUrl: "/product" },
      { type: "paragraph", x: 315, y: 77, content: "Home Office", color: "#cbd5e1", fontSize: 13, linkUrl: "/product" },
      { type: "paragraph", x: 425, y: 77, content: "Today's Deals", color: "#facc15", fontSize: 13, fontWeight: "600", linkUrl: "/product" },

      // Promotional hero banner
      {
        type: "box", x: 30, y: 134, width: 940, height: 300,
        backgroundColor: "#1e3a8a", borderWidth: 0, borderRadius: 16, boxShadow: "md", content: "", color: "#ffffff", fontSize: 16, linkUrl: "",
      },
      {
        type: "heading", x: 70, y: 184, width: 470, content: "Upgrade Your Workspace Essentials",
        color: "#ffffff", fontSize: 38, fontFamily: "poppins", fontWeight: "800", lineHeight: 1.15, linkUrl: "",
      },
      {
        type: "paragraph", x: 70, y: 288, width: 460, content: "Save up to 35% on headphones, mechanical keyboards, and smart desk gear.",
        color: "#dbeafe", fontSize: 16, lineHeight: 1.5, linkUrl: "",
      },
      {
        type: "button", x: 70, y: 360, width: 170, height: 46, content: "Shop Featured",
        color: "#0f172a", backgroundColor: "#facc15", borderWidth: 0, borderRadius: 8, fontSize: 15, fontWeight: "700", linkUrl: "/product",
      },
      {
        type: "image", x: 560, y: 154, width: 380, height: 260, imageUrl: ARTWORK.shopHero, altText: "ShopFlow featured gear",
        objectFit: "cover", borderRadius: 12, content: "", color: "#ffffff", fontSize: 13, linkUrl: "/product",
      },

      // Section header
      { type: "heading", x: 30, y: 466, content: "Best Sellers", color: "#0f172a", fontSize: 24, fontFamily: "poppins", fontWeight: "700", linkUrl: "" },
      { type: "paragraph", x: 840, y: 472, content: "View all →", color: "#1d4ed8", fontSize: 14, fontWeight: "600", linkUrl: "/product" },

      // 4-column product cards
      ...products.flatMap((item, idx) => {
        const x = 30 + idx * 240;
        return [
          {
            type: "box", x, y: 516, width: 220, height: 390,
            backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
          },
          {
            type: "image", x: x + 12, y: 528, width: 196, height: 140, imageUrl: item.img, altText: item.title,
            objectFit: "cover", borderRadius: 8, content: "", color: "#64748b", fontSize: 12, linkUrl: "/product",
          },
          {
            type: "heading", x: x + 12, y: 682, width: 196, content: item.title,
            color: "#0f172a", fontSize: 16, fontWeight: "700", linkUrl: "/product",
          },
          {
            type: "paragraph", x: x + 12, y: 716, width: 196, content: `★ ${item.rating}`,
            color: "#d97706", fontSize: 13, fontWeight: "600", linkUrl: "",
          },
          {
            type: "heading", x: x + 12, y: 746, width: 196, content: item.price,
            color: "#0f172a", fontSize: 22, fontWeight: "800", linkUrl: "",
          },
          {
            type: "button", x: x + 12, y: 794, width: 196, height: 38, content: "View Product",
            color: "#1e293b", backgroundColor: "#f1f5f9", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 6, fontSize: 13, fontWeight: "600", linkUrl: "/product",
          },
          {
            type: "button", x: x + 12, y: 842, width: 196, height: 40, content: "Add to Cart",
            color: "#0f172a", backgroundColor: "#facc15", borderWidth: 0, borderRadius: 6, fontSize: 13, fontWeight: "700", linkUrl: "/cart",
          },
        ];
      }),
      ...shopFooter(970),
    ],

    "/product": [
      ...shopHeader(),
      { type: "paragraph", x: 30, y: 92, content: "← Back to Store", color: "#1d4ed8", fontSize: 14, fontWeight: "600", linkUrl: "/" },
      {
        type: "box", x: 30, y: 132, width: 940, height: 470,
        backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 16, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
      },
      {
        type: "image", x: 60, y: 162, width: 420, height: 320, imageUrl: ARTWORK.productHeadphones, altText: "Studio Headphones",
        objectFit: "cover", borderRadius: 12, content: "", color: "#64748b", fontSize: 13, linkUrl: "",
      },
      { type: "paragraph", x: 520, y: 164, content: "AUDIO · IN STOCK", color: "#059669", fontSize: 12, fontWeight: "700", linkUrl: "" },
      { type: "heading", x: 520, y: 192, width: 410, content: "Studio Wireless Headphones", color: "#0f172a", fontSize: 32, fontFamily: "poppins", fontWeight: "800", linkUrl: "" },
      { type: "paragraph", x: 520, y: 274, content: "★ 4.9 · 1,420 verified reviews", color: "#d97706", fontSize: 14, fontWeight: "600", linkUrl: "" },
      { type: "heading", x: 520, y: 310, content: "$149.00", color: "#0f172a", fontSize: 30, fontWeight: "800", linkUrl: "" },
      { type: "divider", x: 520, y: 364, width: 400, height: 1, backgroundColor: "#e2e8f0", content: "", color: "#000000", fontSize: 14, linkUrl: "" },
      { type: "paragraph", x: 520, y: 382, width: 410, content: "• Active noise cancellation with transparency mode\n• 40-hour battery life with USB-C fast charging\n• Memory foam ear cushions for all-day comfort", color: "#334155", fontSize: 14, lineHeight: 1.7, linkUrl: "" },
      {
        type: "button", x: 520, y: 500, width: 220, height: 46, content: "Add to Cart",
        color: "#0f172a", backgroundColor: "#facc15", borderWidth: 0, borderRadius: 8, fontSize: 15, fontWeight: "700", linkUrl: "/cart",
      },
      {
        type: "button", x: 756, y: 500, width: 164, height: 46, content: "Keep Shopping",
        color: "#1e293b", backgroundColor: "#f1f5f9", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, fontSize: 14, fontWeight: "600", linkUrl: "/",
      },

      { type: "heading", x: 30, y: 632, content: "Related Products", color: "#0f172a", fontSize: 22, fontFamily: "poppins", fontWeight: "700", linkUrl: "" },
      ...products.slice(1).map((item, idx) => {
        const x = 30 + idx * 320;
        return [
          {
            type: "box", x, y: 680, width: 300, height: 200,
            backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
          },
          {
            type: "image", x: x + 16, y: 696, width: 120, height: 96, imageUrl: item.img, altText: item.title,
            objectFit: "cover", borderRadius: 8, content: "", color: "#64748b", fontSize: 12, linkUrl: "/product",
          },
          { type: "heading", x: x + 150, y: 706, width: 134, content: item.title, color: "#0f172a", fontSize: 15, fontWeight: "700", linkUrl: "/product" },
          { type: "paragraph", x: x + 150, y: 756, content: item.price, color: "#1d4ed8", fontSize: 16, fontWeight: "700", linkUrl: "" },
          {
            type: "button", x: x + 16, y: 816, width: 268, height: 40, content: "View Item",
            color: "#ffffff", backgroundColor: "#1e293b", borderWidth: 0, borderRadius: 6, fontSize: 13, fontWeight: "600", linkUrl: "/product",
          },
        ];
      }).flat(),
      ...shopFooter(910),
    ],

    "/cart": [
      ...shopHeader(),
      { type: "heading", x: 30, y: 102, content: "Shopping Cart (2 items)", color: "#0f172a", fontSize: 28, fontFamily: "poppins", fontWeight: "700", linkUrl: "" },

      // Cart items
      ...[products[0], products[2]].flatMap((item, idx) => {
        const y = 164 + idx * 176;
        return [
          {
            type: "box", x: 30, y, width: 610, height: 154,
            backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
          },
          {
            type: "image", x: 48, y: y + 18, width: 150, height: 118, imageUrl: item.img, altText: item.title,
            objectFit: "cover", borderRadius: 8, content: "", color: "#64748b", fontSize: 12, linkUrl: "/product",
          },
          { type: "heading", x: 220, y: y + 26, content: item.title, color: "#0f172a", fontSize: 19, fontWeight: "700", linkUrl: "/product" },
          { type: "paragraph", x: 220, y: y + 60, content: "In Stock · Eligible for FREE Shipping", color: "#059669", fontSize: 13, linkUrl: "" },
          { type: "paragraph", x: 220, y: y + 92, content: "Qty: 1", color: "#475569", fontSize: 14, fontWeight: "600", linkUrl: "" },
          { type: "heading", x: 510, y: y + 28, content: item.price, color: "#0f172a", fontSize: 20, fontWeight: "800", linkUrl: "" },
        ];
      }),

      // Order summary
      {
        type: "box", x: 668, y: 164, width: 302, height: 330,
        backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, boxShadow: "sm", content: "", color: "#0f172a", fontSize: 14, linkUrl: "",
      },
      { type: "heading", x: 692, y: 190, content: "Order Summary", color: "#0f172a", fontSize: 20, fontWeight: "700", linkUrl: "" },
      { type: "paragraph", x: 692, y: 236, content: "Subtotal (2 items)", color: "#475569", fontSize: 14, linkUrl: "" },
      { type: "paragraph", x: 882, y: 236, content: "$278.00", color: "#0f172a", fontSize: 14, fontWeight: "600", linkUrl: "" },
      { type: "paragraph", x: 692, y: 270, content: "Shipping", color: "#475569", fontSize: 14, linkUrl: "" },
      { type: "paragraph", x: 902, y: 270, content: "FREE", color: "#059669", fontSize: 14, fontWeight: "700", linkUrl: "" },
      { type: "divider", x: 692, y: 312, width: 254, height: 1, backgroundColor: "#e2e8f0", content: "", color: "#000000", fontSize: 14, linkUrl: "" },
      { type: "heading", x: 692, y: 330, content: "Total", color: "#0f172a", fontSize: 20, fontWeight: "800", linkUrl: "" },
      { type: "heading", x: 858, y: 330, content: "$278.00", color: "#0f172a", fontSize: 20, fontWeight: "800", linkUrl: "" },
      {
        type: "button", x: 692, y: 384, width: 254, height: 44, content: "Proceed to Checkout",
        color: "#0f172a", backgroundColor: "#facc15", borderWidth: 0, borderRadius: 8, fontSize: 14, fontWeight: "700", linkUrl: "/",
      },
      {
        type: "button", x: 692, y: 438, width: 254, height: 38, content: "Continue Shopping",
        color: "#1d4ed8", backgroundColor: "#eff6ff", borderWidth: 0, borderRadius: 8, fontSize: 13, fontWeight: "600", linkUrl: "/",
      },

      ...shopFooter(790),
    ],
  },
};
