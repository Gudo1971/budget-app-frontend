const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { MemoryRouter } = require("react-router-dom");
const { ChakraProvider } = require("@chakra-ui/react");

test("landing page and changelog navigation", async (t) => {
  const { createServer } = await import("vite");
  const server = await createServer({
    envFile: false,
    logLevel: "silent",
    server: { middlewareMode: true },
    define: {
      "import.meta.env.VITE_API_URL": JSON.stringify("http://127.0.0.1:1/api"),
    },
  });
  t.after(() => server.close());

  const App = (await server.ssrLoadModule("/src/App.tsx")).default;
  const e = React.createElement;
  const render = (url) =>
    renderToStaticMarkup(
      e(
        ChakraProvider,
        null,
        e(MemoryRouter, { initialEntries: [url] }, e(App)),
      ),
    );

  await t.test("the landing page links to the changelog", () => {
    const html = render("/");
    assert.match(html, /href="\/changelog"/);
    assert.match(html, /Bekijk de laatste updates/);
  });

  await t.test("the changelog shows the recent updates and links home", () => {
    const html = render("/changelog");
    assert.match(html, /href="\/"/);
    assert.match(html, /Betrouwbare budgetvalidatie/);
    assert.match(html, /Budgetanalyse en navigatie/);
    assert.match(html, /Docker-ontwikkelomgeving/);
    assert.match(html, /Opstarten en updates bekijken/);
  });
});
