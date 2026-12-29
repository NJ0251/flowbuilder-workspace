// Editor checks in a real browser: layout, editing, saving, refreshing and errors.
import {
  connectTestDb, createReporter, launchBrowser, PASSWORD, screenshot, startBackend, startClient, stop, uniqueEmail,
} from "./helpers.js";

const API_PORT = 5056;
const WEB_PORT = 5174;
const WEB = `http://localhost:${WEB_PORT}`;
const { check, fail, finish } = createReporter();
const email = uniqueEmail("editor");
const db = await connectTestDb();
let backend, client, browser;

try {
  [backend, client] = await Promise.all([
    startBackend({ port: API_PORT, uri: db.uri }),
    startClient({ port: WEB_PORT, apiPort: API_PORT }),
  ]);
  browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  page.setDefaultTimeout(9000);

  const errors = [];
  const dialogs = [];
  let acceptDialogs = true;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("dialog", (d) => {
    dialogs.push(`${d.type()}:${d.message()}`);
    return acceptDialogs ? d.accept() : d.dismiss();
  });

  const button = (name) => page.getByRole("button", { name, exact: true });
  const status = (text) => page.locator("header [role=status]", { hasText: text }).waitFor();
  const alert = (text) => page.getByRole("alert").filter({ hasText: text });
  const nameInput = page.getByLabel("Project name");
  const canvas = page.getByTestId("canvas");
  const heading = canvas.locator("h1");
  const paragraph = canvas.locator("p");

  // Accounts
  await page.goto(`${WEB}/editor/new`);
  await page.waitForURL("**/login");
  check("no token -> /login", true);
  await button("Create an account").click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await button("Sign up").click();
  await page.getByText("Account created").waitFor();
  await page.getByLabel("Password").fill("wrong");
  await button("Log in").click();
  await alert("Invalid credentials.").waitFor();
  check("wrong password shows inline error", true);
  await page.getByLabel("Password").fill(PASSWORD);
  await button("Log in").click();
  await page.waitForURL("**/dashboard");
  const userId = String((await db.users.findOne({ email }))._id);

  await page.getByRole("link", { name: "New Project" }).click();
  await page.waitForURL("**/editor/new");
  await status("Not saved yet");
  check("new project opens at /editor/new", true);

  // Layout: distance from each canvas edge to the visible stage, at both scroll extremes
  const measureStage = () =>
    page.evaluate(() => {
      const stage = document.querySelector("[data-testid=stage]");
      const canvasEl = document.querySelector("[data-testid=canvas]");
      const gaps = () => {
        const s = stage.getBoundingClientRect();
        const c = canvasEl.getBoundingClientRect();
        return {
          left: c.left - s.left, top: c.top - s.top,
          right: s.left + stage.clientWidth - c.right, bottom: s.top + stage.clientHeight - c.bottom,
          width: c.width, height: c.height,
        };
      };
      stage.scrollTo(0, 0);
      const start = gaps();
      stage.scrollTo(1e5, 1e5);
      const end = gaps();
      stage.scrollTo(0, 0);
      const { scrollWidth, scrollHeight } = document.documentElement;
      return { start, end, scrollWidth, scrollHeight };
    });
  let layout = await measureStage();
  check("canvas is 1000x1500", layout.start.width === 1000 && layout.start.height === 1500, layout);
  check("all four edges reachable at 1366x768",
    layout.start.left >= 0 && layout.start.top >= 0 && layout.end.right >= 0 && layout.end.bottom >= 0, layout);
  check("page itself does not scroll", layout.scrollWidth <= 1366 && layout.scrollHeight <= 768, layout);
  await page.setViewportSize({ width: 1920, height: 1080 });
  layout = await measureStage();
  check("canvas centered at 1920", Math.abs(layout.start.left - layout.start.right) <= 1, layout);
  await page.setViewportSize({ width: 1366, height: 768 });

  // Editing
  await button("Heading").click();
  await page.getByLabel("Text", { exact: true }).fill("Hello");
  await status("Unsaved changes");
  check("status shows unsaved changes", true);
  const box = await heading.boundingBox();
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + 210, box.y + 110, { steps: 6 });
  await page.mouse.up();
  const position = await heading.evaluate((el) => `${el.style.left},${el.style.top}`);
  check("drag moves by 200,100", position === "250px,150px", position);
  await heading.dblclick();
  await page.getByLabel("Edit text").fill("Hello again");
  await page.keyboard.press("Enter");
  check("double-click edits text", (await heading.textContent()) === "Hello again");

  await button("Paragraph").click();
  const outline = (locator) =>
    locator.evaluate((el) => `${getComputedStyle(el).outlineWidth} ${getComputedStyle(el).outlineColor}`);
  const selected = await outline(paragraph);
  await page.mouse.move(5, 5);
  const idle = await outline(heading);
  await heading.hover();
  await page.waitForTimeout(250);
  const hovered = await outline(heading);
  check("idle, hover and selected outlines differ", new Set([selected, idle, hovered]).size === 3, [selected, idle, hovered]);
  await canvas.click({ position: { x: 600, y: 400 } });
  await paragraph.click();
  await page.keyboard.press("Delete");
  check("Delete removes element", (await paragraph.count()) === 0);
  await button("Button").click();
  await page.getByLabel("Link", { exact: true }).fill("/about");

  // Pages
  await button("Add page").click();
  const pagePath = page.getByLabel("New page path");
  for (const [path, message] of [["/a/b", "Use letters"], ["/index", "reserved"], ["/", "Enter a name"]]) {
    await pagePath.fill(path);
    await page.keyboard.press("Enter");
    check(`page "${path}" rejected inline`, (await alert(message).count()) === 1);
  }
  await pagePath.fill("About");
  await page.keyboard.press("Enter");
  await button("Paragraph").click();

  // Saving, including an edit made while the first save is still running
  await page.route("**/api/project/save", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900));
    await route.continue();
  });
  await button("Save").click();
  await status("Saving");
  check("Save disabled while saving", await button("Save").isDisabled());
  await nameInput.fill("Demo site");
  await page.waitForURL(/editor\/[a-f0-9]{24}$/);
  await status("Unsaved changes");
  check("edit made during save stays unsaved", (await nameInput.inputValue()) === "Demo site");
  await page.unroute("**/api/project/save");
  await button("Save").click();
  await status("All changes saved");

  // Refreshing
  const url = page.url();
  dialogs.length = 0;
  await page.reload();
  await heading.waitFor();
  check("refresh when saved: no prompt, same url", dialogs.length === 0 && page.url() === url, dialogs);
  check("refresh restores content",
    (await heading.textContent()) === "Hello again" &&
    (await heading.evaluate((el) => el.style.left)) === "250px" &&
    (await button("/about").count()) === 1 &&
    (await canvas.getByTitle("Links to: /about").count()) === 1);
  await heading.click();
  await page.waitForTimeout(100);
  await status("All changes saved");
  check("plain click does not mark unsaved", true);
  await nameInput.fill("Demo site 2");
  await button("Save").click();
  await status("All changes saved");
  check("save after refresh: still one project", (await db.projects.countDocuments({ userId })) === 1);

  // Leaving with unsaved work
  await nameInput.fill("Draft");
  acceptDialogs = false;
  dialogs.length = 0;
  await page.getByLabel("Back to dashboard").click();
  check("leaving with unsaved edits asks first", dialogs.length === 1 && page.url() === url, dialogs);
  acceptDialogs = true;
  dialogs.length = 0;
  await page.reload();
  await heading.waitFor();
  check("refresh with unsaved edits warns, then loads saved copy",
    dialogs[0]?.startsWith("beforeunload") && (await nameInput.inputValue()) === "Demo site 2", dialogs);
  const unexpected = errors.filter((message) => !message.includes("400")); // the wrong-password attempt
  check("no console errors in normal flow", unexpected.length === 0, unexpected);

  // Failures
  await nameInput.fill("");
  await button("Save").click();
  await alert("Give your project a name").waitFor();
  check("blank name shows error", true);
  await nameInput.fill("Offline edit");
  await stop(backend);
  await button("Save").click();
  await alert("Can't reach the server").waitFor();
  await status("Not saved");
  check("stopped backend: visible error, edits kept", (await nameInput.inputValue()) === "Offline edit");
  await screenshot(page, "editor-error");
  backend = await startBackend({ port: API_PORT, uri: db.uri });
  await button("Save").click();
  await status("All changes saved");
  check("retry after backend returns works", (await page.getByRole("alert").count()) === 0);
  await page.getByLabel("Back to dashboard").click();
  await page.getByText("Offline edit").click();
  await heading.waitFor();
  check("reopen from dashboard works", page.url() === url);

  await db.projects.insertOne({ projectName: "Legacy", userId, pages: { index: [] }, updatedAt: new Date() });
  await page.goto(`${WEB}/dashboard`);
  await page.getByText("Legacy").click();
  await status("All changes saved");
  check("old-format project opens blank", (await page.locator("[data-element-id]").count()) === 0);
  await page.goto(`${WEB}/editor/000000000000000000000000`);
  await alert("Project not found.").waitFor();
  check("unknown project shows message", true);

  // New primitives, resize handle, and Page Settings persistence
  await page.goto(url);
  await heading.waitFor();
  await canvas.click({ position: { x: 700, y: 600 } });
  await page.getByRole("heading", { name: "Page Settings" }).waitFor();
  await page.getByLabel("Page background color").fill("#e2e8f0");
  await page.getByLabel("Page height (px)").fill("1800");
  check("page settings update canvas background and height",
    (await canvas.evaluate((el) => el.style.backgroundColor)) === "rgb(226, 232, 240)" &&
    (await canvas.evaluate((el) => el.style.height)) === "1800px");

  await page.getByLabel("Search elements").fill("Box");
  await button("Box / Card").click();
  await page.getByLabel("Search elements").fill("");
  await page.getByLabel("Y (px)").fill("420");
  const boxEl = canvas.locator("[data-element-id]").last();
  const boxBefore = await boxEl.boundingBox();
  const seHandle = page.locator('[data-resize-handle="se"]');
  await seHandle.waitFor();
  const handleBox = await seHandle.boundingBox();
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(handleBox.x + handleBox.width / 2 + 60, handleBox.y + handleBox.height / 2 + 40, { steps: 5 });
  await page.mouse.up();
  const boxAfter = await boxEl.boundingBox();
  check("resize handle changes width/height without dragging origin",
    boxAfter.width === boxBefore.width + 60 &&
    boxAfter.height === boxBefore.height + 40 &&
    boxAfter.x === boxBefore.x &&
    boxAfter.y === boxBefore.y, { boxBefore, boxAfter });

  await button("Image").click();
  await page.getByLabel("Y (px)").fill("620");
  check("image without URL shows placeholder", (await canvas.getByText("Image placeholder").count()) === 1);
  await button("Input").click();
  await page.getByLabel("Placeholder").fill("Your email");
  await page.getByLabel("Y (px)").fill("320");
  check("input renders placeholder", (await canvas.locator('input[placeholder="Your email"]').count()) === 1);
  await button("Divider").click();
  await page.getByLabel("Y (px)").fill("280");
  check("divider renders horizontal line",
    (await canvas.locator("[data-element-id]").last().evaluate((el) => el.style.height)) === "2px");

  await button("Save").click();
  await status("All changes saved");
  await page.reload();
  await heading.waitFor();
  check("pageStyles and new primitives persist after reload",
    (await canvas.evaluate((el) => el.style.backgroundColor)) === "rgb(226, 232, 240)" &&
    (await canvas.evaluate((el) => el.style.height)) === "1800px" &&
    (await canvas.getByText("Image placeholder").count()) === 1 &&
    (await canvas.locator('input[placeholder="Your email"]').count()) === 1);

  // Full Style Inspector: Layout X/Y, Typography, Appearance (shadow/opacity/transparent), and Object fit
  await heading.click();
  await page.getByLabel("X (px)").fill("240");
  await page.getByLabel("Y (px)").fill("160");
  await page.getByLabel("Padding (px)").fill("14");
  await page.getByLabel("Font family").selectOption("serif");
  await page.getByLabel("Font weight").selectOption("800");
  await page.getByRole("group", { name: "Text align" }).getByRole("button", { name: "center" }).click();
  await page.getByLabel("Shadow").selectOption("md");
  await page.getByLabel("Opacity").fill("75");
  await page.getByRole("button", { name: "Clear" }).click();
  await canvas.getByText("Image placeholder").click();
  await page.getByLabel("Object fit").selectOption("contain");
  await button("Save").click();
  await status("All changes saved");
  await page.reload();
  await heading.waitFor();
  const hStyles = await heading.evaluate((el) => ({
    left: el.style.left,
    top: el.style.top,
    padding: el.style.padding,
    fontFamily: el.style.fontFamily,
    fontWeight: el.style.fontWeight,
    textAlign: el.style.textAlign,
    boxShadow: el.style.boxShadow,
    opacity: el.style.opacity,
    backgroundColor: el.style.backgroundColor,
  }));
  check("style inspector updates persist after reload",
    hStyles.left === "240px" &&
    hStyles.top === "160px" &&
    hStyles.padding === "14px" &&
    hStyles.fontFamily.includes("Georgia") &&
    hStyles.fontWeight === "800" &&
    hStyles.textAlign === "center" &&
    hStyles.boxShadow.includes("rgba(0, 0, 0, 0.16)") &&
    hStyles.opacity === "0.75" &&
    hStyles.backgroundColor === "transparent", hStyles);
  await canvas.getByText("Image placeholder").click();
  check("image objectFit persists in inspector after reload",
    (await page.getByLabel("Object fit").inputValue()) === "contain");

  // Milestone 3: Undo/Redo, keyboard shortcuts, Layers (reorder/lock/hide), Zoom drag, Alignment guides
  await page.goto(`${WEB}/editor/new`);
  await status("Not saved yet");
  await button("Heading").click();
  await page.getByLabel("Text", { exact: true }).fill("Layer A");
  await page.getByLabel("X (px)").fill("100");
  await page.getByLabel("Y (px)").fill("100");
  await button("Paragraph").click();
  await page.getByLabel("Text", { exact: true }).fill("Layer B");
  await page.getByLabel("X (px)").fill("100");
  await page.getByLabel("Y (px)").fill("200");

  // Shortcuts must NOT fire while focused in an inspector input
  const textInput = page.getByLabel("Text", { exact: true });
  await textInput.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Delete");
  check("shortcuts ignored while typing in inspector input",
    (await canvas.getByText("Layer B").count()) === 1 &&
    (await canvas.getByText("Layer B").evaluate((el) => el.style.left)) === "100px");

  // Arrow nudge (1px and Shift+10px) + Escape deselect
  await canvas.getByText("Layer B").click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Shift+ArrowDown");
  check("arrow keys nudge 1px and Shift+arrow nudges 10px",
    (await canvas.getByText("Layer B").evaluate((el) => `${el.style.left},${el.style.top}`)) === "101px,210px");
  await page.keyboard.press("Escape");
  check("Escape deselects element and shows Page Settings",
    (await page.getByRole("heading", { name: "Page Settings" }).count()) === 1);

  // Undo & Redo (toolbar buttons and Ctrl+Z / Ctrl+Y)
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  check("Undo reverts last nudge",
    (await canvas.getByText("Layer B").evaluate((el) => `${el.style.left},${el.style.top}`)) === "101px,200px");
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  check("Redo reapplies nudge",
    (await canvas.getByText("Layer B").evaluate((el) => `${el.style.left},${el.style.top}`)) === "101px,210px");

  // Layers: topmost first, drag-and-drop reorder updates DOM stacking order
  const layersSection = page.locator("section", { has: page.getByRole("heading", { name: "Layers", exact: true }) });
  check("Layers panel shows topmost layer first",
    (await layersSection.locator("li button").first().textContent()) === "Layer B");
  await layersSection.locator("li").nth(0).dragTo(layersSection.locator("li").nth(1));
  check("drag-and-drop reorders layers and DOM stacking",
    (await layersSection.locator("li button").first().textContent()) === "Layer A" &&
    (await canvas.locator("[data-element-id]").first().textContent()) === "Layer B");

  // Lock blocks drag, nudge and delete, while still allowing selection/unlock
  await page.getByRole("button", { name: "Lock Layer B", exact: true }).click();
  await canvas.getByText("Layer B").click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Delete");
  check("locked layer cannot be nudged or deleted",
    (await canvas.getByText("Layer B").count()) === 1 &&
    (await canvas.getByText("Layer B").evaluate((el) => el.style.left)) === "101px");

  // Duplicate locked layer via Ctrl+D creates an unlocked copy offset by +20,+20
  await page.keyboard.press("Control+d");
  check("Ctrl+D duplicates selected element offset by +20,+20 and unlocks copy",
    (await canvas.getByText("Layer B").count()) === 2 &&
    (await canvas.getByText("Layer B").last().evaluate((el) => `${el.style.left},${el.style.top}`)) === "121px,230px");
  await page.keyboard.press("Delete"); // deletes unlocked duplicate
  await page.getByRole("button", { name: "Unlock Layer B", exact: true }).click();

  // Hide removes from canvas, still selectable in Layers panel, show brings it back
  await page.getByRole("button", { name: "Hide Layer B", exact: true }).click();
  check("hidden layer is removed from canvas but remains in Layers panel",
    (await canvas.getByText("Layer B").count()) === 0 &&
    (await layersSection.getByText("Layer B").count()) === 1);
  await page.getByRole("button", { name: "Show Layer B", exact: true }).click();
  check("showing layer restores it on canvas", (await canvas.getByText("Layer B").count()) === 1);

  // Zoom drag: at 50% zoom, dragging pointer by 50px moves element by 100px in canvas coords
  await page.getByRole("button", { name: "Zoom out", exact: true }).click(); // 75%
  await page.getByRole("button", { name: "Zoom out", exact: true }).click(); // 50%
  check("zoom readout shows 50%", (await page.getByRole("button", { name: "Reset zoom", exact: true }).textContent()) === "50%");
  const layerA = canvas.getByText("Layer A");
  const aBefore = await layerA.evaluate((el) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) }));
  const aRect = await layerA.boundingBox();
  await page.mouse.move(aRect.x + aRect.width / 2, aRect.y + aRect.height / 2);
  await page.mouse.down();
  await page.mouse.move(aRect.x + aRect.width / 2 + 50, aRect.y + aRect.height / 2 + 25, { steps: 5 });
  await page.mouse.up();
  const aAfter = await layerA.evaluate((el) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) }));
  check("dragging at 50% zoom scales pointer deltas accurately",
    aAfter.x - aBefore.x === 100 && aAfter.y - aBefore.y === 50, { aBefore, aAfter });
  // Coalescing check: one drag equals one undo step
  await page.keyboard.press("Control+z");
  const aUndone = await layerA.evaluate((el) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) }));
  check("entire drag coalesces into a single undo step", aUndone.x === aBefore.x && aUndone.y === aBefore.y, { aBefore, aUndone });
  await page.getByRole("button", { name: "Reset zoom", exact: true }).click();

  // Smart alignment guide when dragging element near canvas center x=500
  const layerABox = await layerA.boundingBox();
  const canvasBox = await canvas.boundingBox();
  await page.mouse.move(layerABox.x + layerABox.width / 2, layerABox.y + layerABox.height / 2);
  await page.mouse.down();
  await page.mouse.move(canvasBox.x + 502, layerABox.y + layerABox.height / 2, { steps: 5 });
  check("alignment guide line appears near canvas center while dragging",
    (await canvas.locator('[data-guide-axis="x"]').count()) === 1);
  await page.mouse.up();
  check("alignment guide clears after releasing drag",
    (await canvas.locator('[data-guide-axis="x"]').count()) === 0);

  // Alignment guides cleared -> UX polish checks: rulers, custom zoom input, copy/paste, Hand vs Select tool
  check("horizontal and vertical rulers render with selected highlight",
    (await page.getByTestId("ruler-horizontal").count()) === 1 &&
    (await page.getByTestId("ruler-vertical").count()) === 1 &&
    (await page.getByTestId("ruler-highlight-x").count()) === 1 &&
    (await page.getByTestId("ruler-highlight-y").count()) === 1);

  const zoomInput = page.getByLabel("Zoom percent", { exact: true });
  await zoomInput.fill("135");
  await page.keyboard.press("Enter");
  check("custom zoom input updates zoom to 135%",
    (await page.getByRole("button", { name: "Reset zoom", exact: true }).textContent()) === "135%");
  await page.getByRole("button", { name: "Reset zoom", exact: true }).click();

  // Canvas Copy/Paste (Ctrl+C / Ctrl+V) offsets by +20,+20 and records as one Undo step
  await canvas.getByText("Layer A").click();
  const countBeforeCopy = await canvas.locator("[data-element-id]").count();
  await page.keyboard.press("Control+c");
  await page.keyboard.press("Control+v");
  check("Ctrl+C / Ctrl+V copies and pastes selected element",
    (await canvas.locator("[data-element-id]").count()) === countBeforeCopy + 1);
  await page.keyboard.press("Control+z");
  check("one Undo reverts pasted element",
    (await canvas.locator("[data-element-id]").count()) === countBeforeCopy);

  // Hand tool (H) pans without moving elements; Select tool (V) restores element editing
  await page.keyboard.press("h");
  check("H switches to Hand tool",
    (await page.getByRole("button", { name: "Hand tool", exact: true }).getAttribute("aria-pressed")) === "true");
  const posBeforePan = await layerA.evaluate((el) => `${el.style.left},${el.style.top}`);
  const panBox = await layerA.boundingBox();
  await page.mouse.move(panBox.x + panBox.width / 2, panBox.y + panBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(panBox.x + panBox.width / 2 - 40, panBox.y + panBox.height / 2 - 30, { steps: 3 });
  await page.mouse.up();
  check("Hand tool drag does not move elements",
    (await layerA.evaluate((el) => `${el.style.left},${el.style.top}`)) === posBeforePan);
  await page.keyboard.press("v");
  check("V switches back to Select tool",
    (await page.getByRole("button", { name: "Select tool", exact: true }).getAttribute("aria-pressed")) === "true");

  // Milestone 4: Section presets (single undo), interactive Preview modal, and browser Back guard
  const countBeforeSection = await canvas.locator("[data-element-id]").count();
  await button("3-Card Grid").click();
  const countAfterSection = await canvas.locator("[data-element-id]").count();
  check("3-Card Grid preset inserts multiple elements in one click",
    countAfterSection === countBeforeSection + 9, { countBeforeSection, countAfterSection });
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  check("one Undo removes the entire inserted section",
    (await canvas.locator("[data-element-id]").count()) === countBeforeSection);

  // Interactive Multi-Page Live Preview: open saved project with / and /about
  await page.goto(url);
  await heading.waitFor();
  await button("Preview").click();
  const previewDialog = page.getByRole("dialog", { name: "Live preview" });
  await previewDialog.waitFor();
  check("preview opens on active route '/'",
    (await previewDialog.getByTestId("preview-route-badge").textContent()) === "/");
  const previewFrame = previewDialog.frameLocator('iframe[title="Live preview"]');
  await previewFrame.getByText("Click Me").click();
  await previewDialog.getByTestId("preview-route-badge").filter({ hasText: "/about" }).waitFor();
  check("clicking inter-page link in preview navigates live to /about",
    (await previewFrame.getByText("New paragraph").count()) === 1);
  await page.keyboard.press("Escape");
  await previewDialog.waitFor({ state: "detached" });
  check("Escape closes preview modal", true);

  // Browser Back guard with unsaved changes vs saved state
  await page.goto(`${WEB}/dashboard`);
  await page.getByText("Offline edit").click();
  await heading.waitFor();
  await nameInput.fill("Unsaved Back Guard Test");
  acceptDialogs = false;
  dialogs.length = 0;
  const [backDialog] = await Promise.all([page.waitForEvent("dialog"), page.goBack()]);
  await page.waitForURL(url);
  await page.waitForTimeout(150);
  check("browser Back with unsaved edits prompts and cancelling stays in editor",
    backDialog.type() === "confirm" && page.url() === url, dialogs);
  acceptDialogs = true;
  dialogs.length = 0;
  await Promise.all([page.waitForEvent("dialog"), page.goBack()]);
  await page.waitForURL("**/dashboard");
  check("browser Back with unsaved edits proceeds when confirmed", dialogs.length === 1, dialogs);
  await page.getByText("Offline edit").click();
  await heading.waitFor();
  dialogs.length = 0;
  await page.goBack();
  await page.waitForURL("**/dashboard");
  check("browser Back when saved navigates cleanly without prompt", dialogs.length === 0, dialogs);

  // Route rename & delete (including '/' protection and link rewriting)
  await page.goto(url);
  await heading.waitFor();
  check("home route '/' cannot be renamed or deleted",
    (await page.getByRole("button", { name: "Rename /", exact: true }).count()) === 0 &&
    (await page.getByRole("button", { name: "Delete /", exact: true }).count()) === 0);

  await button("/about").click();
  await paragraph.waitFor();
  await page.getByRole("button", { name: "Rename /about", exact: true }).click();
  const renameInput = page.getByLabel("Rename page path");
  for (const [badPath, message] of [
    ["company", "must start with /"],
    ["/my page", "Spaces"],
    ["/", "Enter a name"],
    ["/index", "reserved"],
  ]) {
    await renameInput.fill(badPath);
    await page.keyboard.press("Enter");
    check(`rename "${badPath}" rejected inline`, (await alert(message).count()) === 1);
  }
  await renameInput.fill("/company");
  await page.keyboard.press("Enter");
  await button("/company").waitFor();
  check("active route updated to /company and marked unsaved",
    (await button("/company").getAttribute("aria-current")) === "page");
  await status("Unsaved changes");
  await button("/").click();
  check("linkUrl rewritten from /about to /company",
    (await canvas.getByTitle("Links to: /company").count()) === 1);

  // Delete route with elements: cancel keeps it, accept removes it and falls back to '/'
  await button("/company").click();
  await paragraph.waitFor();
  await paragraph.click();
  acceptDialogs = false;
  dialogs.length = 0;
  await page.getByRole("button", { name: "Delete /company", exact: true }).click();
  check("deleting route with elements asks confirmation", dialogs.length === 1 && (await button("/company").count()) === 1, dialogs);
  acceptDialogs = true;
  dialogs.length = 0;
  await page.getByRole("button", { name: "Delete /company", exact: true }).click();
  await heading.waitFor();
  check("deleting active route falls back to '/' and removes route",
    dialogs.length === 1 &&
    (await button("/company").count()) === 0 &&
    (await button("/").getAttribute("aria-current")) === "page", dialogs);
  await status("Unsaved changes");

  // Save so dashboard navigation doesn't warn, then verify Dashboard project deletion on "Legacy"
  await button("Save").click();
  await status("All changes saved");
  await page.getByLabel("Back to dashboard").click();
  await page.getByText("Legacy").waitFor();
  acceptDialogs = false;
  dialogs.length = 0;
  await page.getByRole("button", { name: "Delete Legacy", exact: true }).click();
  check("cancel delete on dashboard keeps project and stays on dashboard",
    dialogs.length === 1 && page.url().endsWith("/dashboard") && (await page.getByText("Legacy").count()) === 1, dialogs);
  acceptDialogs = true;
  dialogs.length = 0;
  await page.getByRole("button", { name: "Delete Legacy", exact: true }).click();
  await page.waitForFunction(() => !document.body.innerText.includes("Legacy"));
  check("confirm delete on dashboard removes project from UI and DB without opening editor",
    dialogs.length === 1 &&
    page.url().endsWith("/dashboard") &&
    (await db.projects.countDocuments({ userId, projectName: "Legacy" })) === 0, dialogs);

  // Stage 2: Template Gallery filter, live preview, Use Template -> edit -> save -> reload
  await page.goto(`${WEB}/dashboard`);
  await page.getByRole("heading", { name: "Start from a Template" }).waitFor();
  const filterGroup = page.getByRole("group", { name: "Filter templates by category" });
  await filterGroup.getByRole("button", { name: "E-Commerce", exact: true }).click();
  check("template filter narrows cards to E-Commerce",
    (await page.locator("[data-template-id]").count()) === 1 &&
    (await page.locator('[data-template-id="shopflow-ecommerce"]').count()) === 1);

  await page.getByRole("button", { name: "Preview ShopFlow Storefront", exact: true }).click();
  const tplPreview = page.getByRole("dialog", { name: "Live preview" });
  await tplPreview.waitFor();
  const tplFrame = tplPreview.frameLocator('iframe[title="Live preview"]');
  await tplFrame.getByText("Shop Featured").click();
  await tplPreview.getByTestId("preview-route-badge").filter({ hasText: "/product" }).waitFor();
  check("template preview navigates live from / to /product",
    (await tplFrame.getByText("Studio Wireless Headphones").count()) === 1);
  await page.keyboard.press("Escape");
  await tplPreview.waitFor({ state: "detached" });

  await page.getByRole("button", { name: "Use ShopFlow Storefront", exact: true }).click();
  await page.waitForURL(/\/editor\/[a-f0-9]{24}$/);
  await canvas.getByText("Upgrade Your Workspace Essentials").waitFor();
  check("Use Template opens multi-page project in editor",
    (await button("/product").count()) === 1 &&
    (await button("/cart").count()) === 1);
  await canvas.getByText("Upgrade Your Workspace Essentials").click();
  await page.getByLabel("Text", { exact: true }).fill("Custom Shop Headline");
  await button("Save").click();
  await status("All changes saved");
  await page.reload();
  await canvas.getByText("Custom Shop Headline").waitFor();
  check("edited template project persists after reload", true);
  // Clean up created template project via dashboard delete
  await page.getByLabel("Back to dashboard").click();
  const createdRow = page.locator("ul li", { hasText: "ShopFlow Storefront" });
  await createdRow.waitFor();
  acceptDialogs = true;
  await page.getByRole("button", { name: "Delete ShopFlow Storefront", exact: true }).click();
  await createdRow.waitFor({ state: "detached" });

  // Templates Pack 2: filter by Portfolio, preview inter-page link, and verify Bistro/Dashboard filters exist
  await filterGroup.getByRole("button", { name: "Portfolio", exact: true }).click();
  check("template filter narrows cards to Portfolio",
    (await page.locator("[data-template-id]").count()) === 1 &&
    (await page.locator('[data-template-id="folio-portfolio"]').count()) === 1);
  await page.getByRole("button", { name: "Preview Folio Portfolio", exact: true }).click();
  await tplPreview.waitFor();
  await tplFrame.getByText("View Selected Work").click();
  await tplPreview.getByTestId("preview-route-badge").filter({ hasText: "/projects" }).waitFor();
  check("Folio Portfolio preview navigates live from / to /projects",
    (await tplFrame.getByText("Case Studies").count()) === 1);
  await page.keyboard.press("Escape");
  await tplPreview.waitFor({ state: "detached" });
  check("all 9 category filter pills render",
    (await filterGroup.getByRole("button").count()) === 9);

  // Stage 1 Logic Audit stress tests: NW resize clamping without opposite-edge drift,
  // 75% zoom integer coords, drag -> immediate inspector edit separate undo steps, cross-route copy/paste
  await page.goto(`${WEB}/editor/new`);
  await status("Not saved yet");
  await button("Box / Card").click();
  await page.getByLabel("X (px)").fill("200");
  await page.getByLabel("Y (px)").fill("200");
  await page.getByLabel("Width (px)", { exact: true }).fill("100");
  await page.getByLabel("Height (px)").fill("100");
  const auditBox = canvas.locator('[data-element-id]').first();
  const nwHandle = page.locator('[data-resize-handle="nw"]');
  const nwRect = await nwHandle.boundingBox();
  await page.mouse.move(nwRect.x + nwRect.width / 2, nwRect.y + nwRect.height / 2);
  await page.mouse.down();
  // Shrink far past minimum size (20x20)
  await page.mouse.move(nwRect.x + nwRect.width / 2 + 160, nwRect.y + nwRect.height / 2 + 160, { steps: 5 });
  await page.mouse.up();
  const afterNw = await auditBox.evaluate((el) => ({
    x: parseFloat(el.style.left),
    y: parseFloat(el.style.top),
    w: parseFloat(el.style.width),
    h: parseFloat(el.style.height),
  }));
  check("NW resize clamps to min size without drifting bottom-right corner",
    afterNw.x + afterNw.w === 300 && afterNw.y + afterNw.h === 300 && afterNw.w === 20 && afterNw.h === 20, afterNw);

  // 75% zoom drag produces clean integer coordinates
  await page.getByLabel("Zoom preset").selectOption("75");
  await page.getByLabel("Width (px)", { exact: true }).fill("120");
  await page.getByLabel("Height (px)").fill("80");
  const zoomedRect = await auditBox.boundingBox();
  await page.mouse.move(zoomedRect.x + zoomedRect.width / 2, zoomedRect.y + zoomedRect.height / 2);
  await page.mouse.down();
  await page.mouse.move(zoomedRect.x + zoomedRect.width / 2 + 37, zoomedRect.y + zoomedRect.height / 2 + 23, { steps: 4 });
  await page.mouse.up();
  const after75 = await auditBox.evaluate((el) => ({
    x: parseFloat(el.style.left),
    y: parseFloat(el.style.top),
  }));
  check("dragging at 75% zoom yields clean integer coordinates",
    Number.isInteger(after75.x) && Number.isInteger(after75.y), after75);
  await page.getByRole("button", { name: "Reset zoom", exact: true }).click();

  // Drag -> immediate inspector input edit must be TWO separate undo steps
  const posAfterDrag = await auditBox.evaluate((el) => el.style.left);
  await page.getByLabel("Border radius (px)").fill("24");
  check("immediate inspector edit applies after drag",
    (await auditBox.evaluate((el) => el.style.borderRadius)) === "24px");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  check("first Undo reverts inspector edit while keeping drag position",
    (await auditBox.evaluate((el) => el.style.borderRadius)) === "8px" &&
    (await auditBox.evaluate((el) => el.style.left)) === posAfterDrag);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  check("second Undo reverts the drag separately",
    (await auditBox.evaluate((el) => el.style.left)) !== posAfterDrag);

  // Cross-route Ctrl+C / Ctrl+V + Undo
  await auditBox.click();
  await page.keyboard.press("Control+c");
  await button("Add page").click();
  await page.getByLabel("New page path").fill("/dest");
  await page.keyboard.press("Enter");
  check("new route /dest starts empty", (await canvas.locator("[data-element-id]").count()) === 0);
  await page.keyboard.press("Control+v");
  check("cross-route paste adds copied element to /dest", (await canvas.locator("[data-element-id]").count()) === 1);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  check("Undo reverts cross-route paste cleanly", (await canvas.locator("[data-element-id]").count()) === 0);

  // Expired sessions
  const token = await page.evaluate(() => localStorage.getItem("token"));
  const setToken = (value) => page.evaluate((v) => localStorage.setItem("token", v), value);
  const actions = {
    dashboard: () => page.goto(`${WEB}/dashboard`),
    "editor load": () => page.goto(url),
    save: async () => {
      await setToken(token);
      await page.goto(url);
      await heading.waitFor();
      await nameInput.fill("x");
      await setToken("bad");
      await button("Save").click();
    },
  };
  for (const [name, act] of Object.entries(actions)) {
    await page.goto(`${WEB}/login`);
    await setToken("bad");
    await act();
    await page.waitForURL("**/login");
    await page.getByText("session has expired").waitFor();
    check(`401 on ${name} -> login, storage cleared`, (await page.evaluate(() => localStorage.length)) === 0);
  }
} catch (error) {
  fail(error);
} finally {
  await browser?.close();
  await Promise.all([stop(backend), stop(client)]);
  await db.cleanUp([email]);
}
finish();
