import { Box, SimpleGrid, Button } from "@chakra-ui/react";
import { monthName } from "@/i18n/i18n";

export interface MonthGridProps {
  selectedYear: number;
  selectedMonth: number;
  onSelect: (year: number, month: number) => void;
}

const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const years = [2024, 2025, 2026, 2027, 2028, 2029, 2030];

export function MonthGrid({
  selectedYear,
  selectedMonth,
  onSelect,
}: MonthGridProps) {
  return (
    <Box>
      <SimpleGrid columns={7} spacing={2} mb={4}>
        {years.map((y) => (
          <Button
            key={y}
            size="sm"
            variant={y === selectedYear ? "solid" : "outline"}
            onClick={() => onSelect(y, selectedMonth)}
          >
            {y}
          </Button>
        ))}
      </SimpleGrid>

      <SimpleGrid columns={12} spacing={2}>
        {months.map((m) => (
          <Button
            key={m}
            size="sm"
            variant={m === selectedMonth ? "solid" : "outline"}
            onClick={() => onSelect(selectedYear, m)}
          >
            {monthName(m, "short").toUpperCase()}
          </Button>
        ))}
      </SimpleGrid>
    </Box>
  );
}
