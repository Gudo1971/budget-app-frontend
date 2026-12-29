import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  Badge,
  Button,
  HStack,
  UnorderedList,
  ListItem,
} from "@chakra-ui/react";
import { changelog } from "@/data/changelog";
import { changelogEn } from "@/data/changelog.en";
import { Link as RouterLink } from "react-router-dom";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { useI18n } from "@/i18n/useI18n";
import { formatDate } from "@/i18n/i18n";

export const ChangelogPage = () => {
  const { t, lang } = useI18n();
  const sortedChangelog = [...changelog].sort((a, b) => {
    const dateComparison = b.date.localeCompare(a.date);

    if (dateComparison !== 0) {
      return dateComparison;
    }

    return b.id - a.id;
  });
  return (
    <Container maxW="container.md" py={10}>
      <VStack gap={8} align="stretch">
        <HStack justify="space-between">
          <Button
            as={RouterLink}
            to="/"
            colorScheme="teal"
            variant="outline"
          >
            {t("changelog.backHome")}
          </Button>
          <LanguageToggle />
        </HStack>
        <Box>
          <Heading size="2xl" mb={3}>
            {t("changelog.title")}
          </Heading>

          <Text color="gray.500">{t("changelog.subtitle")}</Text>
        </Box>

        {sortedChangelog.map((entry) => {
          const update =
            lang === "en" ? { ...entry, ...changelogEn[entry.id] } : entry;

          return (
            <Box
              key={update.id}
              p={6}
              borderWidth="1px"
              borderRadius="lg"
              boxShadow="sm"
            >
              <VStack align="stretch" gap={3}>
                <Text fontSize="sm" color="gray.500">
                  {formatDate(update.date)}
                </Text>

                <Badge bg="blue.500" color="white" width="fit-content">
                  {t(`changelog.${update.type}`)}
                </Badge>

                <Heading size="md">{update.title}</Heading>

                <Text>{update.description}</Text>

                {update.changes && (
                  <UnorderedList spacing={1}>
                    {update.changes.map((change) => (
                      <ListItem key={change}>{change}</ListItem>
                    ))}
                  </UnorderedList>
                )}
              </VStack>
            </Box>
          );
        })}
      </VStack>
    </Container>
  );
};
