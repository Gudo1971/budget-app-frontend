import { useEffect, useState } from "react";
import {
  Box,
  Heading,
  Text,
  Button,
  Image,
  VStack,
  SimpleGrid,
  Container,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { apiHealthCheck } from "@/lib/api/api";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { useI18n } from "@/i18n/useI18n";

const MAX_WAIT_SECONDS = 90;
const HEALTH_CHECK_INTERVAL_MS = 5000;

type FeatureProps = {
  title: string;
  description: string;
};

function Feature({ title, description }: FeatureProps) {
  return (
    <VStack align="start" spacing={2}>
      <Heading size="md">{title}</Heading>
      <Text color="gray.600" _dark={{ color: "gray.300" }}>
        {description}
      </Text>
    </VStack>
  );
}

export default function LandingPage() {
  const { t } = useI18n();
  const [timeLeft, setTimeLeft] = useState(MAX_WAIT_SECONDS);
  const [isReady, setIsReady] = useState(false);

  // Enable the button as soon as the backend responds, with a hard fallback.
  useEffect(() => {
    let isCancelled = false;
    let retryTimeout: number | undefined;

    const checkBackend = async () => {
      try {
        await apiHealthCheck();

        if (!isCancelled) {
          setIsReady(true);
        }
      } catch {
        if (!isCancelled) {
          retryTimeout = window.setTimeout(
            checkBackend,
            HEALTH_CHECK_INTERVAL_MS,
          );
        }
      }
    };

    checkBackend();

    const fallbackTimeout = window.setTimeout(() => {
      if (!isCancelled) {
        setIsReady(true);
      }
    }, MAX_WAIT_SECONDS * 1000);

    return () => {
      isCancelled = true;
      window.clearTimeout(fallbackTimeout);

      if (retryTimeout) {
        window.clearTimeout(retryTimeout);
      }
    };
  }, []);

  useEffect(() => {
    if (isReady) {
      setTimeLeft(0);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isReady]);

  return (
    <Box
      bg="gray.50"
      _dark={{ bg: "gray.900" }}
      minH="100vh"
      py={20}
      position="relative"
    >
      <Box position="absolute" top={4} right={4}>
        <LanguageToggle />
      </Box>
      <Container maxW="6xl">
        {/* HERO */}
        <VStack spacing={6} textAlign="center">
          <Heading fontSize={{ base: "3xl", md: "5xl" }}>
            {t("landing.title")}
          </Heading>

          <Text
            fontSize={{ base: "md", md: "lg" }}
            color="gray.600"
            _dark={{ color: "gray.300" }}
          >
            {t("landing.tagline")}
          </Text>

          <Image
            src="https://res.cloudinary.com/dkpp5c90a/image/upload/v1782046414/cwtvubti3qsvxkubmvgn.png"
            alt={t("landing.imageAlt")}
            maxW="650px"
            borderRadius="lg"
            boxShadow="xl"
          />
          <Button
            colorScheme="teal"
            size="lg"
            as="a"
            href="/app"
            isDisabled={!isReady}
            opacity={isReady ? 1 : 0.6}
            cursor={isReady ? "pointer" : "not-allowed"}
            pointerEvents={isReady ? "auto" : "none"}
          >
            {isReady
              ? t("landing.start")
              : t("landing.warmingUp", { seconds: timeLeft })}
          </Button>

          <Text fontSize="sm" color="gray.500" _dark={{ color: "gray.400" }}>
            {t("landing.inDevelopment")}{" "}
            <RouterLink
              to="/changelog"
              style={{
                color: "#38B2AC",
                textDecoration: "underline",
                textUnderlineOffset: "4px",
                fontWeight: 600,
              }}
            >
              {t("landing.latestUpdates")}
            </RouterLink>
          </Text>
        </VStack>

        {/* FEATURES */}
        <SimpleGrid
          columns={{ base: 1, md: 2 }}
          spacing={10}
          mt={20}
          maxW="800px"
          mx="auto"
          alignItems="start"
        >
          <Feature
            title={t("landing.overviewTitle")}
            description={t("landing.overviewText")}
          />
          <Feature
            title={t("landing.transactionsTitle")}
            description={t("landing.transactionsText")}
          />
          <Feature
            title={t("landing.filtersTitle")}
            description={t("landing.filtersText")}
          />
          <Feature
            title={t("landing.privacyTitle")}
            description={t("landing.privacyText")}
          />
        </SimpleGrid>

        {/* ROADMAP */}
        <Box mt={20} textAlign="center">
          <Heading size="lg">{t("landing.roadmap")}</Heading>
          <Text
            mt={4}
            color="gray.600"
            _dark={{ color: "gray.300" }}
            fontSize="md"
          >
            {t("landing.roadmapText")}
          </Text>
        </Box>

        {/* FOOTER */}
        <Box
          mt={20}
          textAlign="center"
          color="gray.500"
          _dark={{ color: "gray.400" }}
        >
          <Text>{t("landing.footer")}</Text>
        </Box>
      </Container>
    </Box>
  );
}
