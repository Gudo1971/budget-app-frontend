import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  Badge,
  Button,
} from "@chakra-ui/react";
import { changelog } from "@/data/changelog";
import { Link as RouterLink } from "react-router-dom";
export const ChangelogPage = () => {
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
        <Button
          as={RouterLink}
          to="/"
          colorScheme="teal"
          variant="outline"
          alignSelf="flex-start"
        >
          ← Terug naar home
        </Button>
        <Box>
          <Heading size="2xl" mb={3}>
            Changelog
          </Heading>

          <Text color="gray.500">
            Bekijk de nieuwste updates en verbeteringen van de Budget App.
          </Text>
        </Box>

        {sortedChangelog.map((update) => (
          <Box
            key={update.id}
            p={6}
            borderWidth="1px"
            borderRadius="lg"
            boxShadow="sm"
          >
            <VStack align="stretch" gap={3}>
              <Text fontSize="sm" color="gray.500">
                {update.date}
              </Text>

              <Badge bg="blue.500" color="white" width="fit-content">
                {update.type}
              </Badge>

              <Heading size="md">{update.title}</Heading>

              <Text>{update.description}</Text>

              <Text>{update.changes}</Text>
            </VStack>
          </Box>
        ))}
      </VStack>
    </Container>
  );
};
