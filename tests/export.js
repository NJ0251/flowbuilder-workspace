// The whole user journey: sign up, build linked pages, save, reopen, export,
// then open the unzipped files and compare them with the canvas.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import {
  clientRequire, connectTestDb, createReporter, launchBrowser, OUTPUT, PASSWORD, screenshot, startBackend, startClient, stop, uniqueEmail,
} from "./helpers.js";

const API_PORT = 5057;
const WEB_PORT = 5185;
const WEB = `http://localhost:${WEB_PORT}`;
const PROJECT_NAME = "Demo </title><script>window.__x=1</script>";
const HEADING_TEXT = '<script>window.__x=1</script> & "Hi"';
const BUTTON_TEXT = "<b>About</b>";

const { check, fail, finish } = createReporter();
const email = uniqueEmail("export");
const db = await connectTestDb();
let backend, client, browser;

// Position relative to the page, size, and every style that affects appearance
const measure = (page, root, selector) =>
  page.evaluate(([rootSelector, elementSelector]) => {
    const origin = document.querySelector(rootSelector).getBoundingClientRect();
    const round = (value) => Math.round(value * 10) / 10;
    return [...document.querySelectorAll(elementSelector)].map((el) => {
      const rect = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        text: el.textContent,
        box: [rect.left - origin.left, rect.top - origin.top, rect.width, rect.height].map(round),
        style: [
          s.color, s.backgroundColor, s.fontFamily, s.fontSize, s.fontWeight, s.lineHeight, s.letterSpacing,
          s.padding, s.borderTopWidth, s.borderTopColor, s.borderRadius, s.textAlign, s.opacity, s.boxShadow, s.objectFit,
        ],
      };
    });
  }, [root, selector]);

