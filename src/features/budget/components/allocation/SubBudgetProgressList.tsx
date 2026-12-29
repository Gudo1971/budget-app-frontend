import { Box, Heading, Text, VStack } from "@chakra-ui/react";
import { useI18n } from "@/i18n/useI18n";
import { SubBudgetProgressRow } from "./SubBudgetProgressRow";
import { useAllocationColors, type AllocationRow } from "./shared";

export function SubBudgetProgressList({ rows }: { rows: AllocationRow[] }) {
  const { t } = useI18n();
  const colors = useAllocationColors();

  return (
    <Box minW={0}>
      <Heading as="h2" size="sm" mb={2}>
        {t("budget.allocation.listTitle")}
      </Heading>
      <Text fontSize="sm" color={colors.textMuted} mb={4}>
        {t("budget.allocation.listSubtitle")}
      </Text>

      {rows.length === 0 ? (
        <Text fontSize="sm" color={colors.textMuted}>
          {t("budget.allocation.noSubBudgets")}
        </Text>
      ) : (
        <VStack
          as="ul"
          align="stretch"
          spacing={4}
          listStyleType="none"
          maxH="420px"
          overflowY="auto"
          pr={2}
          tabIndex={0}
          aria-label={t("budget.allocation.listTitle")}
        >
          {rows.map((row) => (
            <SubBudgetProgressRow key={row.categoryId} row={row} />
          ))}
        </VStack>
      )}
    </Box>
  );
}
