import {
  VStack,
  HStack,
  Heading,
  Select,
  Box,
  useColorMode,
  IconButton,
  Text,
  Button,
} from "@chakra-ui/react";

import { FiSettings } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useState, useMemo, useEffect } from "react";

import { InsightsCarousel } from "@/features/insights/components/InsightsCarousel";
import { TransactionAnalysisCard } from "@/features/dashboard/components/TransactionAnalysisCard";
import { CategoryStatsCard } from "@/features/dashboard/components/CategoryStatsCard";
import { BudgetProgressCard } from "@/features/dashboard/components/BudgetProgressCard";
import { InsightBox } from "@/features/dashboard/components/InsightBox";

import {
  calculateRealisticStress,
  generateRealisticInsight,
} from "@/lib/ai/realisticInsights";
import { useAllTransactions } from "@/hooks/useAllTransactions";
import { useCategories } from "@/features/categories/hooks/useCategories";

import { useDateFilter } from "@/context/DateFilterContext";
import { getCategoryName } from "@/shared/constants/categories";
import { getLocale, formatNumber, t as translate } from "@/i18n/i18n";
import { categoryName } from "@/i18n/names";
import { apiGet } from "@/lib/api/api";
// --------------------------------------------------
//  TYPES
// --------------------------------------------------

