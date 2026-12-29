import { Box, Flex, HStack, Progress, Text } from "@chakra-ui/react";
import { useI18n } from "@/i18n/useI18n";
import { formatEuro, useAllocationColors, type AllocationRow } from "./shared";

export function SubBudgetProgressRow({ row }: { row: AllocationRow }) {
  const { t, lang } = useI18n();
  const colors = useAllocationColors();

  const remaining = Math.round((row.amount - row.spent) * 100) / 100;
  const percentage =
    row.amount > 0 ? (row.spent / row.amount) * 100 : row.spent > 0 ? 100 : 0;
  const scheme =
    percentage >= 95 ? "red" : percentage >= 50 ? "blue" : "green";
  // Round down so 99.8% never reads as a fully used budget.
  const shownPercentage = Math.floor(percentage + 1e-9);

  return (
    <Box as="li">
      <Flex justify="space-between" wrap="wrap" columnGap={3} fontSize="sm" mb={2}>
        <HStack spacing={2} minW={0}>
          <Box
            w="12px"
            h="12px"
            flexShrink={0}
            borderRadius="full"
            bg={row.color}
          />
          <Text noOfLines={1} title={row.name}>
            {row.name}
          </Text>
        </HStack>
        <Text whiteSpace="nowrap" ml="auto">
          {formatEuro(row.spent, lang)} / {formatEuro(row.amount, lang)}
        </Text>
      </Flex>

      <Progress
        value={Math.min(percentage, 100)}
        sx={{ "& [role=progressbar]": { bg: `${scheme}.400` } }}
        bg={colors.border}
        h="10px"
        borderRadius="full"
        aria-label={`${row.name}: ${shownPercentage}% ${t("budget.used")}`}
      />

      <Flex
        justify="space-between"
        mt={1}
        fontSize="xs"
        color={colors.textMuted}
      >
        <Text color={remaining < 0 ? "red.500" : undefined}>
          {t("budget.allocation.remaining")}: {formatEuro(remaining, lang)}
        </Text>
        <Text>
          {shownPercentage}% {t("budget.used")}
        </Text>
      </Flex>
    </Box>
  );
}
