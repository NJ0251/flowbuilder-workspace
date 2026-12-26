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
  check("image without URL shows placeholder", (await canvas.getByText("Image placeholder").count()) === 1);
  await button("Input").click();
  await page.getByLabel("Placeholder").fill("Your email");
  check("input renders placeholder", (await canvas.locator('input[placeholder="Your email"]').count()) === 1);
  await button("Divider").click();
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
