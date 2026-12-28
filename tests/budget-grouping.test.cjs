const test = require("node:test");
const assert = require("node:assert/strict");

test("budget grouping uses monthly sub-budgets", async (t) => {
  const { createServer } = await import("vite");
  const server = await createServer({
    envFile: false,
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  t.after(() => server.close());

  const { useBudgetGrouping } = await server.ssrLoadModule(
    "/src/features/budget/hooks/useBudgetGrouping.ts",
  );
  const categories = [{ id: 1, name: "Groceries" }];
  const transactions = [{ id: 1, category_id: 1, amount: -40 }];

  await t.test("subtracts expenses from the matching sub-budget", () => {
    const budget = {
      id: 1,
      total_budget: 1000,
      subBudgets: [{ id: 1, category_id: 1, amount: 250 }],
    };
    const { grouped } = useBudgetGrouping(transactions, categories, budget);
    const category = grouped.find((item) => item.category?.id === 1);
    assert.ok(category);
    assert.equal(category.amount, 250);
    assert.equal(category.spent, 40);
    assert.equal(category.remaining, 210);
  });

  await t.test("uses zero when the category has no sub-budget", () => {
    const budget = {
      id: 1,
      total_budget: 1000,
      subBudgets: [{ id: 2, category_id: 2, amount: 250 }],
    };
    const { grouped } = useBudgetGrouping(transactions, categories, budget);
    const category = grouped.find((item) => item.category?.id === 1);
    assert.ok(category);
    assert.equal(category.amount, 0);
    assert.equal(category.spent, 40);
    assert.equal(category.remaining, -40);
  });
});
