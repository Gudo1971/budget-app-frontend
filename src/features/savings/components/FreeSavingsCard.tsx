import type { SavingsGoal } from "../types/SavingsGoal";
import { Box, Text, useColorMode, useTheme } from "@chakra-ui/react";
import { useI18n } from "@/i18n/useI18n";
import { colors } from "@/theme/colors";

type FreeSavingsCardProps = {
  goal: SavingsGoal;
};

export function FreeSavingsCard({ goal }: FreeSavingsCardProps) {
  const { lang, t } = useI18n();

  const currentAmount = Number(goal.current_amount);

  const currencyFormatter = new Intl.NumberFormat(
    lang === "nl" ? "nl-NL" : "en-US",
    {
      style: "currency",
      currency: "EUR",
    },
  );

  // light Dark mode styling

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
      boxShadow="0 0 12px rgba(0, 255, 255, 0.08)"
    >
      <Text fontWeight="bold">{t("savings.freeSavings")}</Text>
      <Text fontSize="2xl">{currencyFormatter.format(currentAmount)}</Text>
    </Box>
  );
}
