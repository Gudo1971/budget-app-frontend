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
  useToast,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { apiHealthCheck } from "@/lib/api/api";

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
  const toast = useToast();

  const [timeLeft, setTimeLeft] = useState(MAX_WAIT_SECONDS);
  const [isReady, setIsReady] = useState(false);

  // Enable the button as soon as the backend responds, with a hard fallback.
  useEffect(() => {
    let isCancelled = false;
    let retryTimeout: number | undefined;
    let hasShownWarningToast = false;
    let backendResponded = false;

    const showWarmingToast = () => {
      if (isCancelled || hasShownWarningToast || backendResponded) return;

      toast({
        title: "Backend wordt opgestart",
        description:
          "Deze demo gebruikt gratis hosting. Het opstarten kan even duren.",
        status: "info",
        duration: 6000,
        isClosable: true,
      });
      hasShownWarningToast = true;
    };

    const warmingTimeout = window.setTimeout(
      showWarmingToast,
      HEALTH_CHECK_INTERVAL_MS,
    );

    const checkBackend = async () => {
      try {
        await apiHealthCheck();

        if (!isCancelled) {
          backendResponded = true;
          window.clearTimeout(warmingTimeout);
          setIsReady(true);
          toast({
            title: "Backend is beschikbaar",
            status: "success",
            duration: 4000,
            isClosable: true,
          });
        }
      } catch {
        if (!isCancelled) {
          showWarmingToast();
          retryTimeout = window.setTimeout(
            checkBackend,
            HEALTH_CHECK_INTERVAL_MS,
          );
        }
      }
    };

    checkBackend();

    const fallbackTimeout = window.setTimeout(() => {
      if (!isCancelled && !backendResponded) {
        toast({
          title: "Het duurt langer dan normaal",
          description:
            "De server reageert momenteel niet. Probeer het over enkele minuten opnieuw.",
          status: "error",
          duration: 6000,
          isClosable: true,
        });
      }
    }, MAX_WAIT_SECONDS * 1000);

    return () => {
      isCancelled = true;
      window.clearTimeout(warmingTimeout);
      window.clearTimeout(fallbackTimeout);

      if (retryTimeout) {
        window.clearTimeout(retryTimeout);
      }
    };
  }, [toast]);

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
    <Box bg="gray.50" _dark={{ bg: "gray.900" }} minH="100vh" py={20}>
      <Container maxW="6xl">
        {/* HERO */}
        <VStack spacing={6} textAlign="center">
          <Heading fontSize={{ base: "3xl", md: "5xl" }}>
            Budget App Under Development
          </Heading>

          <Text
            fontSize={{ base: "md", md: "lg" }}
            color="gray.600"
            _dark={{ color: "gray.300" }}
          >
            Een moderne, snelle en slimme manier om je geld te beheren.
          </Text>

          <Image
            src="https://res.cloudinary.com/dkpp5c90a/image/upload/v1782046414/cwtvubti3qsvxkubmvgn.png"
            alt="Under Development"
            maxW="650px"
            borderRadius="lg"
            boxShadow="xl"
          />
          <Button
            bg={isReady ? "teal.500" : timeLeft === 0 ? "red.500" : "blue.500"}
            color="white"
            size="lg"
            as="a"
            href="/app"
            isDisabled={!isReady}
            opacity={1}
            _disabled={{
              opacity: 1,
              bg: timeLeft === 0 ? "red.500" : "blue.500",
              color: "white",
              cursor: "not-allowed",
            }}
            cursor={isReady ? "pointer" : "not-allowed"}
            pointerEvents={isReady ? "auto" : "none"}
          >
            {isReady
              ? "Start de app"
              : timeLeft === 0
                ? "Backend niet bereikbaar"
                : `Backend opwarmen... ${timeLeft}s`}
          </Button>

          <Text fontSize="sm" color="gray.500" _dark={{ color: "gray.400" }}>
            De volledige versie wordt actief ontwikkeld.{" "}
            <RouterLink
              to="/changelog"
              style={{
                color: "#38B2AC",
                textDecoration: "underline",
                textUnderlineOffset: "4px",
                fontWeight: 600,
              }}
            >
              Bekijk de laatste updates →{" "}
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
            title="Slim overzicht"
            description="Automatische berekeningen, rollover en inzicht in je maandbudget."
          />
          <Feature
            title="Transacties beheren"
            description="Snelle invoer, categorieën en duidelijke filtering."
          />
          <Feature
            title="Maandfilters"
            description="Period filtering met collapsible UI en progress bars."
          />
          <Feature
            title="Privacy-vriendelijk"
            description="Geen tracking. Jouw data blijft van jou."
          />
        </SimpleGrid>

        {/* ROADMAP */}
        <Box mt={20} textAlign="center">
          <Heading size="lg">Development Roadmap</Heading>
          <Text
            mt={4}
            color="gray.600"
            _dark={{ color: "gray.300" }}
            fontSize="md"
          >
            Backend API 80% • UI Components 60% • Database Model 100% •
            Filtering Engine 40%
          </Text>
        </Box>

        {/* FOOTER */}
        <Box
          mt={20}
          textAlign="center"
          color="gray.500"
          _dark={{ color: "gray.400" }}
        >
          <Text>© 2026 Budget App Gemaakt door Gudo</Text>
        </Box>
      </Container>
    </Box>
  );
}
