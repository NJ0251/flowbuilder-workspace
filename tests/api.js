// Backend API checks: accounts, access control, saving and validation.
import { spawnSync } from "node:child_process";
import { isDeepStrictEqual } from "node:util";
import {
  BACKEND, backendRequire, connectTestDb, createReporter, JWT_SECRET, PASSWORD, startBackend, stop, uniqueEmail,
} from "./helpers.js";

const PORT = 5055;
const jwt = backendRequire("jsonwebtoken");
const { check, fail, finish } = createReporter();
const emails = [uniqueEmail("api-a"), uniqueEmail("api-b")];

async function call(path, { token, body, method = body ? "POST" : "GET" } = {}) {
  const response = await fetch(`http://localhost:${PORT}/api${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: response.status, data: await response.json().catch(() => null) };
}

async function createUser(email) {
  await call("/auth/register", { body: { email, password: PASSWORD } });
  return (await call("/auth/login", { body: { email, password: PASSWORD } })).data;
}

const element = (id, type, extra = {}) => ({
  id, type, content: `x ${id}`, x: 50, y: 60, color: "#112233", fontSize: 24, linkUrl: "", ...extra,
});

const db = await connectTestDb();
const liveBefore = await db.liveCounts();
let server;

try {
  const noSecret = spawnSync(process.execPath, ["server.js"], {
    cwd: BACKEND, env: { ...process.env, JWT_SECRET: "", MONGO_URI: db.uri, PORT: String(PORT) }, timeout: 15000,
  });
  check("server refuses to start without JWT_SECRET", noSecret.status === 1, noSecret.status);

  server = await startBackend({ port: PORT, uri: db.uri });
  const [a, b] = await Promise.all(emails.map(createUser));
  check("register and login return tokens", a.token && b.token, [a.message, b.message]);

  let r = await call("/auth/login", { body: { email: { $ne: null }, password: PASSWORD } });
  check("query operator as email -> 400", r.status === 400, r);
  r = await call("/auth/register", { body: { email: "c@example.com" } });
  check("register without password -> 400", r.status === 400, r);

  // Saving
  const routes = {
    "/": [element("1", "heading"), element("2", "button", { linkUrl: "/about" })],
    "/about": [element("3", "paragraph", { linkUrl: "/" })],
  };
  r = await call("/project/save", { token: a.token, body: { projectName: "Demo", routes, userId: b.userId } });
  const id = r.data.project?._id;
  check("create returns 200", r.status === 200, r);
  check("user id in the request body is ignored", r.data.project?.userId === a.userId, r);
  r = await call("/project", { token: a.token });
  check("routes and links round-trip exactly", r.data.projects?.length === 1 && isDeepStrictEqual(r.data.projects[0].routes, routes), r);

  const updated = { ...routes, "/": [element("1", "heading", { linkUrl: "https://example.com" })], "/contact": [] };
  await call("/project/save", { token: a.token, body: { projectId: id, projectName: "Demo 2", routes: updated } });
  r = await call("/project", { token: a.token });
  check("update persists without a duplicate",
    r.data.projects.length === 1 && r.data.projects[0].projectName === "Demo 2" && isDeepStrictEqual(r.data.projects[0].routes, updated), r);

  // Access control
  const badTokens = {
    "no token": undefined,
    "garbage token": "abc",
    "expired token": jwt.sign({ id: a.userId }, JWT_SECRET, { expiresIn: -5 }),
    "token signed with the old default secret": jwt.sign({ id: a.userId }, "supersecretkey"),
  };
  for (const [name, token] of Object.entries(badTokens)) {
    const responses = await Promise.all([
      call("/project", { token }),
      call("/project/save", { token, body: { projectName: "x", routes } }),
    ]);
    check(`${name} -> 401 on list and save`, responses.every(({ status }) => status === 401), responses);
  }
  r = await call("/project", { token: b.token });
  check("other user's list is empty", r.status === 200 && r.data.projects.length === 0, r);
  r = await call(`/project/${id}`, { token: a.token });
  check("get one: owner gets the project", r.status === 200 && isDeepStrictEqual(r.data.project.routes, updated), r);
  r = await call(`/project/${id}`, { token: b.token });
  check("get one: other user -> 404", r.status === 404, r);
  r = await call(`/project/${id}`);
  check("get one: no token -> 401", r.status === 401, r);
  r = await call("/project/nope", { token: a.token });
  check("get one: malformed id -> 404", r.status === 404, r);
  r = await call("/project/save", { token: b.token, body: { projectId: id, projectName: "hacked", routes } });
  check("save over another user's project -> 404", r.status === 404, r);
  r = await call(`/project/user/${a.userId}`);
  check("old public list endpoint is closed", r.status === 401, r);
  r = await call("/project", { token: a.token });
  check("project unchanged after the other user's attempt", r.data.projects[0].projectName === "Demo 2", r);

  // Validation
  const invalid = {
    "missing routes": { projectName: "x" },
    "no home route": { projectName: "x", routes: { "/a": [] } },
    "nested route": { projectName: "x", routes: { "/": [], "/a/b": [] } },
    "/index route": { projectName: "x", routes: { "/": [], "/index": [] } },
    "unknown element type": { projectName: "x", routes: { "/": [element("1", "video")] } },
  };
  for (const [name, body] of Object.entries(invalid)) {
    r = await call("/project/save", { token: a.token, body });
    check(`${name} -> 400`, r.status === 400, r);
  }
  r = await call("/project/save", { token: a.token, body: { projectId: "nope", projectName: "x", routes } });
  check("save with malformed project id -> 404", r.status === 404, r);

  // Projects stored before routes existed
  await db.projects.insertOne({
    projectName: "Legacy", userId: b.userId, currentPage: "index", pages: { index: [] }, createdAt: new Date(), updatedAt: new Date(),
  });
  r = await call("/project", { token: b.token });
  const legacy = r.data.projects[0];
  check("old project loads with an empty home page", isDeepStrictEqual(legacy.routes, { "/": [] }), r);
  r = await call("/project/save", { token: b.token, body: { projectId: legacy._id, projectName: "Legacy", routes } });
  check("old project can be saved", r.status === 200 && r.data.project.routes["/"].length === 2, r);

  // New primitives and pageStyles
  const primitiveRoutes = {
    "/": [
      { id: "b1", type: "box", x: 10, y: 20, width: 240, height: 140, backgroundColor: "transparent", borderRadius: 8, borderWidth: 2, borderColor: "#cbd5e1", padding: 12, opacity: 0.8, boxShadow: "md", content: "", color: "#0f172a", fontSize: 16, linkUrl: "" },
      { id: "i1", type: "image", x: 30, y: 40, width: 200, height: 120, imageUrl: "https://example.com/a.png", altText: "Sample", objectFit: "contain", borderRadius: 4, content: "", color: "#64748b", fontSize: 13, linkUrl: "" },
      { id: "in1", type: "input", x: 50, y: 60, width: 220, height: 40, placeholder: "Email", backgroundColor: "#ffffff", color: "#0f172a", borderColor: "#cbd5e1", borderRadius: 6, fontSize: 14, fontFamily: "mono", fontWeight: "600", textAlign: "center", lineHeight: 1.4, letterSpacing: 0.5, content: "", linkUrl: "" },
      { id: "d1", type: "divider", x: 70, y: 80, width: 320, height: 2, backgroundColor: "#cbd5e1", content: "", color: "#000000", fontSize: 14, linkUrl: "", locked: true, hidden: true },
    ],
  };
  const pageStyles = { "/": { backgroundColor: "#f8fafc", height: 1800 } };
  r = await call("/project/save", { token: a.token, body: { projectName: "Primitives", routes: primitiveRoutes, pageStyles } });
  const primitiveId = r.data.project?._id;
  check("save accepts new primitives, style fields, and pageStyles",
    r.status === 200 &&
    isDeepStrictEqual(r.data.project?.pageStyles, pageStyles) &&
    r.data.project?.routes["/"][0].boxShadow === "md" &&
    r.data.project?.routes["/"][0].opacity === 0.8 &&
    r.data.project?.routes["/"][0].backgroundColor === "transparent" &&
    r.data.project?.routes["/"][1].objectFit === "contain" &&
    r.data.project?.routes["/"][2].fontWeight === "600" &&
    r.data.project?.routes["/"][2].textAlign === "center" &&
    r.data.project?.routes["/"][3].locked === true &&
    r.data.project?.routes["/"][3].hidden === true &&
    r.data.project?.routes["/"].length === 4, r);
  r = await call("/project/save", { token: a.token, body: { projectName: "Bad height", routes: primitiveRoutes, pageStyles: { "/": { height: 20 } } } });
  check("pageStyles height < 100 -> 400", r.status === 400, r);
  r = await call("/project/save", { token: a.token, body: { projectName: "Bad route", routes: primitiveRoutes, pageStyles: { "/index": { backgroundColor: "#fff" } } } });
  check("pageStyles invalid route -> 400", r.status === 400, r);
  await call(`/project/${primitiveId}`, { token: a.token, method: "DELETE" });

  // Atomic POST /api/project/create (blank default + seeded template + validation)
  r = await call("/project/create", { token: a.token, body: { projectName: "Blank Created" } });
  const blankCreatedId = r.data.project?._id;
  check("create blank defaults to empty '/' route",
    r.status === 200 && isDeepStrictEqual(r.data.project?.routes, { "/": [] }), r);
  await call(`/project/${blankCreatedId}`, { token: a.token, method: "DELETE" });

  const seedRoutes = {
    "/": [element("t1", "heading", { content: "Seeded Home", linkUrl: "/about" })],
    "/about": [element("t2", "paragraph", { content: "Seeded About", linkUrl: "/" })],
  };
  const seedStyles = { "/": { backgroundColor: "#121212", height: 960 } };
  r = await call("/project/create", { token: a.token, body: { projectName: "Seeded Template", routes: seedRoutes, pageStyles: seedStyles } });
  const seededId = r.data.project?._id;
  check("create with routes and pageStyles round-trips atomically",
    r.status === 200 &&
    r.data.project?.projectName === "Seeded Template" &&
    isDeepStrictEqual(r.data.project?.routes, seedRoutes) &&
    isDeepStrictEqual(r.data.project?.pageStyles, seedStyles), r);
  r = await call("/project/create", { token: a.token, body: { projectName: "Bad", routes: { "/only": [] } } });
  check("create with invalid routes (no '/') -> 400", r.status === 400, r);
  r = await call("/project/create", { token: a.token, body: { projectName: "Bad", routes: seedRoutes, pageStyles: { "/": { height: 50 } } } });
  check("create with invalid pageStyles -> 400", r.status === 400, r);
  await call(`/project/${seededId}`, { token: a.token, method: "DELETE" });

  // Logic audit: large base64 image payload (> 100KB default Express limit) and falsy numeric 0 values
  const largeBase64 = `data:image/png;base64,${"A".repeat(250 * 1024)}`;
  const zeroAndLargeRoutes = {
    "/": [
      {
        id: "img_large",
        type: "image",
        x: 0,
        y: 0,
        width: 240,
        height: 160,
        imageUrl: largeBase64,
        opacity: 0,
        padding: 0,
        borderWidth: 0,
        borderRadius: 0,
        letterSpacing: 0,
        content: "",
        color: "#000000",
        fontSize: 14,
        linkUrl: "",
      },
    ],
  };
  r = await call("/project/create", {
    token: a.token,
    body: { projectName: "Large & Zero", routes: zeroAndLargeRoutes },
  });
  const largeId = r.data.project?._id;
  const savedImg = r.data.project?.routes["/"][0];
  check("save/create accepts >100KB base64 image and preserves falsy 0 values",
    r.status === 200 &&
    savedImg?.imageUrl.length === largeBase64.length &&
    savedImg.x === 0 &&
    savedImg.y === 0 &&
    savedImg.opacity === 0 &&
    savedImg.padding === 0 &&
    savedImg.borderWidth === 0 &&
    savedImg.borderRadius === 0 &&
    savedImg.letterSpacing === 0, { status: r.status, x: savedImg?.x, opacity: savedImg?.opacity });
  await call(`/project/${largeId}`, { token: a.token, method: "DELETE" });

  // Deletion
  r = await call(`/project/${id}`, { method: "DELETE" });
  check("delete: no token -> 401", r.status === 401, r);
  r = await call("/project/nope", { token: a.token, method: "DELETE" });
  check("delete: malformed id -> 404", r.status === 404, r);
  r = await call(`/project/${id}`, { token: b.token, method: "DELETE" });
  check("delete: other user -> 404", r.status === 404, r);
  r = await call(`/project/${id}`, { token: a.token });
  check("delete: project still exists after other user's attempt", r.status === 200, r);
  r = await call(`/project/${id}`, { token: a.token, method: "DELETE" });
  check("delete: owner succeeds with deletedProjectId",
    r.status === 200 && r.data.success === true && r.data.deletedProjectId === id, r);
  r = await call(`/project/${id}`, { token: a.token });
  check("delete: deleted project returns 404", r.status === 404, r);
  r = await call("/project", { token: a.token });
  check("delete: project removed from owner's list", r.status === 200 && r.data.projects.length === 0, r);
} catch (error) {
  fail(error);
} finally {
  await stop(server);
  check("live database counts unchanged", (await db.liveCounts()) === liveBefore);
  await db.cleanUp(emails);
}
finish();
