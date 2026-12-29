import { Box, SimpleGrid, Skeleton, Text } from "@chakra-ui/react";
import type { Category } from "@/features/categories/types/Category";
import { useI18n } from "@/i18n/useI18n";
import { categoryName } from "@/i18n/names";
import type { Transaction } from "@/shared/types/Transaction";
import { useBudgetGrouping } from "../../hooks/useBudgetGrouping";
import type { Budget } from "../../types/Budget";
import { BudgetAllocationDonut } from "./BudgetAllocationDonut";
import { SubBudgetProgressList } from "./SubBudgetProgressList";
import { useAllocationColors, type AllocationRow } from "./shared";

type Props = {
  month: string;
  budget: Budget | null;
  categories: Category[];
  transactions: Transaction[];
  loading: boolean;
  error: boolean;
};

export function SubBudgetOverview({
  month,
  budget,
  categories,
  transactions,
  loading,
  error,
}: Props) {
  const { t } = useI18n();
  const colors = useAllocationColors();

  // The data hooks can still hold the previous month right after navigating.
  const currentBudget = budget?.month === month ? budget : null;
  const monthTransactions = transactions.filter((transaction) =>
    transaction.date?.startsWith(`${month}-`),
  );
  const { grouped, totalBudget } = useBudgetGrouping(
    monthTransactions,
    categories,
    currentBudget,
  );

  const rows: AllocationRow[] = (currentBudget?.subBudgets ?? [])
    .map((subBudget) => {
      const group = grouped.find(
        (item) => item.category?.id === subBudget.category_id,
      );
      return {
        categoryId: subBudget.category_id,
        name: categoryName(group?.category?.name) || t("budget.allocation.unknownCategory"),
        color: group?.category?.color ?? "#888888",
        amount: Number(subBudget.amount),
        spent: group?.spent ?? 0,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const isLoading = loading || (budget !== null && budget.month !== month);
  const failed = error || !currentBudget;
  const message = failed
    ? t("budget.allocation.loadError")
    : totalBudget <= 0
      ? t("budget.allocation.noBudget")
      : null;

  return (
    <Box
      p={5}
      borderRadius="lg"
      border="1px solid"
      borderColor={colors.border}
      bg={colors.surface}
      color={colors.text}
    >
      {isLoading ? (
        <Skeleton height="320px" />
      ) : message ? (
        <Text fontSize="sm" role={failed ? "alert" : undefined}>
          {message}
        </Text>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8}>
          {/* The donut comes first on small screens. */}
          <Box order={{ base: 2, md: 1 }} minW={0}>
            <SubBudgetProgressList rows={rows} />
          </Box>
          <Box order={{ base: 1, md: 2 }} minW={0}>
            <BudgetAllocationDonut
              key={month}
              totalBudget={totalBudget}
              rows={rows}
            />
          </Box>
        </SimpleGrid>
      )}
    </Box>
  );
}
