import { Box, Heading, Text, VStack } from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import { t } from "@/i18n/i18n";

export default function CategoryInsightsPage() {
  const { id } = useParams();

  return (
    <Box p={6}>
      <VStack align="start" spacing={4}>
        <Heading size="lg" color="cyan.300">
          {t("categoryInsights.title")}
        </Heading>

        <Text fontSize="md" color="gray.400">
          {t("categoryInsights.categoryId")}: {id}
        </Text>

        <Text fontSize="sm" color="gray.500">
          {t("categoryInsights.intro")}
        </Text>

        <VStack align="start" spacing={1} pl={2}>
          <Text fontSize="sm" color="gray.400">
            • {t("categoryInsights.charts")}
          </Text>
          <Text fontSize="sm" color="gray.400">
            • {t("categoryInsights.trends")}
          </Text>
          <Text fontSize="sm" color="gray.400">
            • {t("categoryInsights.merchants")}
          </Text>
          <Text fontSize="sm" color="gray.400">
            • {t("categoryInsights.compare")}
          </Text>
          <Text fontSize="sm" color="gray.400">
            • {t("categoryInsights.recurring")}
          </Text>
          <Text fontSize="sm" color="gray.400">
            • {t("categoryInsights.peaks")}
          </Text>
        </VStack>

        <Text fontSize="sm" color="gray.500" mt={4}>
          {t("categoryInsights.placeholder")}
        </Text>
      </VStack>
    </Box>
  );
}
