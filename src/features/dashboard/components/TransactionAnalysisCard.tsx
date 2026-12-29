import { VStack, Box, Text, useColorModeValue } from "@chakra-ui/react";
import { CardWrapper } from "../../../components/ui/CardWrapper";
import { DonutChart } from "../../../components/charts/DonutChart";
import { SectionHeader } from "../../../components/ui/SectionHeader";
import { generateRealisticInsight } from "../../../lib/ai/realisticInsights";
import { SubSectionHeader } from "../../../components/ui/SubSectionHeader";
import type { Category } from "@/features/categories/types/Category";
import { getCategoryName } from "@/shared/constants/categories";
import { t, formatNumber } from "@/i18n/i18n";

export type TransactionAnalysisCardProps = {
  total: number;
  categories: Record<string, number>;
  categoryList: Category[];
  transactions: { category_id: number | null; amount: number | string }[];
  stressScore: number;
  sortedCategories: [string, number][];
  budget: number;
  spent: number;
  daysPassed: number;
  daysInPeriod: number;
};

export const TransactionAnalysisCard = (
  props: TransactionAnalysisCardProps,
) => {
  const {
    transactions,
    categoryList,
    sortedCategories,
    budget,
    spent,
    daysPassed,
    daysInPeriod,
  } = props;
  const panelBg = useColorModeValue("gray.50", "gray.900");
  const panelBorder = useColorModeValue("gray.200", "whiteAlpha.200");
  const textColor = useColorModeValue("gray.700", "gray.300");
  const mutedColor = useColorModeValue("gray.600", "gray.400");
  const trackBg = useColorModeValue("gray.200", "gray.700");

  const expensesByCategory = new Map<
    number | null,
    { name: string; value: number; category_id: number | null }
  >();

  for (const transaction of transactions) {
    const amount = Number(transaction.amount);
    if (!(amount < 0)) continue;

    const id = transaction.category_id;
    const item = expensesByCategory.get(id);
    if (item) {
      item.value += Math.abs(amount);
    } else {
      expensesByCategory.set(id, {
        name:
          categoryList.find((category) => category.id === id)?.name ??
          getCategoryName(id),
        value: Math.abs(amount),
        category_id: id,
      });
    }
  }

  const summaryData = Array.from(expensesByCategory.values());

  const insight = generateRealisticInsight({
    sortedCategories,
    budget,
    spent,
    daysPassed,
    daysInPeriod,
  });

  const remaining = budget - spent;
  const spentPct = budget > 0 ? (spent / budget) * 100 : 0;

  return (
    <CardWrapper>
      <VStack align="start" spacing={4} w="full">
        <SectionHeader
          label={t("dashboard.analysisTitle")}
          info={t("dashboard.analysisInfo")}
        />

        <Box
          w="full"
          bg={panelBg}
          borderRadius="md"
          px={4}
          py={3}
          border="1px solid"
          borderColor={panelBorder}
        >
          <Text fontSize="sm" color={textColor} mb={3}>
            {insight}
          </Text>

          <SubSectionHeader
            label={t("dashboard.spendingSplit")}
            info={t("dashboard.spendingSplitInfo")}
          />

          <Box w="full" mt={3}>
            <DonutChart data={summaryData} remaining={remaining} />
          </Box>

          <Box mt={5}>
            <Text fontSize="sm" color={mutedColor} mb={1}>
              {t("dashboard.budgetProgress")}
            </Text>

            <Box
              w="full"
              h="10px"
              bg={trackBg}
              borderRadius="full"
              overflow="hidden"
            >
              <Box
                h="full"
                w={`${spentPct}%`}
                bg={
                  spentPct > 90
                    ? "red.400"
                    : spentPct > 60
                      ? "orange.400"
                      : "green.400"
                }
                transition="width 0.3s ease"
              />
            </Box>

            <Text fontSize="xs" color={mutedColor} mt={1}>
              {t("dashboard.spentOfBudget", {
                spent: formatNumber(spent),
                budget: formatNumber(budget),
                left: formatNumber(remaining),
              })}
            </Text>
          </Box>
        </Box>
      </VStack>
    </CardWrapper>
  );
};
