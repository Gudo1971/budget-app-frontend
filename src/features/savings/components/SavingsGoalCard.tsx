import type { SavingsGoal } from "../types/SavingsGoal";
import {
  Box,
  Text,
  Progress,
  useColorMode,
  useTheme,
  Button,
  Badge,
} from "@chakra-ui/react";
import { useI18n } from "@/i18n/useI18n";
import { colors } from "@/theme/colors";

type SavingsGoalCardProps = {
  goal: SavingsGoal;
  onEdit: (goal: SavingsGoal) => void;
  onArchive: (goal: SavingsGoal) => void;
  onTransfer: (goal: SavingsGoal) => void;
};
export function SavingsGoalCard({
  goal,
  onEdit,
  onArchive,
  onTransfer,
}: SavingsGoalCardProps) {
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
      opacity={goal.status === "archived" ? 0.7 : 1}
    >
      {goal.name}
      {goal.status === "archived" && (
        <Badge colorScheme="gray" ml={2}>
          {t("savings.archived")}
        </Badge>
      )}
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
      {goal.status !== "archived" && (
        <Button
          size="sm"
          variant="outline"
          colorScheme="orange"
          mt={3}
          ml={2}
          onClick={() => onArchive(goal)}
        >
          {t("savings.archiveGoal")}
        </Button>
      )}
      {goal.status !== "archived" && (
        <Button
          size="sm"
          variant="outline"
          colorScheme="teal"
          mt={3}
          onClick={() => onEdit(goal)}
        >
          {t("savings.editGoal")}
        </Button>
      )}
      {goal.status !== "archived" && currentAmount > 0 && (
        <Button
          size="sm"
          variant="outline"
          colorScheme="blue"
          mt={3}
          ml={2}
          onClick={() => onTransfer(goal)}
        >
          {t("savings.transferSubmit")}
        </Button>
      )}
    </Box>
  );
}
