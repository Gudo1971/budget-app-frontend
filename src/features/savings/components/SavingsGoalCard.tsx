import type { SavingsGoal } from "../types/SavingsGoal";
import {
  Box,
  Text,
  Progress,
  useColorMode,
  useTheme,
  Button,
} from "@chakra-ui/react";
import { useI18n } from "@/i18n/useI18n";
import { colors } from "@/theme/colors";

type SavingsGoalCardProps = {
  goal: SavingsGoal;
  onEdit: (goal: SavingsGoal) => void;
};

export function SavingsGoalCard({ goal, onEdit }: SavingsGoalCardProps) {
  const currentAmount = Number(goal.current_amount);
  const targetAmount = Number(goal.target_amount);
  const progress =
    targetAmount > 0 ? Math.min((currentAmount / targetAmount) * 100, 100) : 0;
  const { lang, t } = useI18n();

  const currencyFormater = new Intl.NumberFormat(
    lang === "nl" ? "nl-NL" : "en-US",
    {
      style: "currency",
      currency: "EUR",
    },
  );

  const { colorMode } = useColorMode();
  const theme = useTheme();
  const text =
    colorMode === "light" ? colors.light.text : theme.colors.dark.text;
  const surface =
    colorMode === "light" ? colors.light.surface : colors.dark.surface;
  const border =
    colorMode === "light" ? colors.light.border : colors.dark.border;

  return (
    <Box
      w="full"
      p={4}
      border="1px solid"
      borderColor={border}
      borderRadius="lg"
      bg={surface}
      color={text}
      boxShadow="0 0 12px rgba( 0, 255, 255. 0.08)"
    >
      {goal.name}
      <Text>{progress.toFixed(0)}%</Text>
      <Text>
        {currencyFormater.format(currentAmount)} /{" "}
        {currencyFormater.format(targetAmount)}
      </Text>
      {goal.deadline && (
        <Text fontSize="sm" mt={2}>
          {t("savings.deadline")}:{" "}
          {new Intl.DateTimeFormat(lang === "nl" ? "nl-NL" : "en-US", {
            timeZone: "UTC",
            dateStyle: "medium",
          }).format(
            new Date(`${String(goal.deadline).slice(0, 10)}T00:00:00Z`),
          )}
        </Text>
      )}
      <Progress value={progress} max={100} colorScheme="teal" size="sm" />
      <Button
        size="sm"
        variant="outline"
        colorScheme="teal"
        mt={3}
        onClick={() => onEdit(goal)}
      >
        {t("savings.editGoal")}
      </Button>
    </Box>
  );
}
