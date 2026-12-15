// Route smoke test against a running Worker (wrangler dev serving the built dist/).
//
//   bunx wrangler dev --local --port 8791
//   ROUTE_SMOKE_URL=http://127.0.0.1:8791 node mcp/route-smoke.mjs
import assert from "node:assert/strict";

const base = process.env.ROUTE_SMOKE_URL || "http://127.0.0.1:8791";
let checks = 0;

async function check(name, method, path, expectStatus, inspect) {
  try {
    const response = await fetch(new URL(path, base), {
      method,
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
      ...(method === "POST" ? { headers: { "Content-Type": "application/json" }, body: "{}" } : {}),
    });
    assert.equal(response.status, expectStatus, `${method} ${path}`);
    if (inspect) await inspect(response);
  } catch (error) {
    throw new Error(`Route smoke failed: ${name}`, { cause: error });
  }
  checks += 1;
}

await check("portfolio home", "GET", "/", 200, async (response) => {
  assert.match(response.headers.get("Content-Type") ?? "", /text\/html/);
  assert.match(await response.text(), /Brandon Rivera/);
});

for (const [method, path] of [["GET", "/mcp"], ["POST", "/mcp"], ["GET", "/mcp/"], ["GET", "/mcp/anything"], ["GET", "/mcp/health"]]) {
  await check(`retired MCP tombstone ${path}`, method, path, 410, async (response) => {
    assert.equal(response.headers.get("Cache-Control"), "no-store");
    assert.equal(await response.text(), "This MCP service has been retired.\n");
  });
}
await check("retired MCP tombstone HEAD", "HEAD", "/mcp", 410, async (response) => {
  assert.equal(await response.text(), "");
});

await check("retired Harness has no route", "GET", "/harness", 404);
// Ledger and Moss were retired with their Azure back ends; they are plain 404s, not tombstones.
for (const path of ["/ledger", "/ledger/", "/moss", "/moss/", "/moss/vendor.json"]) {
  await check(`retired ${path} has no route`, "GET", path, 404);
}

console.log(`Route smoke passed (${checks} checks against ${base}).`);
