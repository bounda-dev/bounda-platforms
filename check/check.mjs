// The one check every platform goes through: `node check/check.mjs <url> [release id]`.
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";

const TIMEOUT_MS = 15_000; // The process's `timeout`, in payment-window/index.ts.
const LATE_MS = 15_000;
const UNATTENDED_MS = TIMEOUT_MS + LATE_MS + 10_000;
const DEPLOYED_WITHIN_MS = 15 * 60_000;

const [url, release] = process.argv.slice(2);
if (!url) throw new Error("usage: node check/check.mjs <url> [release id]");

const request = async (path, method = "GET") => {
  const response = await fetch(new URL(path, url), { method, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${method} ${path} answered ${response.status}`);
  return response.json();
};

const expect = (what, holds) => {
  if (!holds) throw new Error(`it does not hold that ${what}`);
  console.log(`✓ ${what}`);
};

if (release !== undefined) {
  const deadline = Date.now() + DEPLOYED_WITHIN_MS;
  let serving;
  while (serving !== release) {
    if (Date.now() > deadline)
      throw new Error(`${url} serves the release ${serving}, not ${release}: its build failed, or never started`);
    serving = await request("/release").then(({ id }) => id, (error) => error.message);
    if (serving !== release) await wait(15_000);
  }
  console.log(`✓ the platform deployed the release ${release}`);
}

const path = `/orders/${randomUUID()}`;
const placed = await request(path, "PUT");
expect("an order can be read as soon as it is placed", placed?.status === "placed");
expect("placing it again changes nothing", (await request(path, "PUT")).changedAt === placed.changedAt);

// Nobody calls the app meanwhile: only the platform can wake it.
await wait(UNATTENDED_MS);
const later = await request(path);
expect("an order nobody pays is cancelled", later?.status === "cancelled");
const after = Date.parse(later.changedAt) - Date.parse(placed.changedAt);
expect(
  `it was cancelled on time, with no visit (${after} ms after it was placed)`,
  after >= TIMEOUT_MS && after < TIMEOUT_MS + LATE_MS,
);
