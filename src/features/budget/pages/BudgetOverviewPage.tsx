import {
  Box,
  VStack,
  Text,
  Skeleton,
  useColorModeValue,
  HStack,
  Divider,
} from "@chakra-ui/react";

import { Link } from "react-router-dom";
import { getNeonColor } from "@/hooks/getNeonColor";

import type { Budget } from "../types/Budget";
import { t, monthName, formatNumber } from "@/i18n/i18n";

type BudgetOverviewProps = {
  budgets: Budget[];
  loading: boolean;
};

export function BudgetOverviewPage({ budgets, loading }: BudgetOverviewProps) {
  const bg = useColorModeValue("rgba(255,255,255,0.06)", "rgba(0,0,0,0.35)");
  const border = useColorModeValue("whiteAlpha.300", "whiteAlpha.200");

  return (
    <VStack align="stretch" spacing={5} p={5}>
      <Text fontSize="xl" fontWeight="bold" color="gray.200">
        {t("budget.overviewTitle")}
      </Text>

      {loading ? (
        <Skeleton height="40px" />
      ) : budgets.length === 0 ? (
        <Text color="gray.500">{t("budget.noBudgets")}</Text>
      ) : (
        budgets.map((budget) => {
          const neon = getNeonColor(budget.month); // ✔ PURE FUNCTIE, GEEN HOOK

          return (
            <Box
              key={budget.id}
              as={Link}
              to={`/app/budget/${budget.month.replace("-", "/")}`}
              p={5}
              borderRadius="lg"
              bg={bg}
              border="1px solid"
              borderColor={border}
              backdropFilter="blur(8px)"
              cursor="pointer"
              transition="0.25s ease"
              _hover={{
                transform: "scale(1.015)",
                boxShadow: `0 0 25px ${neon.glow}`,
              }}
            >
              <VStack align="stretch" spacing={2}>
                <HStack justify="space-between">
                  <Text
                    fontSize="lg"
                    fontWeight="bold"
                    bgGradient={`linear(to-r, ${neon.text}, ${neon.color})`}
                    bgClip="text"
                  >
                    {monthName(Number(budget.month.slice(5, 7)))}{" "}
                    {budget.month.slice(0, 4)}
                  </Text>

                  <Text fontSize="md" color="gray.300">
                    €{formatNumber(budget.total_budget)}
                  </Text>
                </HStack>

                <Divider borderColor="whiteAlpha.200" />

                <Text fontSize="sm" color="gray.400">
                  {budget.subBudgets?.length ?? 0}{" "}
                  {t("budget.subBudgets").toLowerCase()}
                </Text>
              </VStack>
            </Box>
          );
        })
      )}
    </VStack>
  );
}