try {
  [backend, client] = await Promise.all([
    startBackend({ port: API_PORT, uri: db.uri }),
    startClient({ port: WEB_PORT, apiPort: API_PORT }),
  ]);
  check("backend and frontend start", true);
  browser = await launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: WEB });
  const page = await context.newPage();
  page.setDefaultTimeout(9000);

  const errors = [];
  const watch = (target) => {
    target.on("pageerror", (e) => errors.push(e.message));
    target.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  };
  watch(page);
  page.on("dialog", (d) => {
    errors.push(`dialog: ${d.message()}`);
    return d.accept();
  });

  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = (name) => page.getByLabel(name, { exact: true });
  const saved = () => page.locator("header [role=status]", { hasText: "All changes saved" }).waitFor();
  const firstElement = page.locator("[data-element-id]").first();

  // Landing and accounts
  await page.goto(`${WEB}/nope`);
  await page.waitForURL(`${WEB}/`);
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.waitForLoadState("networkidle");
  await screenshot(page, "landing", { fullPage: true });
  check("landing has no dead links", (await page.locator('a[href^="#"], a[href=""]').count()) === 0);
  await page.getByRole("link", { name: "Sign up" }).click();
  await page.getByRole("heading", { name: "Create your account" }).waitFor();
  await field("Email").fill(email);
  await field("Password").fill(PASSWORD);
  await button("Sign up").click();
  await page.getByText("Account created").waitFor();
  await field("Password").fill("bad");
  await button("Log in").click();
  await page.getByRole("alert").waitFor();
  await screenshot(page, "login-error");
  check("sign up works; wrong password shows inline", (await page.getByRole("alert").textContent()) === "Invalid credentials.");
  errors.length = 0; // the rejected login logs a 400
  await field("Password").fill(PASSWORD);
  await button("Log in").click();
  await page.getByText("No projects yet").waitFor();
  await screenshot(page, "dashboard-empty");
  check("empty dashboard has New Project", (await page.getByRole("link", { name: "New Project" }).count()) === 1);
  const userId = String((await db.users.findOne({ email }))._id);

  // Build two linked pages
  await page.getByRole("link", { name: "New Project" }).click();
  await field("Project name").fill(PROJECT_NAME);

  const dragSelected = async (dx, dy) => {
    const box = await page.locator("[data-element-id].outline-blue-600").boundingBox();
    const grabX = box.x + Math.min(8, box.width / 2);
    const grabY = box.y + Math.min(8, box.height / 2);
    await page.mouse.move(grabX, grabY);
    await page.mouse.down();
    await page.mouse.move(grabX + dx, grabY + dy, { steps: 5 });
    await page.mouse.up();
  };
  const add = async (type, fields, [dx, dy]) => {
    await button(type).click();
    for (const [label, value] of Object.entries(fields)) await field(label).fill(value);
    await dragSelected(dx, dy);
  };
  await add("Heading", { Text: HEADING_TEXT, "Font size (px)": "36" }, [50, 20]);
  await add("Paragraph", { Text: "A plain line of text", "Text color": "#0f766e" }, [50, 120]);
  await add("Button", { Text: BUTTON_TEXT, "Text color": "#facc15", Link: "/about" }, [50, 200]);
  await add("Button", { Text: "No link", "Text color": "#22d3ee" }, [250, 200]);
  await add("Paragraph", {
    Text: "A long paragraph that has to wrap because it sits near the right edge of the page", Link: "example.com",
  }, [550, 300]);
  await add("Paragraph", { Text: "bad link", Link: "javascript:alert(1)" }, [50, 400]);

  await button("Add page").click();
  await page.getByLabel("New page path").fill("/about");
  await page.keyboard.press("Enter");
  await add("Heading", { Text: "About us" }, [50, 20]);
  await field("Font weight").selectOption("600");
  await page.getByRole("group", { name: "Text align" }).getByRole("button", { name: "center" }).click();
  await field("Font family").selectOption("mono");
  await add("Button", { Text: "Home", "Text color": "#f87171", Link: "/" }, [50, 120]);
  await button("Box / Card").click();
  await field("Padding (px)").fill("16");
  await field("Shadow").selectOption("md");
  await field("Opacity").fill("85");
  await dragSelected(200, 200);
  await button("Box / Card").first().click();
  await field("Opacity").fill("0");
  await field("Padding (px)").fill("0");
  await field("Border width (px)").fill("0");
  await dragSelected(500, 420);
  await button("Image").click();
  await field("Object fit").selectOption("contain");
  await dragSelected(200, 380);
  await button("Input").click();
  await field("Placeholder").fill("Search...");
  await dragSelected(500, 200);
  await button("Divider").click();
  await dragSelected(50, 320);
  await button("Paragraph").click();
  await field("Text").fill("Hidden draft");
  await page.getByRole("button", { name: "Hide Hidden draft", exact: true }).click();
  await page.getByTestId("canvas").click({ position: { x: 800, y: 800 } });
  await field("Page background color").fill("#f8fafc");
  await field("Page height (px)").fill("1600");
  await button("Save").click();
  await saved();
  const url = page.url();

  const measureCanvas = async () => {
    const pages = {};
    for (const [route, file] of [["/", "index.html"], ["/about", "about.html"]]) {
      await button(route).click();
      await firstElement.waitFor();
      pages[file] = await measure(page, "[data-testid=canvas]", "[data-element-id]");
    }
    return pages;
  };
  const canvasPages = await measureCanvas();
  const aboutButton = canvasPages["index.html"].find(({ text }) => text === BUTTON_TEXT);
  check("button colors show on canvas", aboutButton.style[0] === "rgb(250, 204, 21)", aboutButton);
  await button("/").click();
  await screenshot(page, "editor");

  await page.reload();
  await firstElement.waitFor();
  check("refresh keeps every element, style and position", isDeepStrictEqual(await measureCanvas(), canvasPages));
  await page.getByLabel("Back to dashboard").click();
  await page.getByText("2 pages").waitFor();
  await screenshot(page, "dashboard");
  await page.getByText(PROJECT_NAME).click();
  await page.waitForURL(url);
  await firstElement.waitFor();
  check("reopen keeps everything; one project stored",
    isDeepStrictEqual(await measureCanvas(), canvasPages) && (await db.projects.countDocuments({ userId })) === 1);

  // Code panel and ZIP
  await button("/").click();
  await button("Code").click();
  const code = await page.locator("pre code").textContent();
  check("live code shows escaped text", code.includes("&lt;script&gt;window.__x=1&lt;/script&gt; &amp; &quot;Hi&quot;"));
  await page.getByLabel("Copy this page's HTML").click();
  await page.getByText("Copied").waitFor();
  const copied = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, "\n");

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByLabel("Download ZIP").click()]);
  const zip = await clientRequire("jszip").loadAsync(fs.readFileSync(await download.path()));
  const siteDir = path.join(OUTPUT, "site");
  fs.rmSync(siteDir, { recursive: true, force: true });
  fs.mkdirSync(siteDir);
  const files = Object.keys(zip.files).sort();
  for (const file of files) fs.writeFileSync(path.join(siteDir, file), await zip.files[file].async("nodebuffer"));
  check("ZIP has one file per page", isDeepStrictEqual(files, ["about.html", "index.html"]), files);
  check("copied, live and exported HTML are identical",
    code === fs.readFileSync(path.join(siteDir, "index.html"), "utf8") && copied === code);

  // The unzipped site
  const site = await context.newPage();
  site.setDefaultTimeout(9000);
  watch(site);
  const open = (file) => site.goto(pathToFileURL(path.join(siteDir, file)).href);
  for (const file of files) {
    await open(file);
    const exported = await measure(site, ".page", ".page > *");
    const differences = exported.filter((el, i) => !isDeepStrictEqual(el, canvasPages[file][i]));
    check(`${file}: text, position, size and style match canvas`,
      exported.length === canvasPages[file].length && differences.length === 0, [differences, canvasPages[file]]);
  }
  await open("about.html");
  check("about.html applies custom page background color and height",
    await site.evaluate(() => {
      const s = getComputedStyle(document.querySelector(".page"));
      return s.backgroundColor === "rgb(248, 250, 252)" && s.height === "1600px";
    }));
  check("about.html omits hidden layer and box helper watermark",
    (await site.getByText("Hidden draft").count()) === 0 &&
    (await site.getByText("Box / Card — drop elements inside").count()) === 0);
  check("about.html buttons show pointer cursor",
    (await site.getByText("Home").evaluate((el) => getComputedStyle(el).cursor)) === "pointer");
  check("about.html preserves opacity: 0, padding: 0, borderWidth: 0",
    await site.evaluate(() =>
      [...document.querySelectorAll(".page > div")].some((el) => {
        const s = getComputedStyle(el);
        return s.opacity === "0" && s.padding === "0px" && s.borderTopWidth === "0px";
      }),
    ));
  await open("index.html");
  await site.screenshot({ path: path.join(OUTPUT, "exported-site.png") });
  check("no injected script or <b> in export",
    (await site.evaluate(() => window.__x === undefined && !document.querySelector("script, b"))) && (await site.title()) === PROJECT_NAME);
  const hrefs = await site.locator("a").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  check("links: domain gets https, javascript: dropped", isDeepStrictEqual(hrefs, ["about.html", "https://example.com"]), hrefs);
  await site.getByText(BUTTON_TEXT).click();
  await site.waitForURL("**/about.html");
  await site.getByText("Home").click();
  await site.waitForURL("**/index.html");
  check("unzipped pages link both ways", true);
  check("no errors or popups in app or export", errors.length === 0, errors);

  // Logging out and small screens
  await page.getByLabel("Back to dashboard").click();
  await button("Log out").click();
  await page.waitForURL(`${WEB}/`);
  await page.goto(url);
  await page.waitForURL("**/login");
  check("log out blocks the editor", true);
  await page.setViewportSize({ width: 375, height: 700 });
  for (const route of ["/", "/login"]) {
    await page.goto(WEB + route);
    await page.getByRole("heading", { level: 1 }).waitFor();
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    check(`${route} fits a 375px phone`, width <= 375, width);
  }
} catch (error) {
  fail(error);
} finally {
  await browser?.close();
  await Promise.all([stop(backend), stop(client)]);
  await db.cleanUp([email]);
}
finish();
