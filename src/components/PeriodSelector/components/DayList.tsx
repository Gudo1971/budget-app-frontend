import { Box, VStack, Text, useColorModeValue } from "@chakra-ui/react";
import { dayName } from "@/i18n/i18n";

type DayListProps = {
  weekNumber: number;
  selectedDays: (string | number)[];
  multiSelected?: (string | number)[];
  onSelect: (day: number) => void;
};

const DAYS = [0, 1, 2, 3, 4, 5, 6];

export function DayList({
  weekNumber,
  selectedDays,
  multiSelected = [],
  onSelect,
}: DayListProps) {
  const bgNormal = useColorModeValue("gray.100", "gray.700");
  const bgHover = useColorModeValue("gray.200", "gray.600");
  const textNormal = useColorModeValue("black", "gray.100");
  const bgMulti = useColorModeValue("blue.200", "blue.600");
  const bgMultiHover = useColorModeValue("blue.300", "blue.500");

  return (
    <VStack align="stretch" spacing={1}>
      {DAYS.map((day) => {
        const isSelected = selectedDays.includes(day);
        const isMulti = multiSelected.includes(day);

        return (
          <Box
            key={day}
            p={2}
            borderRadius="md"
            cursor="pointer"
            bg={isSelected ? "blue.500" : isMulti ? bgMulti : bgNormal}
            color={isSelected ? "white" : textNormal}
            _hover={{
              bg: isSelected ? "blue.600" : isMulti ? bgMultiHover : bgHover,
            }}
            onClick={() => onSelect(day)}
          >
            <Text
              fontWeight={isSelected ? "bold" : isMulti ? "semibold" : "normal"}
            >
              {dayName(day)}
            </Text>
          </Box>
        );
      })}
    </VStack>
  );
}
