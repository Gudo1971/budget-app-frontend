import { Text, VStack, Button, useColorModeValue } from "@chakra-ui/react";
import { CardWrapper } from "../../../components/ui/CardWrapper";
import { t, formatNumber } from "@/i18n/i18n";
import { categoryName, merchantName } from "@/i18n/names";

type InsightItem = {
  name: string;
  amount: number;
};

type VasteLastenCardProps = {
  totalPerMonth: number;
  insights: InsightItem[];
  onOpenOverview: () => void;
};

export function VasteLastenCard({
  totalPerMonth,
  insights,
  onOpenOverview,
}: VasteLastenCardProps) {
  const muted = useColorModeValue("gray.600", "gray.400");

  return (
    <CardWrapper>
      <VStack spacing={3} flex="1" justify="center" align="start">
        <Text fontSize="lg" fontWeight="bold">
          {t("dashboard.fixedCosts")}
        </Text>

        <Text fontSize="sm" color={muted}>
          {t("dashboard.totalPerMonth")}: €{formatNumber(totalPerMonth)}
        </Text>

        <VStack spacing={1} align="start">
          {insights.map((item) => (
            <Text key={item.name}>
              {merchantName(categoryName(item.name))}: €{formatNumber(item.amount)}
            </Text>
          ))}
        </VStack>

        <Button size="sm" mt={2} onClick={onOpenOverview}>
          {t("dashboard.viewOverview")}
        </Button>
      </VStack>
    </CardWrapper>
  );
}
