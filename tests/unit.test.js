import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { describe, it } from "node:test";

// Vite allows extensionless relative imports (e.g. "./elementStyle" inside exportHtml.js);
// mirror that here so Node can import the client modules directly.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)) {
      return nextResolve(`${specifier}.js`, context);
    }
    return nextResolve(specifier, context);
  },
});

const {
  ELEMENT_DEFAULTS,
  getElementStyle,
  getPageStyle,
  getReactStyle,
  PAGE_HEIGHT,
  PAGE_WIDTH,
  resolveFontFamily,
  resolveFontWeight,
  resolveImageSrc,
  resolveObjectFit,
  resolveOpacity,
  resolveShadow,
  resolveTextAlign,
} = await import("../flowbuilder-client/src/lib/elementStyle.js");
const { generatePageHtml, getZipFilename, resolveHref, routeToFilename } = await import(
  "../flowbuilder-client/src/lib/exportHtml.js"
);
const { deleteRoute, getRenameRouteError, getRouteError, normalizeRoute, renameRoute } = await import(
  "../flowbuilder-client/src/lib/routes.js"
);
const { resolvePreviewLink } = await import("../flowbuilder-client/src/lib/preview.js");
const { instantiateSection, SECTION_PRESETS } = await import("../flowbuilder-client/src/lib/sectionPresets.js");
const { instantiateTemplate, TEMPLATE_CATEGORIES, TEMPLATES } = await import(
  "../flowbuilder-client/src/templates/index.js"
);

const sampleEl = (overrides = {}) => ({
  id: "1",
  type: "paragraph",
  content: "Hello",
  x: 10,
  y: 20,
  color: "#123456",
  fontSize: 18,
  linkUrl: "",
  ...overrides,
});