type UITransaction = {
  id: string;
  date: string;
  amount: number | string;
  category_id: number | null;
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function extractAvailableMonths(transactions: { date: string }[]) {
  const set = new Set<string>();

  transactions.forEach((t) => {
    const d = parseLocalDate(t.date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    set.add(`${year}-${month}`);
  });

  return Array.from(set).sort().reverse();
}

function isInRange(dateString: string, from: Date, to: Date) {
  const d = parseLocalDate(dateString);
  return d >= from && d <= to;
}

function parseLocalDate(dateString: string) {
  const [datePart] = dateString.split("T");
  const [year, month, day] = datePart.split("-").map(Number);

  if (!year || !month || !day) {
    return new Date(dateString);
  }

  return new Date(year, month - 1, day);
}

function formatYearMonth(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function formatDateLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthToRange(yearMonth: string) {
  const [year, month] = yearMonth.split("-");

  return {
    from: new Date(Number(year), Number(month) - 1, 1),
    to: new Date(Number(year), Number(month), 0),
  };
}

// --------------------------------------------------
//  DASHBOARD PAGE 2.0
// --------------------------------------------------

export default function DashboardPage() {
  const { colorMode } = useColorMode();
  const navigate = useNavigate();
  const [activeCard, setActiveCard] = useState(0);
  const [savingsBalance, setSavingsBalance] = useState<number | null>(null);

  const { range, setRange } = useDateFilter();
  const { categories: categoryList } = useCategories();

  const fromDate = range.from;
  const toDate = range.to;

  const from = formatDateLocal(fromDate);
  const to = formatDateLocal(toDate);

  // alle transacties voor de maand-selector
  const {
    data: allTransactions = [],
    isPending,
    isError,
    isFetching,
    refetch,
  } = useAllTransactions();

  const availableMonths = useMemo(
    () => extractAvailableMonths(allTransactions),
    [allTransactions],
  );

  const selectedYearMonth = formatYearMonth(fromDate);
  useEffect(() => {
    let cancelled = false;

    setSavingsBalance(null);

    apiGet<{ month: string; total_balance: number }>(
      `/savings/balance?userId=demo-user&month=${selectedYearMonth}`,
    )
      .then((data) => {
        if (!cancelled) {
          setSavingsBalance(data.total_balance);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Failed to fetch savings balance:", error);
          setSavingsBalance(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedYearMonth]);

  const selectedMonthValue = availableMonths.includes(selectedYearMonth)
    ? selectedYearMonth
    : (availableMonths[0] ?? selectedYearMonth);

  useEffect(() => {
    if (availableMonths.length === 0) return;

    if (!availableMonths.includes(selectedYearMonth)) {
      setRange(monthToRange(availableMonths[0]));
    }
  }, [availableMonths, selectedYearMonth, setRange]);

  if (isError) {
    return (
      <VStack w="full" align="stretch" gap={4}>
        <Heading size="lg">Dashboard</Heading>
        <Text role="alert">{translate("tx.loadError")}</Text>
        <Button
          alignSelf="start"
          onClick={() => void refetch()}
          isLoading={isFetching}
        >
          {translate("common.retry")}
        </Button>
      </VStack>
    );
  }

  if (
    isPending ||
    (availableMonths.length > 0 && !availableMonths.includes(selectedYearMonth))
  ) {
    return (
      <VStack w="full" align="stretch" gap={4}>
        <Heading size="lg">Dashboard</Heading>
        <Text role="status">{translate("tx.loading")}</Text>
      </VStack>
    );
  }

  const uiTransactions: UITransaction[] = allTransactions
    .filter((t) => isInRange(t.date, fromDate, toDate))
    .map((t) => ({
      ...t,
      id: String(t.id),
    }));

  const resolveCategoryName = (id: number | null) =>
    categoryList.find((category) => category.id === id)?.name ??
    getCategoryName(id);

  // --------------------------------------------------
  //INKOMEN
  // --------------------------------------------------

  const incomeTransactions = uiTransactions.filter(
    (t) => Number(t.amount) > 0 && t.category_id !== 18,
  );

  const income = incomeTransactions.reduce(
    (sum, t) => sum + Number(t.amount),
    0,
  );

  const incomeByCategory = incomeTransactions.reduce<Record<string, number>>(
    (acc, t) => {
      const cat = resolveCategoryName(t.category_id);
      acc[cat] = (acc[cat] ?? 0) + Number(t.amount);
      return acc;
    },
    {},
  );

  // --------------------------------------------------
  // UITGAVEN
  // --------------------------------------------------

  const categories = uiTransactions.reduce<Record<string, number>>((acc, t) => {
    const amount = Number(t.amount);

    if (amount < 0) {
      const catName = resolveCategoryName(t.category_id);
      acc[catName] = (acc[catName] ?? 0) + Math.abs(amount);
    }

    return acc;
  }, {});

  const totalExpenses = Object.values(categories).reduce((a, b) => a + b, 0);

  const entries = Object.entries(categories) as [string, number][];
  const sorted = [...entries].sort((a, b) => b[1] - a[1]);

  // --------------------------------------------------
  // FIXED COSTS
  // --------------------------------------------------

  const FIXED_COST_CATEGORY_IDS = [7, 6];

  const fixedCosts = uiTransactions
    .filter((t) => FIXED_COST_CATEGORY_IDS.includes(t.category_id ?? 0))
    .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0);

  // --------------------------------------------------
  // ⭐ PERIODE BEREKENINGEN
  // --------------------------------------------------

  const daysInPeriod = new Date(
    fromDate.getFullYear(),
    fromDate.getMonth() + 1,
    0,
  ).getDate();

  const isCurrentMonth =
    fromDate.getMonth() === new Date().getMonth() &&
    fromDate.getFullYear() === new Date().getFullYear();

  const daysPassed = isCurrentMonth ? new Date().getDate() : daysInPeriod;
  const daysLeft = daysInPeriod - daysPassed;

  // --------------------------------------------------
  // ⭐ BUDGET & STRESS
  // --------------------------------------------------

  const autoBudget = income;
  const userBudget = null;
  const budget = userBudget ?? autoBudget;

  const stress = calculateRealisticStress({
    budget,
    spent: totalExpenses,
    daysPassed,
    daysInPeriod,
    fixedCosts,
  });

  const stressPercentage = Math.round(stress * 100);
  const stressLevel = stress > 66 ? "red" : stress > 33 ? "orange" : "green";

  const insight = generateRealisticInsight({
    sortedCategories: sorted,
    budget,
    spent: totalExpenses,
    daysPassed,
    daysInPeriod,
  });

  // --------------------------------------------------
  // REMAINING
  // --------------------------------------------------

  const remainingBudget = budget - totalExpenses;
  const remainingDays = daysLeft;

  const dailyAllowance =
    remainingDays > 0 ? remainingBudget / remainingDays : 0;

  const weeklyAllowance =
    remainingDays > 0 ? (remainingBudget / remainingDays) * 7 : 0;

  const weeksRemainingRounded = Math.ceil(remainingDays / 7);

  const remainingInsight = translate("dashboard.remainingInsight", {
    amount: formatNumber(remainingBudget, 0),
    days: remainingDays,
  });

  const dailyInsight = translate("dashboard.dailyInsight", {
    amount: formatNumber(dailyAllowance, 0),
  });

  // With a week or less left, a weekly amount would exceed what remains.
  const weeklyInsight =
    remainingDays > 7
      ? translate("dashboard.weeklyInsight", {
          weeks: weeksRemainingRounded,
          amount: formatNumber(weeklyAllowance, 0),
        })
      : "";

  const spentPercentage = budget > 0 ? (totalExpenses / budget) * 100 : 0;
  const remainingPercentage = 100 - spentPercentage;

  const percentageInsight = translate("dashboard.percentageInsight", {
    spent: spentPercentage.toFixed(0),
    left: remainingPercentage.toFixed(0),
  });

  const stressColorMap = {
    green: colorMode === "light" ? "green.300" : "green.200",
    orange: colorMode === "light" ? "orange.300" : "orange.200",
    red: colorMode === "light" ? "red.300" : "red.200",
  };

  const dynamic = {
    showStress: activeCard === 0,
    remainingInsight: activeCard === 0 ? remainingInsight : "",
    dailyInsight: activeCard === 0 ? dailyInsight : "",
    weeklyInsight: activeCard === 0 ? weeklyInsight : "",
    percentageInsight: activeCard === 0 ? percentageInsight : "",
    spentPercentage: activeCard === 0 ? spentPercentage : 0,
  };

  // --------------------------------------------------
  //  CATEGORY STATS
  // --------------------------------------------------

  const categoryStats = sorted.map(([name, amount]) => {
    const example = uiTransactions.find(
      (t) => resolveCategoryName(t.category_id) === name,
    );

    return {
      id: example?.category_id ?? 0,
      name,
      amount: Number(amount),
      count: uiTransactions.filter(
        (t) => resolveCategoryName(t.category_id) === name,
      ).length,
    };
  });

  // --------------------------------------------------
  // ⭐ RENDER
  // --------------------------------------------------

  return (
    <VStack w="full" align="stretch" gap={6}>
      <HStack justify="space-between" w="full">
        <Heading size="lg">Dashboard</Heading>

        <HStack spacing={3}>
          {/* ⭐ FIXED SELECTOR — gebruikt fromDate */}
          <Select
            value={selectedMonthValue}
            onChange={(e) => {
              setRange(monthToRange(e.target.value));
            }}
            w="160px"
            size="sm"
          >
            {availableMonths.map((ym: string) => {
              const [y, m] = ym.split("-");
              const label = new Date(Number(y), Number(m) - 1).toLocaleString(
                getLocale(),
                { month: "long", year: "numeric" },
              );

              return (
                <option key={ym} value={ym}>
                  {label}
                </option>
              );
            })}
          </Select>

          <IconButton
            aria-label={translate("dashboard.settings")}
            icon={<FiSettings />}
            variant="ghost"
            size="sm"
            onClick={() => navigate("/app/dashboard/insights")}
          />
        </HStack>
      </HStack>

      {/* Inkomensoverzicht */}
      <Box
        w="full"
        maxW="500px"
        mx="auto"
        p={4}
        borderRadius="md"
        bg={colorMode === "light" ? "gray.50" : "gray.700"}
        boxShadow="sm"
        cursor="pointer"
        transition="0.15s ease"
        _hover={{
          boxShadow: "md",
          transform: "scale(1.01)",
          bg: colorMode === "light" ? "gray.100" : "gray.600",
        }}
        onClick={() => navigate("/app/transactions?type=income")}
      >
        <HStack justify="space-between">
          <Heading size="sm">{translate("dashboard.incomeThisMonth")}</Heading>
          <Text fontWeight="bold">€{formatNumber(income)}</Text>
        </HStack>

        <Text fontSize="xs" color="gray.500" mt={1}>
          {translate("dashboard.incomeCount", {
            count: incomeTransactions.length,
          })}
        </Text>

        <VStack align="stretch" spacing={1} mt={3}>
          {Object.entries(incomeByCategory).map(([cat, amount]) => (
            <HStack key={cat} justify="space-between">
              <Text fontSize="sm">{categoryName(cat)}</Text>
              <Text fontSize="sm">€{formatNumber(amount)}</Text>
            </HStack>
          ))}

          <HStack justify="space-between">
            <Text fontSize="sm">{translate("dashboard.savingsBalance")}</Text>
            <Text fontSize="sm">
              {savingsBalance === null
                ? "..."
                : `€${formatNumber(savingsBalance)}`}
            </Text>
          </HStack>
        </VStack>
      </Box>

      <Box w="full" maxW="500px" mx="auto">
        <InsightsCarousel onCardChange={setActiveCard}>
          <TransactionAnalysisCard
            total={totalExpenses}
            categories={categories}
            categoryList={categoryList}
            transactions={uiTransactions}
            stressScore={stressPercentage}
            sortedCategories={sorted}
            budget={budget}
            spent={totalExpenses}
            daysPassed={daysPassed}
            daysInPeriod={daysInPeriod}
          />

          <Box w="full" maxW="500px" mx="auto" mt={4}>
            <BudgetProgressCard
              budget={budget}
              spent={totalExpenses}
              stressScore={stressPercentage}
              remainingBudget={remainingBudget}
              daysPassed={daysPassed}
              daysInPeriod={daysInPeriod}
              daysLeft={daysLeft}
            />
          </Box>

          <CategoryStatsCard
            stats={categoryStats}
            onSelectCategory={(id) => {
              const params = new URLSearchParams({
                category: String(id),
                from: from,
                to: to,
              });

              navigate(`/app/transactions?${params.toString()}`);
            }}
          />
        </InsightsCarousel>
      </Box>

      <Box w="full" display="flex" justifyContent="center">
        <InsightBox
          showStress={dynamic.showStress}
          stress={stressPercentage}
          stressLabel={
            stressLevel === "red"
              ? translate("dashboard.stressHigh")
              : stressLevel === "orange"
                ? translate("dashboard.stressMedium")
                : translate("dashboard.stressLow")
          }
          stressColor={stressColorMap[stressLevel]}
          insight={insight}
          remainingInsight={dynamic.remainingInsight}
          dailyInsight={dynamic.dailyInsight}
          weeklyInsight={dynamic.weeklyInsight}
          percentageInsight={dynamic.percentageInsight}
          spentPercentage={dynamic.spentPercentage}
        />
      </Box>
    </VStack>
  );
}
