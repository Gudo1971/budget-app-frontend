const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

test("transaction imports", async (t) => {
  const { createServer } = await import("vite");
  const server = await createServer({
    root: path.join(__dirname, ".."),
    configFile: false,
    envFile: false,
    logLevel: "silent",
    server: { middlewareMode: true },
    define: {
      "import.meta.env.VITE_API_URL": JSON.stringify("http://127.0.0.1:1/api"),
    },
  });
  t.after(() => server.close());

  const { saveTransactions } = await server.ssrLoadModule(
    "/src/features/import/logic/saveTransaction.ts",
  );
  const transactions = Array.from({ length: 22 }, (_, index) => ({
    amount: -index - 1,
    date: "2026-12-01",
    merchant: `Test ${index}`,
  }));
  const jsonResponse = (body, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });

  await t.test("saves transactions one at a time", async (t) => {
    let active = 0;
    let maxActive = 0;
    let requests = 0;
    const processed = [];
    t.mock.method(globalThis, "fetch", async () => {
      active++;
      maxActive = Math.max(maxActive, active);
      requests++;
      await new Promise((resolve) => setTimeout(resolve, 2));
      active--;
      return jsonResponse({ success: true, data: { id: requests } });
    });

    await saveTransactions(transactions, (result) => processed.push(result));
    assert.equal(requests, 22);
    assert.equal(maxActive, 1);
    assert.equal(processed.length, 22);
  });

  await t.test("stops at a failed request and reports only completed rows", async (t) => {
    let requests = 0;
    const processed = [];
    t.mock.method(globalThis, "fetch", async () => {
      requests++;
      return requests === 3
        ? jsonResponse({ error: "Synthetic failure" }, 500)
        : jsonResponse({ success: true, data: { id: requests } });
    });

    await assert.rejects(
      saveTransactions(transactions, (result) => processed.push(result)),
      /HTTP 500/,
    );
    assert.equal(requests, 3);
    assert.equal(processed.length, 2);
  });

  await t.test("does not treat an unconfirmed response as a success", async (t) => {
    const processed = [];
    t.mock.method(globalThis, "fetch", async () =>
      jsonResponse({ success: false, error: "Synthetic validation failure" }),
    );

    await assert.rejects(
      saveTransactions(transactions, (result) => processed.push(result)),
      /Synthetic validation failure/,
    );
    assert.equal(processed.length, 0);
  });
});