describe("elementStyle", () => {
  it("exports the expected canvas dimensions", () => {
    assert.equal(PAGE_WIDTH, 1000);
    assert.equal(PAGE_HEIGHT, 1500);
  });

  it("styles headings with bold weight and tight line height", () => {
    const style = getElementStyle(sampleEl({ type: "heading", fontSize: 32 }));
    assert.equal(style.left, "10px");
    assert.equal(style.top, "20px");
    assert.equal(style["font-size"], "32px");
    assert.equal(style["font-weight"], "700");
    assert.equal(style["line-height"], "1.2");
    assert.equal(style["text-align"], "left");
    assert.equal(style.padding, "5px");
    assert.equal(style["background-color"], undefined);
  });

  it("styles paragraphs with normal weight and 1.5 line height", () => {
    const style = getElementStyle(sampleEl({ type: "paragraph" }));
    assert.equal(style["font-weight"], "400");
    assert.equal(style["line-height"], "1.5");
    assert.equal(style.color, "#123456");
    assert.equal(style["background-color"], undefined);
  });

  it("styles buttons with padding, centered text, background, border and radius", () => {
    const style = getElementStyle(sampleEl({ type: "button", color: "#ffffff" }));
    assert.equal(style.padding, "8px 16px");
    assert.equal(style["text-align"], "center");
    assert.equal(style["background-color"], "#333333");
    assert.equal(style.border, "1px solid #555555");
    assert.equal(style["border-radius"], "4px");
    assert.equal(style.color, "#ffffff");
  });

  it("converts kebab-case style keys to camelCase for React", () => {
    const reactStyle = getReactStyle(sampleEl({ type: "button" }));
    assert.equal(reactStyle.fontFamily, "Arial, Helvetica, sans-serif");
    assert.equal(reactStyle.fontSize, "18px");
    assert.equal(reactStyle.fontWeight, "400");
    assert.equal(reactStyle.lineHeight, "1.5");
    assert.equal(reactStyle.letterSpacing, "normal");
    assert.equal(reactStyle.textAlign, "center");
    assert.equal(reactStyle.backgroundColor, "#333333");
    assert.equal(reactStyle.borderRadius, "4px");
    assert.equal(reactStyle["font-size"], undefined);
  });

  it("defaults page styles safely and respects custom values", () => {
    assert.deepEqual(getPageStyle({}, "/"), { backgroundColor: "#ffffff", height: 1500 });
    assert.deepEqual(
      getPageStyle({ pageStyles: { "/": { backgroundColor: "#f8fafc", height: 2200 } } }, "/"),
      { backgroundColor: "#f8fafc", height: 2200 },
    );
    assert.deepEqual(getPageStyle({ pageStyles: { "/": { height: 20 } } }, "/"), {
      backgroundColor: "#ffffff",
      height: 1500,
    });
  });

  it("validates safe image sources and normalizes Google Drive share URLs", () => {
    assert.equal(resolveImageSrc("https://example.com/a.png"), "https://example.com/a.png");
    assert.equal(resolveImageSrc("//cdn.example.com/a.png"), "https://cdn.example.com/a.png");
    assert.equal(resolveImageSrc("/assets/logo.png"), "/assets/logo.png");
    assert.equal(resolveImageSrc("data:image/png;base64,abc123"), "data:image/png;base64,abc123");
    assert.equal(
      resolveImageSrc("https://drive.google.com/file/d/1AbC_dE-123/view?usp=sharing"),
      "https://drive.google.com/uc?export=view&id=1AbC_dE-123",
    );
    assert.equal(
      resolveImageSrc("https://drive.google.com/open?id=9XyZ_456"),
      "https://drive.google.com/uc?export=view&id=9XyZ_456",
    );
    assert.equal(resolveImageSrc("javascript:alert(1)"), null);
    assert.equal(resolveImageSrc("data:text/html,<script>1</script>"), null);
    assert.equal(resolveImageSrc(""), null);
  });

  it("supports Google Fonts presets, border styles, and auto-default border color", () => {
    assert.equal(resolveFontFamily("inter"), "'Inter', Arial, sans-serif");
    assert.equal(resolveFontFamily("playfair"), "'Playfair Display', Georgia, serif");
    assert.equal(resolveFontFamily("jetbrains-mono"), "'JetBrains Mono', 'Courier New', monospace");
    const borderedHeading = getElementStyle(sampleEl({ type: "heading", borderWidth: 2, borderStyle: "dashed" }));
    assert.equal(borderedHeading.border, "2px dashed #111827");
    const borderedButton = getElementStyle(sampleEl({ type: "button", borderWidth: 2, borderStyle: "dashed" }));
    assert.equal(borderedButton.border, "2px dashed #555555");
    const invalidBorderStyle = getElementStyle(sampleEl({ type: "heading", borderWidth: 1, borderStyle: "evil" }));
    assert.equal(invalidBorderStyle.border, "1px solid #111827");
  });

  it("styles box, image, input and divider primitives", () => {
    const boxStyle = getElementStyle({ id: "b", type: "box", x: 10, y: 20, ...ELEMENT_DEFAULTS.box });
    assert.equal(boxStyle.width, "240px");
    assert.equal(boxStyle.height, "140px");
    assert.equal(boxStyle["background-color"], "#f1f5f9");
    assert.equal(boxStyle["border-radius"], "8px");

    const placeholderStyle = getElementStyle({ id: "i1", type: "image", x: 0, y: 0, ...ELEMENT_DEFAULTS.image });
    assert.equal(placeholderStyle.display, "flex");
    assert.equal(placeholderStyle.border, "1px dashed #94a3b8");

    const imageStyle = getElementStyle({
      id: "i2",
      type: "image",
      x: 0,
      y: 0,
      ...ELEMENT_DEFAULTS.image,
      imageUrl: "https://example.com/pic.png",
      objectFit: "contain",
    });
    assert.equal(imageStyle.display, "block");
    assert.equal(imageStyle["object-fit"], "contain");

    const inputStyle = getElementStyle({ id: "in", type: "input", x: 0, y: 0, ...ELEMENT_DEFAULTS.input });
    assert.equal(inputStyle.height, "40px");
    assert.equal(inputStyle["background-color"], "#ffffff");

    const dividerStyle = getElementStyle({ id: "d", type: "divider", x: 0, y: 0, ...ELEMENT_DEFAULTS.divider });
    assert.equal(dividerStyle.width, "320px");
    assert.equal(dividerStyle.height, "2px");
  });

  it("whitelists typography, shadow, opacity and objectFit presets", () => {
    assert.equal(resolveFontFamily("serif"), "Georgia, 'Times New Roman', serif");
    assert.equal(resolveFontFamily("mono"), "'Courier New', Courier, monospace");
    assert.equal(resolveFontFamily("evil; background: url(x)"), "Arial, Helvetica, sans-serif");
    assert.equal(resolveFontWeight("800", "400"), "800");
    assert.equal(resolveFontWeight("999;color:red", "400"), "400");
    assert.equal(resolveTextAlign("right", "left"), "right");
    assert.equal(resolveTextAlign("invalid;x", "left"), "left");
    assert.equal(resolveObjectFit("contain"), "contain");
    assert.equal(resolveObjectFit("invalid;x"), "cover");
    assert.equal(resolveShadow("none"), null);
    assert.equal(resolveShadow("sm"), "0 1px 3px rgba(0, 0, 0, 0.12)");
    assert.equal(resolveShadow("md"), "0 4px 12px rgba(0, 0, 0, 0.16)");
    assert.equal(resolveShadow("lg"), "0 10px 25px rgba(0, 0, 0, 0.22)");
    assert.equal(resolveShadow("0 0 1px red; content: x"), null);
    assert.equal(resolveOpacity(1), null);
    assert.equal(resolveOpacity(undefined), null);
    assert.equal(resolveOpacity(0.65), "0.65");
    assert.equal(resolveOpacity(-2), "0");
    assert.equal(resolveOpacity(2), null);
  });

  it("applies typography, spacing, transparent background, shadow and opacity styles", () => {
    const styled = getElementStyle(
      sampleEl({
        type: "button",
        fontFamily: "serif",
        fontWeight: "600",
        textAlign: "right",
        lineHeight: 1.8,
        letterSpacing: 1.5,
        padding: 12,
        backgroundColor: "transparent",
        opacity: 0.75,
        boxShadow: "md",
      }),
    );
    assert.equal(styled["font-family"], "Georgia, 'Times New Roman', serif");
    assert.equal(styled["font-weight"], "600");
    assert.equal(styled["text-align"], "right");
    assert.equal(styled["line-height"], "1.8");
    assert.equal(styled["letter-spacing"], "1.5px");
    assert.equal(styled.padding, "12px");
    assert.equal(styled["background-color"], "transparent");
    assert.equal(styled.opacity, "0.75");
    assert.equal(styled["box-shadow"], "0 4px 12px rgba(0, 0, 0, 0.16)");
  });

  it("preserves falsy numeric zero values across styles and exported HTML", () => {
    const zeroEl = sampleEl({
      type: "box",
      x: 0,
      y: 0,
      width: 120,
      height: 80,
      opacity: 0,
      padding: 0,
      borderWidth: 0,
      borderRadius: 0,
      letterSpacing: 0,
    });
    const style = getElementStyle(zeroEl);
    assert.equal(style.left, "0px");
    assert.equal(style.top, "0px");
    assert.equal(style.opacity, "0");
    assert.equal(style.padding, "0px");
    assert.equal(style.border, "0px solid #cbd5e1");
    assert.equal(style["border-radius"], "0px");

    const zeroText = sampleEl({ type: "paragraph", content: "Zero", x: 0, y: 0, opacity: 0, padding: 0, letterSpacing: 0 });
    const textStyle = getElementStyle(zeroText);
    assert.equal(textStyle.opacity, "0");
    assert.equal(textStyle.padding, "0px");
    assert.equal(textStyle["letter-spacing"], "0px");

    const html = generatePageHtml({ projectName: "Zero", routes: { "/": [zeroEl, zeroText] } }, "/");
    assert.match(html, /opacity: 0/);
    assert.match(html, /padding: 0px/);
    assert.match(html, /border: 0px solid #cbd5e1/);
    assert.match(html, /border-radius: 0px/);
    assert.match(html, /letter-spacing: 0px/);
  });
});

describe("exportHtml", () => {
  const routes = { "/": [], "/about": [], "/contact": [] };

  describe("routeToFilename", () => {
    it("maps home and named routes to HTML filenames", () => {
      assert.equal(routeToFilename("/"), "index.html");
      assert.equal(routeToFilename("/about"), "about.html");
      assert.equal(routeToFilename("/my-page"), "my-page.html");
    });
  });

  describe("resolveHref", () => {
    it("returns null for empty or whitespace links", () => {
      assert.equal(resolveHref("", routes), null);
      assert.equal(resolveHref("   ", routes), null);
      assert.equal(resolveHref(null, routes), null);
    });

    it("resolves inter-page routes with normalization and suffixes", () => {
      assert.equal(resolveHref("/", routes), "index.html");
      assert.equal(resolveHref("/about", routes), "about.html");
      assert.equal(resolveHref("/About/", routes), "about.html");
      assert.equal(resolveHref("about", routes), "about.html");
      assert.equal(resolveHref("/about?ref=nav#team", routes), "about.html?ref=nav#team");
    });

    it("preserves safe schemes and upgrades bare or protocol-relative URLs", () => {
      assert.equal(resolveHref("//cdn.example.com/a.js", routes), "https://cdn.example.com/a.js");
      assert.equal(resolveHref("https://example.com", routes), "https://example.com");
      assert.equal(resolveHref("http://example.com", routes), "http://example.com");
      assert.equal(resolveHref("mailto:hi@example.com", routes), "mailto:hi@example.com");
      assert.equal(resolveHref("tel:+1234567890", routes), "tel:+1234567890");
      assert.equal(resolveHref("#top", routes), "#top");
      assert.equal(resolveHref("example.com", routes), "https://example.com");
      assert.equal(resolveHref("example.com:8080/test", routes), "https://example.com:8080/test");
    });

    it("drops unsafe URL schemes", () => {
      assert.equal(resolveHref("javascript:alert(1)", routes), null);
      assert.equal(resolveHref("JAVASCRIPT:void(0)", routes), null);
      assert.equal(resolveHref("data:text/html,<script>alert(1)</script>", routes), null);
      assert.equal(resolveHref("vbscript:msgbox(1)", routes), null);
    });
  });

  describe("generatePageHtml", () => {
    it("escapes HTML special characters in title, content and attributes", () => {
      const html = generatePageHtml(
        {
          projectName: `Site </title><script> & "test" '1'`,
          routes: {
            "/": [sampleEl({ type: "heading", content: `<img src=x onerror="1"> & 'hi'` })],
          },
        },
        "/",
      );
      assert.match(html, /<title>Site &lt;\/title&gt;&lt;script&gt; &amp; &quot;test&quot; &#39;1&#39;<\/title>/);
      assert.match(html, /&lt;img src=x onerror=&quot;1&quot;&gt; &amp; &#39;hi&#39;/);
      assert.doesNotMatch(html, /<script>/);
      assert.match(html, new RegExp(`width: ${PAGE_WIDTH}px; height: ${PAGE_HEIGHT}px;`));
    });

    it("renders buttons as links when linked and native buttons otherwise", () => {
      const html = generatePageHtml(
        {
          projectName: "Demo",
          routes: {
            "/": [
              sampleEl({ type: "button", content: "Go", linkUrl: "/about" }),
              sampleEl({ type: "button", content: "Stay", linkUrl: "javascript:alert(1)" }),
              sampleEl({ type: "paragraph", content: "Read", linkUrl: "/contact" }),
            ],
            "/about": [],
            "/contact": [],
          },
        },
        "/",
      );
      assert.match(html, /<a href="about\.html" style="[^"]*">Go<\/a>/);
      assert.match(html, /<button type="button" style="[^"]*">Stay<\/button>/);
      assert.match(html, /<p style="[^"]*"><a href="contact\.html">Read<\/a><\/p>/);
    });

    it("renders an empty main page when a route is missing", () => {
      const html = generatePageHtml({ projectName: "Empty", routes: {} }, "/missing");
      assert.match(html, /<main class="page">\n  <\/main>/);
    });

    it("renders box, image, input, divider and custom pageStyles with escaping", () => {
      const html = generatePageHtml(
        {
          projectName: "Primitives",
          pageStyles: { "/": { backgroundColor: "#0f172a", height: 1800 } },
          routes: {
            "/": [
              { id: "b1", type: "box", x: 10, y: 10, ...ELEMENT_DEFAULTS.box },
              { id: "i1", type: "image", x: 20, y: 20, ...ELEMENT_DEFAULTS.image },
              {
                id: "i2",
                type: "image",
                x: 30,
                y: 30,
                ...ELEMENT_DEFAULTS.image,
                imageUrl: "https://example.com/a.png",
                altText: `Hero "img" <1>`,
                linkUrl: "/about",
              },
              {
                id: "i3",
                type: "image",
                x: 40,
                y: 40,
                ...ELEMENT_DEFAULTS.image,
                imageUrl: "javascript:alert(1)",
              },
              {
                id: "in1",
                type: "input",
                x: 50,
                y: 50,
                ...ELEMENT_DEFAULTS.input,
                placeholder: `Your "email" <here>`,
              },
              { id: "d1", type: "divider", x: 60, y: 60, ...ELEMENT_DEFAULTS.divider },
            ],
            "/about": [],
          },
        },
        "/",
      );
      assert.match(html, /background-color: #0f172a;/);
      assert.match(html, /height: 1800px;/);
      assert.match(html, /<div style="[^"]*background-color: #f1f5f9[^"]*"><\/div>/);
      assert.match(html, />Image placeholder<\/div>/);
      assert.match(html, /<a href="about\.html" style="[^"]*"><img src="https:\/\/example\.com\/a\.png" alt="Hero &quot;img&quot; &lt;1&gt;"/);
      assert.doesNotMatch(html, /javascript:alert/);
      assert.match(html, /<input type="text" placeholder="Your &quot;email&quot; &lt;here&gt;"/);
      assert.match(html, /<div style="[^"]*height: 2px;[^"]*background-color: #cbd5e1[^"]*"><\/div>/);
    });

    it("exports whitelisted font, shadow, opacity, padding and transparent fill safely", () => {
      const html = generatePageHtml(
        {
          projectName: "Styled",
          routes: {
            "/": [
              sampleEl({
                type: "heading",
                content: "Styled heading",
                fontFamily: "mono",
                fontWeight: "800",
                textAlign: "center",
                padding: 16,
                backgroundColor: "transparent",
                opacity: 0.5,
                boxShadow: "lg",
              }),
              sampleEl({
                type: "paragraph",
                content: "Unsafe fallback",
                fontFamily: "url(evil)",
                boxShadow: "0 0 1px red;background:url(evil)",
              }),
            ],
          },
        },
        "/",
      );
      assert.match(html, /font-family: &#39;Courier New&#39;, Courier, monospace/);
      assert.match(html, /font-weight: 800/);
      assert.match(html, /text-align: center/);
      assert.match(html, /padding: 16px/);
      assert.match(html, /background-color: transparent/);
      assert.match(html, /opacity: 0\.5/);
      assert.match(html, /box-shadow: 0 10px 25px rgba\(0, 0, 0, 0\.22\)/);
      assert.doesNotMatch(html, /url\(evil\)/);
    });

    it("includes Google Fonts stylesheet and pointer cursor on exported buttons", () => {
      const html = generatePageHtml(
        {
          projectName: "UX",
          routes: {
            "/": [
              sampleEl({ type: "button", content: "Hover me", linkUrl: "https://example.com" }),
              sampleEl({ type: "box", x: 10, y: 10, width: 100, height: 80 }),
            ],
          },
        },
        "/",
      );
      assert.match(html, /fonts\.googleapis\.com\/css2\?/);
      assert.match(html, /cursor: pointer/);
      assert.doesNotMatch(html, /Box \/ Card — drop elements inside/);
    });

    it("omits hidden elements and preserves layer stacking order in exported HTML", () => {
      const html = generatePageHtml(
        {
          projectName: "Layers",
          routes: {
            "/": [
              sampleEl({ id: "1", type: "paragraph", content: "Bottom" }),
              sampleEl({ id: "2", type: "paragraph", content: "Secret", hidden: true }),
              sampleEl({ id: "3", type: "heading", content: "Top" }),
            ],
          },
        },
        "/",
      );
      assert.doesNotMatch(html, /Secret/);
      assert.ok(html.indexOf("Bottom") < html.indexOf("Top"));
    });
  });

  describe("getZipFilename", () => {
    it("slugifies project names and falls back to site.zip", () => {
      assert.equal(getZipFilename("My Cool Site!"), "my-cool-site.zip");
      assert.equal(getZipFilename("  --Demo 2--  "), "demo-2.zip");
      assert.equal(getZipFilename("!!!"), "site.zip");
    });
  });
});

describe("routes", () => {
  it("normalizes routes and validates rename input", () => {
    const routes = { "/": [], "/about": [], "/contact": [] };
    assert.equal(normalizeRoute("  About "), "/about");
    assert.equal(getRouteError("/index", routes), "/index is reserved for the home page.");
    assert.equal(getRenameRouteError("company", "/about", routes), "Path must start with /.");
    assert.equal(getRenameRouteError("/my page", "/about", routes), "Spaces are not allowed.");
    assert.equal(getRenameRouteError("/contact", "/about", routes), "That route already exists.");
    assert.equal(getRenameRouteError("/", "/about", routes), "Enter a name, such as /about.");
    assert.equal(getRenameRouteError("/about", "/about", routes), null);
    assert.equal(getRenameRouteError("/Company", "/about", routes), null);
  });

  it("renames a route in place, protects '/', and rewrites matching linkUrls across all routes", () => {
    const routes = {
      "/": [
        sampleEl({ id: "1", linkUrl: "/about" }),
        sampleEl({ id: "2", linkUrl: "/About/?ref=nav#top" }),
        sampleEl({ id: "3", linkUrl: "about" }),
        sampleEl({ id: "4", linkUrl: "https://example.com/about" }),
        sampleEl({ id: "5", linkUrl: "example.com/about" }),
        sampleEl({ id: "6", linkUrl: "/about-us" }),
        sampleEl({ id: "7", linkUrl: "mailto:about@example.com" }),
      ],
      "/about": [sampleEl({ id: "8", linkUrl: "/about" })],
      "/contact": [sampleEl({ id: "9", linkUrl: "/about#form" })],
    };

    assert.equal(renameRoute(routes, "/", "/home"), routes);

    const renamed = renameRoute(routes, "/about", "/company");
    assert.deepEqual(Object.keys(renamed), ["/", "/company", "/contact"]);
    assert.deepEqual(
      renamed["/"].map((el) => el.linkUrl),
      [
        "/company",
        "/company?ref=nav#top",
        "/company",
        "https://example.com/about",
        "example.com/about",
        "/about-us",
        "mailto:about@example.com",
      ],
    );
    assert.equal(renamed["/company"][0].linkUrl, "/company");
    assert.equal(renamed["/contact"][0].linkUrl, "/company#form");
  });

  it("deletes a non-root route and protects '/'", () => {
    const routes = { "/": [sampleEl({ id: "1" })], "/about": [sampleEl({ id: "2" })] };
    assert.equal(deleteRoute(routes, "/"), routes);
    const next = deleteRoute(routes, "/about");
    assert.deepEqual(Object.keys(next), ["/"]);
    assert.equal(Object.hasOwn(next, "/about"), false);
  });
});

describe("preview", () => {
  const routes = { "/": [], "/about": [], "/product": [] };

  it("resolves internal route links, anchors, external links and drops unsafe schemes", () => {
    assert.deepEqual(resolvePreviewLink("/about", routes), { kind: "route", route: "/about" });
    assert.deepEqual(resolvePreviewLink("about.html", routes), { kind: "route", route: "/about" });
    assert.deepEqual(resolvePreviewLink("product.html#specs", routes), { kind: "route", route: "/product" });
    assert.deepEqual(resolvePreviewLink("index.html", routes), { kind: "route", route: "/" });
    assert.deepEqual(resolvePreviewLink("/", routes), { kind: "route", route: "/" });
    assert.deepEqual(resolvePreviewLink("/missing", routes), { kind: "ignore" });
    assert.deepEqual(resolvePreviewLink("#section", routes), { kind: "anchor", href: "#section" });
    assert.deepEqual(resolvePreviewLink("https://example.com", routes), {
      kind: "external",
      href: "https://example.com",
    });
    assert.deepEqual(resolvePreviewLink("mailto:hi@example.com", routes), {
      kind: "external",
      href: "mailto:hi@example.com",
    });
    assert.deepEqual(resolvePreviewLink("javascript:alert(1)", routes), { kind: "ignore" });
  });
});

describe("sectionPresets", () => {
  const allowedTypes = new Set(["heading", "paragraph", "button", "box", "image", "input", "divider"]);

  it("generates unique IDs, valid types and canvas-bounded geometry for every preset", () => {
    assert.deepEqual(
      SECTION_PRESETS.map((p) => p.id),
      ["navbar", "hero", "cards", "footer"],
    );

    const ids = new Set();
    for (const preset of SECTION_PRESETS) {
      const { elements, nextHeight } = instantiateSection(preset.id, [], 1500);
      assert.ok(elements.length > 0);
      assert.ok(nextHeight >= 1500);
      for (const el of elements) {
        assert.ok(allowedTypes.has(el.type));
        assert.ok(!ids.has(el.id), `duplicate id ${el.id}`);
        ids.add(el.id);
        assert.ok(el.x >= 0 && el.x < 1000);
        assert.ok(el.y >= 0);
      }
    }
  });

  it("stacks new sections below existing elements and expands page height when needed", () => {
    const existing = [{ id: "e1", type: "box", x: 0, y: 1200, width: 200, height: 250 }];
    const { elements, nextHeight } = instantiateSection("hero", existing, 1500);
    assert.ok(elements[0].y >= 1470);
    assert.ok(nextHeight > 1500);
  });
});

describe("templates", () => {
  const allowedTypes = new Set(["heading", "paragraph", "button", "box", "image", "input", "divider"]);

  it("registers all Stage 2 starter templates with valid metadata, routes, geometry, links and HTML export", () => {
    assert.deepEqual(TEMPLATE_CATEGORIES, [
      "All",
      "Starter",
      "E-Commerce",
      "Music & Media",
      "SaaS & Business",
      "Portfolio",
      "Dashboard",
      "Blog & Media",
      "Business",
    ]);
    assert.deepEqual(
      TEMPLATES.map((t) => t.id),
      [
        "blank-canvas",
        "shopflow-ecommerce",
        "pulse-music-app",
        "launchpad-saas",
        "folio-portfolio",
        "pulseops-dashboard",
        "chronicle-blog",
        "bistro-restaurant",
      ],
    );

    for (const template of TEMPLATES) {
      assert.ok(template.name && template.category && template.description);
      assert.ok(Object.hasOwn(template.routes, "/"), `${template.id} missing / route`);

      const first = instantiateTemplate(template.id);
      const second = instantiateTemplate(template.id);
      const idsA = new Set();
      const idsB = new Set();

      for (const [route, elements] of Object.entries(first.routes)) {
        const html = generatePageHtml(first, route);
        assert.match(html, /<!DOCTYPE html>/);
        const pageStyle = getPageStyle(first, route);
        assert.ok(pageStyle.height >= 100);

        for (const el of elements) {
          assert.ok(allowedTypes.has(el.type), `${template.id}:${route} invalid type ${el.type}`);
          assert.ok(!idsA.has(el.id), `${template.id} duplicate id ${el.id}`);
          idsA.add(el.id);
          assert.ok(el.x >= 0 && el.x < PAGE_WIDTH, `${template.id}:${route} x out of bounds: ${el.x}`);
          assert.ok(el.y >= 0, `${template.id}:${route} y negative: ${el.y}`);
          if (el.width != null) {
            assert.ok(el.x + el.width <= PAGE_WIDTH, `${template.id}:${route} width overflows canvas: ${el.x + el.width}`);
          }
          if (el.linkUrl && el.linkUrl.startsWith("/")) {
            assert.ok(Object.hasOwn(template.routes, el.linkUrl), `${template.id}:${route} dead link ${el.linkUrl}`);
          }
          if (el.type === "image" && el.imageUrl) {
            assert.match(el.imageUrl, /^data:image\/svg\+xml;base64,/);
          }
        }
      }

      for (const elements of Object.values(second.routes)) {
        for (const el of elements) {
          assert.ok(!idsB.has(el.id));
          assert.ok(!idsA.has(el.id), `${template.id} reused id across instantiations`);
          idsB.add(el.id);
        }
      }
    }
  });
});
