const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { MemoryRouter } = require("react-router-dom");
const { ChakraProvider } = require("@chakra-ui/react");
const { QueryClient, QueryClientProvider } = require("@tanstack/react-query");

test("budget navigation keeps the selected month", async (t) => {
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

  const oldLocalStorage = global.localStorage;
  global.localStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  };
  t.after(() => {
    if (oldLocalStorage === undefined) delete global.localStorage;
    else global.localStorage = oldLocalStorage;
  });

  const originalError = console.error;
  console.error = (...args) => {
    if (!String(args[0]).startsWith("Warning: useLayoutEffect does nothing on the server")) {
      originalError(...args);
    }
  };
  t.after(() => {
    console.error = originalError;
  });

  const App = (await server.ssrLoadModule("/src/App.tsx")).default;
  const theme = (await server.ssrLoadModule("/src/theme/index.ts")).default;
  const { BudgetOverviewPage } = await server.ssrLoadModule(
    "/src/features/budget/pages/BudgetOverviewPage.tsx",
  );
  const { DateFilterProvider } = await server.ssrLoadModule(
    "/src/context/DateFilterContext.tsx",
  );
  const { NeonThemeProvider } = await server.ssrLoadModule(
    "/src/theme/neon/NeonContext.tsx",
  );
  const e = React.createElement;
  const render = (url) =>
    renderToStaticMarkup(
      e(
        ChakraProvider,
        { theme },
        e(
          NeonThemeProvider,
          null,
          e(
            QueryClientProvider,
            { client: new QueryClient() },
            e(DateFilterProvider, null, e(MemoryRouter, { initialEntries: [url] }, e(App))),
          ),
        ),
      ),
    );

  await t.test("the budget page links to the same month's analysis", () => {
    const html = render("/app/budget/2026/12");
    assert.match(html, /href="\/app\/budget\/insights\/2026\/12"/);
    assert.match(html, /Uitgavenanalyse/);
    assert.match(html, /Stel je maandbudget in/);
    assert.doesNotMatch(html, /Geen uitgaven/);
    assert.doesNotMatch(html, />Inkomen</);
  });

  await t.test("directly opening insights links back to the same month", () => {
    for (const month of ["1", "01"]) {
      const html = render(`/app/budget/insights/2027/${month}`);
      assert.ok(html.includes(`href="/app/budget/2027/${month}"`));
      assert.match(html, /Terug naar budget/);
      assert.match(html, /Inkomen/);
      assert.match(html, /Geen uitgaven/);
    }
  });

  await t.test("the dashboard insights route remains the settings page", () => {
    const html = render("/app/dashboard/insights");
    assert.match(html, /Budgetoverzicht/);
    assert.match(html, /Vaste lasten/);
    assert.doesNotMatch(html, /Terug naar budget/);
  });

  await t.test("budget overview links to the budget's year and month", () => {
    const html = renderToStaticMarkup(
      e(
        ChakraProvider,
        { theme },
        e(
          MemoryRouter,
          null,
          e(BudgetOverviewPage, {
            loading: false,
            budgets: [{
              id: 17,
              month: "2027-01",
              total_budget: 1000,
              remaining: 1000,
              subBudgets: [],
            }],
          }),
        ),
      ),
    );
    assert.match(html, /href="\/app\/budget\/2027\/01"/);
    assert.doesNotMatch(html, /href="\/app\/budget\/17"/);
  });

  await t.test("budget settings use and display the month from the route", () => {
    for (const month of ["1", "01"]) {
      const html = render(`/app/budget/settings/2027/${month}`);
      assert.match(html, /Geselecteerde maand: 2027-01/);
    }
  });

  await t.test("budget settings reject an invalid month", () => {
    const html = render("/app/budget/settings/2027/13");
    assert.match(html, /Ongeldige budgetmaand/);
    assert.doesNotMatch(html, /Sub.budgetten beheren/);
  });
});
