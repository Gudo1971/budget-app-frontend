import { t, formatNumber } from "@/i18n/i18n";
import { categoryName } from "@/i18n/names";

export function calculateRealisticStress({
  budget,
  spent,
  daysPassed,
  daysInPeriod,
  fixedCosts = 0,
}: {
  budget: number;
  spent: number;
  daysPassed: number;
  daysInPeriod: number;
  fixedCosts?: number;
}) {
  const variableSpent = Math.max(0, spent - fixedCosts);
  const variableBudget = Math.max(1, budget - fixedCosts);

  const progress = variableSpent / variableBudget;
  const timeProgress = daysPassed / daysInPeriod;

  let stress = progress - timeProgress;

  const remainingDays = daysInPeriod - daysPassed;
  if (remainingDays < 7 && variableSpent > variableBudget * 0.8) {
    stress += 0.15;
  }

  return Math.min(1, Math.max(0, stress));
}

// ⭐ VEILIGE categorie-analyse
export function analyzeCategories(
  sortedCategories: [string, number][] | undefined
) {
  if (!Array.isArray(sortedCategories) || sortedCategories.length === 0) {
    return t("insights.noCategories");
  }

  const filtered = sortedCategories.filter(
    ([name]) => name && name.toLowerCase() !== "onbekend"
  );

  const [topCategory, topAmount] = filtered[0] ?? ["onbekend", 0];

  if (topCategory === "onbekend") {
    return t("insights.noCategories");
  }

  const amount = formatNumber(topAmount, 0);

  if (topCategory.toLowerCase() === "huur") {
    return t("insights.topRent", { amount });
  }

  if (topCategory.toLowerCase() === "boodschappen") {
    return t("insights.topGroceries", { amount });
  }

  return t("insights.topCategory", {
    category: categoryName(topCategory).toLowerCase(),
    amount,
  });
}

// ⭐ Spending-curve analyse
export function analyzeSpendingCurve({
  budget,
  spent,
  daysPassed,
  daysInPeriod,
}: {
  budget: number;
  spent: number;
  daysPassed: number;
  daysInPeriod: number;
}) {
  const dailyBudget = budget / daysInPeriod;
  const expectedSpent = dailyBudget * daysPassed;

  if (spent < expectedSpent * 0.9) {
    return t("insights.ahead");
  }

  if (spent > expectedSpent * 1.1) {
    return t("insights.behind");
  }

  return t("insights.onPace");
}

// ⭐ Hoofd-insight (premium)
export function generateRealisticInsight({
  sortedCategories,
  budget,
  spent,
  daysPassed,
  daysInPeriod,
}: {
  sortedCategories: [string, number][] | undefined;
  budget: number;
  spent: number;
  daysPassed: number;
  daysInPeriod: number;
}) {
  const safeCategories = Array.isArray(sortedCategories)
    ? sortedCategories
    : [];

  const categoryInsight = analyzeCategories(safeCategories);
  const curveInsight = analyzeSpendingCurve({
    budget,
    spent,
    daysPassed,
    daysInPeriod,
  });

  return `${categoryInsight} ${curveInsight}`;
}
