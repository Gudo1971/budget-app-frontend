import { VStack, Heading, Text } from "@chakra-ui/react";
import { CardWrapper } from "../../../components/ui/CardWrapper";
import { t } from "@/i18n/i18n";

export function SavingsGoalCard() {
  return (
    <CardWrapper>
      <VStack align="start" spacing={3}>
        <Heading size="sm">{t("dashboard.savingsGoal")}</Heading>
        <Text fontSize="sm" color="gray.600">
          {t("dashboard.savingsGoalHint")}
        </Text>
      </VStack>
    </CardWrapper>
  );
}
