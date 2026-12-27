import { ARTWORK } from "./artwork";

const bistroNav = () => [
  {
    type: "box", x: 0, y: 0, width: 1000, height: 74,
    backgroundColor: "#fffbeb", borderWidth: 1, borderColor: "#fde68a", borderRadius: 0, content: "", color: "#451a03", fontSize: 14, linkUrl: "",
  },
  { type: "heading", x: 40, y: 20, content: "Bistro & Co.", color: "#78350f", fontSize: 26, fontFamily: "playfair", fontWeight: "800", linkUrl: "/" },
  { type: "paragraph", x: 640, y: 24, content: "Home", color: "#78350f", fontSize: 14, fontWeight: "600", linkUrl: "/" },
  { type: "paragraph", x: 710, y: 24, content: "Menu", color: "#78350f", fontSize: 14, fontWeight: "600", linkUrl: "/menu" },
  {
    type: "button", x: 786, y: 17, width: 174, height: 40, content: "Reserve a Table",
    color: "#fffbeb", backgroundColor: "#78350f", borderWidth: 0, borderRadius: 8, fontSize: 14, fontWeight: "600", linkUrl: "/reserve",
  },
];

const bistroFooter = (y) => [
  {
    type: "box", x: 0, y, width: 1000, height: 112,
    backgroundColor: "#451a03", borderWidth: 0, borderRadius: 0, content: "", color: "#fde68a", fontSize: 13, linkUrl: "",
  },
  { type: "heading", x: 40, y: y + 26, content: "Bistro & Co.", color: "#fef3c7", fontSize: 20, fontFamily: "playfair", fontWeight: "700", linkUrl: "/" },
  { type: "paragraph", x: 40, y: y + 60, content: "14 Market Lane · Tue–Sun, 11:30 AM – 10:30 PM", color: "#fde68a", fontSize: 13, linkUrl: "" },
  { type: "paragraph", x: 770, y: y + 40, content: "Book a Table →", color: "#fbbf24", fontSize: 14, fontWeight: "600", linkUrl: "/reserve" },
];

const dishes = [
  { name: "Truffle Tagliatelle", price: "$24", desc: "Handmade ribbon pasta, shaved black truffle, aged parmesan.", img: ARTWORK.dishPasta },
  { name: "Wood-Fired Ribeye", price: "$38", desc: "Dry-aged prime cut with rosemary butter and charred greens.", img: ARTWORK.dishSteak },
  { name: "Berry Frangipane Tart", price: "$14", desc: "Crisp almond pastry topped with seasonal orchard berries.", img: ARTWORK.dishTart },
];

