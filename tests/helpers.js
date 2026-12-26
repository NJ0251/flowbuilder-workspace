import { spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
export const BACKEND = path.join(ROOT, "flowbuilder-backend");
const CLIENT = path.join(ROOT, "flowbuilder-client");
export const OUTPUT = path.join(import.meta.dirname, "output");
fs.mkdirSync(OUTPUT, { recursive: true });

// Reuse the apps' own packages so the tests run against the same versions
export const backendRequire = createRequire(path.join(BACKEND, "package.json"));
export const clientRequire = createRequire(path.join(CLIENT, "package.json"));

const TEST_DB = "flowbuilder_test";
export const JWT_SECRET = "test-only-secret";
export const PASSWORD = "pw-123456";
export const uniqueEmail = (label) => `${label}-${process.pid}-${Date.now()}@example.com`;

export function createReporter() {
  const results = { passed: 0, failed: 0 };
  return {
    results,
    check(name, condition, details) {
      results[condition ? "passed" : "failed"]++;
      console.log(`${condition ? "PASS" : "FAIL"} ${name}`);
      if (!condition && details !== undefined) console.log("     ", JSON.stringify(details));
    },
    fail(error) {
      results.failed++;
      // Connection errors can include the database password
      console.log("ERROR", String(error.stack || error).replace(/\/\/[^@\s]*@/g, "//***@").slice(0, 900));
    },
    finish() {
      console.log(`${results.passed} passed, ${results.failed} failed`);
      process.exit(results.failed ? 1 : 0);
    },
  };
}

// Uses the cluster from flowbuilder-backend/.env, but always a separate database
export async function connectTestDb() {
  const env = backendRequire("dotenv").parse(fs.readFileSync(path.join(BACKEND, ".env")));
  const url = new URL(env.MONGO_URI);
  const liveName = url.pathname.slice(1) || "test";
  if (liveName === TEST_DB) throw new Error(`MONGO_URI points at ${TEST_DB}, which is reserved for tests.`);
  url.pathname = `/${TEST_DB}`;

  const connection = await backendRequire("mongoose").createConnection(url.href).asPromise();
  const users = connection.db.collection("users");
  const projects = connection.db.collection("projects");
  const live = connection.useDb(liveName).db;

  return {
    uri: url.href,
    users,
    projects,
    async liveCounts() {
      const collections = await live.listCollections().toArray();
      const counts = await Promise.all(
        collections.map(async ({ name }) => [name, await live.collection(name).countDocuments()]),
      );
      return JSON.stringify(Object.fromEntries(counts.sort()));
    },
    // Removes only the accounts a suite created, along with their projects
    async cleanUp(emails) {
      const created = await users.find({ email: { $in: emails } }).toArray();
      await projects.deleteMany({ userId: { $in: created.map((user) => String(user._id)) } });
      await users.deleteMany({ email: { $in: emails } });
      await connection.close();
    },
  };
}

async function waitUntilUp(url, child, getLogs = () => "") {
  for (let i = 0; i < 150; i++) {
    if (child.exitCode !== null) {
      const logs = getLogs().trim();
      throw new Error(`Server for ${url} exited early (code ${child.exitCode}). Is the port in use?${logs ? `\n${logs}` : ""}`);
    }
    try {
      return await fetch(url);
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  throw new Error(`Nothing answered at ${url}`);
}

export function spawnBackend({ port, uri, env = {} }) {
  return spawn(process.execPath, ["server.js"], {
    cwd: BACKEND,
    env: { ...process.env, PORT: String(port), MONGO_URI: uri, JWT_SECRET, ...env },
    stdio: "ignore",
  });
}

export async function startBackend(options) {
  const child = spawnBackend(options);
  await waitUntilUp(`http://localhost:${options.port}/`, child);
  return child;
}

export async function startClient({ port, apiPort }) {
  let logs = "";
  const child = spawn(
    process.execPath,
    ["node_modules/vite/bin/vite.js", "--port", String(port), "--strictPort", "--bypass-lock"],
    {
      cwd: CLIENT,
      env: { ...process.env, VITE_API_URL: `http://localhost:${apiPort}` },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  child.stdout.on("data", (data) => (logs += data));
  child.stderr.on("data", (data) => (logs += data));
  await waitUntilUp(`http://localhost:${port}/`, child, () => logs);
  return child;
}

export async function stop(child) {
  if (!child || child.exitCode !== null) return;
  const exited = new Promise((resolve) => child.once("exit", resolve));
  child.kill();
  await exited;
}

// Uses an installed Chrome, or Edge if Chrome isn't available
export async function launchBrowser() {
  const { chromium } = await import("playwright-core");
  return chromium.launch({ channel: "chrome" }).catch(() => chromium.launch({ channel: "msedge" }));
}

export const screenshot = (page, name, options) =>
  page.screenshot({ path: path.join(OUTPUT, `${name}.png`), ...options });

export async function signUpAndLogIn(page, web, email) {
  await page.goto(`${web}/login`);
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign up", exact: true }).click();
  await page.getByText("Account created").waitFor();
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page.waitForURL("**/dashboard");
}
