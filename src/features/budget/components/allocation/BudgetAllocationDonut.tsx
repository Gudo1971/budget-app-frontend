import { useEffect, useRef, useState } from "react";
import {
  Box,
  Flex,
  Heading,
  HStack,
  SimpleGrid,
  Text,
  useColorModeValue,
  useToken,
} from "@chakra-ui/react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { useI18n } from "@/i18n/useI18n";
import {
  formatEuro,
  formatPercentage,
  useAllocationColors,
  type AllocationRow,
} from "./shared";

type Props = {
  totalBudget: number;
  rows: AllocationRow[];
};

export function BudgetAllocationDonut({ totalBudget, rows }: Props) {
  const { t, lang } = useI18n();
  const colors = useAllocationColors();
  const [unallocatedColor] = useToken("colors", [
    useColorModeValue("gray.300", "gray.600"),
  ]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  // Touch devices have no hover: a tap outside the chart restores the total.
  useEffect(() => {
    const reset = (event: PointerEvent) => {
      if (!chartRef.current?.contains(event.target as Node)) setActiveId(null);
    };
    document.addEventListener("pointerdown", reset);
    return () => document.removeEventListener("pointerdown", reset);
  }, []);

  const allocations = rows
    .filter((row) => row.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .map((row) => ({
      id: row.categoryId,
      name: row.name,
      color: row.color,
      amount: row.amount,
    }));
  const allocated = allocations.reduce((sum, item) => sum + item.amount, 0);
  const difference = Math.round((totalBudget - allocated) * 100) / 100;
  const unallocated = {
    id: -1,
    name: t("budget.allocation.unallocated"),
    color: unallocatedColor,
    amount: Math.max(difference, 0),
  };
  const segments =
    unallocated.amount > 0 ? [...allocations, unallocated] : allocations;
  const active = segments.find((segment) => segment.id === activeId);

  // A group is only useful when it replaces at least two categories.
  const legendCount = allocations.length > 4 ? 3 : allocations.length;
  const grouped = allocations.slice(legendCount);
  const legend = allocations
    .slice(0, legendCount)
    .map(({ id, name, color }) => ({ id, name, color }));
  if (grouped.length > 0) {
    const step = 100 / grouped.length;
    const stops = grouped.map(
      (item, index) => `${item.color} ${index * step}% ${(index + 1) * step}%`,
    );
    legend.push({
      id: -2,
      name: t("budget.allocation.otherBudgets"),
      color: `conic-gradient(${stops.join(", ")})`,
    });
  }
  if (unallocated.amount > 0) legend.push(unallocated);

  return (
    <Box minW={0}>
      <Heading as="h2" size="sm" mb={2}>
        {t("budget.allocation.chartTitle")}
      </Heading>
      <Text fontSize="sm" color={colors.textMuted} mb={4}>
        {t("budget.allocation.chartSubtitle")}
      </Text>

      <Box
        ref={chartRef}
        position="relative"
        w="full"
        maxW="280px"
        mx="auto"
        onClick={() => setActiveId(null)}
        sx={{ "*:focus:not(:focus-visible)": { outline: "none" } }}
      >
        <ResponsiveContainer width="100%" aspect={1}>
          <PieChart>
            <Pie
              data={segments}
              dataKey="amount"
              nameKey="name"
              innerRadius="66%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              stroke="none"
              isAnimationActive={false}
              onMouseEnter={(_, index) => setActiveId(segments[index].id)}
              onMouseLeave={() => setActiveId(null)}
              onClick={(_, index, event) => {
                event.stopPropagation();
                setActiveId(segments[index].id);
              }}
            >
              {segments.map((segment) => (
                <Cell
                  key={segment.id}
                  fill={segment.color}
                  opacity={active && active.id !== segment.id ? 0.4 : 1}
                  cursor="pointer"
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <Flex
          position="absolute"
          inset="20%"
          direction="column"
          align="center"
          justify="center"
          textAlign="center"
          pointerEvents="none"
          aria-live="polite"
        >
          <Text fontSize="sm" color={colors.textMuted} noOfLines={2}>
            {active ? active.name : t("budget.allocation.monthlyBudget")}
          </Text>
          <Text fontSize="2xl" fontWeight="bold">
            {formatEuro(active ? active.amount : totalBudget, lang)}
          </Text>
          {active && (
            <Text fontSize="sm" color={colors.textMuted}>
              {formatPercentage(active.amount / totalBudget, lang)}
            </Text>
          )}
        </Flex>
      </Box>

      <SimpleGrid
        as="ul"
        columns={{ base: 1, sm: 2 }}
        spacing={2}
        mt={4}
        listStyleType="none"
      >
        {legend.map((item) => (
          <HStack as="li" key={item.id} spacing={2} minW={0}>
            <Box
              w="10px"
              h="10px"
              flexShrink={0}
              borderRadius="full"
              bg={item.color}
            />
            <Text fontSize="sm" noOfLines={1} title={item.name}>
              {item.name}
            </Text>
          </HStack>
        ))}
      </SimpleGrid>

      {difference < 0 && (
        <Text fontSize="sm" color="red.500" mt={3}>
          {t("budget.allocation.overAllocated")}:{" "}
          {formatEuro(-difference, lang)}
        </Text>
      )}
    </Box>
  );
}