export const restaurantTemplate = {
  id: "bistro-restaurant",
  name: "Bistro & Co.",
  category: "Business",
  description: "Warm local restaurant & hospitality website with hero banner, signature dishes, full menu, and table booking page.",
  pageStyles: {
    "/": { backgroundColor: "#fffbeb", height: 1080 },
    "/menu": { backgroundColor: "#fffbeb", height: 1020 },
    "/reserve": { backgroundColor: "#fffbeb", height: 860 },
  },
  routes: {
    "/": [
      ...bistroNav(),
      {
        type: "box", x: 40, y: 108, width: 920, height: 340,
        backgroundColor: "#451a03", borderWidth: 0, borderRadius: 18, boxShadow: "md", content: "", color: "#ffffff", fontSize: 14, linkUrl: "",
      },
      { type: "paragraph", x: 78, y: 152, content: "SEASONAL KITCHEN · OPEN TUE–SUN", color: "#fbbf24", fontSize: 12, fontWeight: "700", letterSpacing: 1, linkUrl: "" },
      { type: "heading", x: 78, y: 182, width: 420, content: "Wood-fired comfort, plated fresh nightly.", color: "#fef3c7", fontSize: 38, fontFamily: "playfair", fontWeight: "700", lineHeight: 1.15, linkUrl: "" },
      { type: "paragraph", x: 78, y: 294, width: 400, content: "Handmade pasta, local farm produce, and natural wines in the heart of downtown.", color: "#fde68a", fontSize: 15, lineHeight: 1.55, linkUrl: "" },
      {
        type: "button", x: 78, y: 368, width: 164, height: 44, content: "Explore Menu",
        color: "#451a03", backgroundColor: "#fbbf24", borderWidth: 0, borderRadius: 8, fontSize: 14, fontWeight: "700", linkUrl: "/menu",
      },
      {
        type: "image", x: 510, y: 138, width: 420, height: 280, imageUrl: ARTWORK.bistroHero, altText: "Bistro signature plating",
        objectFit: "cover", borderRadius: 14, content: "", color: "#64748b", fontSize: 12, linkUrl: "/menu",
      },

      { type: "heading", x: 40, y: 486, content: "Signature Dishes", color: "#451a03", fontSize: 28, fontFamily: "playfair", fontWeight: "700", linkUrl: "" },
      { type: "paragraph", x: 840, y: 496, content: "Full menu →", color: "#92400e", fontSize: 14, fontWeight: "600", linkUrl: "/menu" },

      ...dishes.flatMap((d, idx) => {
        const x = 40 + idx * 316;
        return [
          {
            type: "box", x, y: 544, width: 288, height: 300,
            backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#fde68a", borderRadius: 14, boxShadow: "sm", content: "", color: "#451a03", fontSize: 14, linkUrl: "/menu",
          },
          {
            type: "image", x: x + 12, y: 556, width: 264, height: 158, imageUrl: d.img, altText: d.name,
            objectFit: "cover", borderRadius: 10, content: "", color: "#64748b", fontSize: 12, linkUrl: "/menu",
          },
          { type: "heading", x: x + 14, y: 728, width: 204, content: d.name, color: "#451a03", fontSize: 17, fontFamily: "playfair", fontWeight: "700", linkUrl: "/menu" },
          { type: "heading", x: x + 224, y: 728, content: d.price, color: "#92400e", fontSize: 17, fontWeight: "800", linkUrl: "" },
          { type: "paragraph", x: x + 14, y: 766, width: 260, content: d.desc, color: "#78350f", fontSize: 13, lineHeight: 1.45, linkUrl: "" },
        ];
      }),

      {
        type: "box", x: 40, y: 874, width: 920, height: 72,
        backgroundColor: "#fef3c7", borderWidth: 1, borderColor: "#fcd34d", borderRadius: 12, content: "", color: "#451a03", fontSize: 14, linkUrl: "",
      },
      { type: "paragraph", x: 70, y: 896, width: 860, content: "“Best handmade pasta in town — warm lighting, unforgettable flavors.”  — City Dining Guide ★ 4.9", color: "#78350f", fontSize: 15, fontFamily: "lora", fontWeight: "600", textAlign: "center", linkUrl: "" },
      ...bistroFooter(968),
    ],

    "/menu": [
      ...bistroNav(),
      { type: "heading", x: 40, y: 112, content: "Dinner Menu", color: "#451a03", fontSize: 38, fontFamily: "playfair", fontWeight: "800", linkUrl: "" },
      { type: "paragraph", x: 40, y: 164, content: "Prepared daily with organic seasonal ingredients.", color: "#78350f", fontSize: 15, linkUrl: "" },
      ...[
        { section: "Starters", items: [["Roasted Beet Salad", "Whipped goat cheese, candied walnuts", "$14"], ["Charred Sourdough", "Cultured honey butter, flaky sea salt", "$10"]] },
        { section: "Mains", items: [["Truffle Tagliatelle", "Shaved black truffle, aged parmesan", "$24"], ["Wood-Fired Ribeye", "Rosemary butter, blistered greens", "$38"]] },
        { section: "Desserts", items: [["Berry Frangipane Tart", "Almond pastry, seasonal berries", "$14"], ["Espresso Panna Cotta", "Dark chocolate crumble", "$12"]] },
      ].flatMap((group, gIdx) => {
        const baseY = 224 + gIdx * 206;
        return [
          { type: "heading", x: 40, y: baseY, content: group.section, color: "#92400e", fontSize: 22, fontFamily: "playfair", fontWeight: "700", linkUrl: "" },
          { type: "divider", x: 40, y: baseY + 36, width: 920, height: 1, backgroundColor: "#fcd34d", content: "", color: "#000000", fontSize: 14, linkUrl: "" },
          ...group.items.flatMap(([name, desc, price], iIdx) => {
            const y = baseY + 52 + iIdx * 66;
            return [
              { type: "heading", x: 40, y, content: name, color: "#451a03", fontSize: 17, fontWeight: "700", linkUrl: "" },
              { type: "paragraph", x: 40, y: y + 26, content: desc, color: "#78350f", fontSize: 14, linkUrl: "" },
              { type: "heading", x: 900, y, content: price, color: "#92400e", fontSize: 17, fontWeight: "800", linkUrl: "" },
            ];
          }),
        ];
      }),
      {
        type: "button", x: 40, y: 834, width: 200, height: 44, content: "Reserve a Table",
        color: "#fffbeb", backgroundColor: "#78350f", borderWidth: 0, borderRadius: 8, fontSize: 14, fontWeight: "700", linkUrl: "/reserve",
      },
      ...bistroFooter(908),
    ],

    "/reserve": [
      ...bistroNav(),
      {
        type: "box", x: 40, y: 124, width: 540, height: 440,
        backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#fde68a", borderRadius: 16, boxShadow: "sm", content: "", color: "#451a03", fontSize: 14, linkUrl: "",
      },
      { type: "heading", x: 76, y: 160, content: "Reserve a Table", color: "#451a03", fontSize: 28, fontFamily: "playfair", fontWeight: "700", linkUrl: "" },
      {
        type: "input", x: 76, y: 220, width: 468, height: 44, placeholder: "Full name",
        backgroundColor: "#fffbeb", color: "#451a03", borderColor: "#fcd34d", borderRadius: 8, fontSize: 14, content: "", linkUrl: "",
      },
      {
        type: "input", x: 76, y: 280, width: 468, height: 44, placeholder: "Date & time (e.g. Fri, 7:30 PM)",
        backgroundColor: "#fffbeb", color: "#451a03", borderColor: "#fcd34d", borderRadius: 8, fontSize: 14, content: "", linkUrl: "",
      },
      {
        type: "input", x: 76, y: 340, width: 468, height: 44, placeholder: "Party size (e.g. 2 guests)",
        backgroundColor: "#fffbeb", color: "#451a03", borderColor: "#fcd34d", borderRadius: 8, fontSize: 14, content: "", linkUrl: "",
      },
      {
        type: "button", x: 76, y: 410, width: 220, height: 46, content: "Confirm Booking",
        color: "#fffbeb", backgroundColor: "#78350f", borderWidth: 0, borderRadius: 8, fontSize: 15, fontWeight: "700", linkUrl: "/",
      },
      { type: "paragraph", x: 76, y: 484, content: "← Back to Home", color: "#92400e", fontSize: 14, fontWeight: "600", linkUrl: "/" },

      {
        type: "box", x: 612, y: 124, width: 348, height: 280,
        backgroundColor: "#451a03", borderWidth: 0, borderRadius: 16, content: "", color: "#fef3c7", fontSize: 14, linkUrl: "",
      },
      { type: "heading", x: 644, y: 160, content: "Visit Us", color: "#fbbf24", fontSize: 22, fontFamily: "playfair", fontWeight: "700", linkUrl: "" },
      { type: "paragraph", x: 644, y: 204, width: 284, content: "14 Market Lane\nOld Quarter District\n\nTue – Sun: 11:30 AM – 10:30 PM\nMon: Closed", color: "#fef3c7", fontSize: 14, lineHeight: 1.7, linkUrl: "" },
      ...bistroFooter(748),
    ],
  },
};
