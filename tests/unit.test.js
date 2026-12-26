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

const { getElementStyle, getReactStyle, PAGE_HEIGHT, PAGE_WIDTH } = await import(
  "../flowbuilder-client/src/lib/elementStyle.js"
);
const { generatePageHtml, getZipFilename, resolveHref, routeToFilename } = await import(
  "../flowbuilder-client/src/lib/exportHtml.js"
);
const { deleteRoute, getRenameRouteError, getRouteError, normalizeRoute, renameRoute } = await import(
  "../flowbuilder-client/src/lib/routes.js"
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
