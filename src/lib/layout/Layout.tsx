import { Box, Container, useColorModeValue } from "@chakra-ui/react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { useI18n } from "@/i18n/useI18n";

export default function Layout() {
  const { lang } = useI18n();

  return (
    <Box bg={useColorModeValue("gray.50", "gray.900")} minH="100vh">
      {/* key: remount on language switch so every t() call is re-evaluated */}
      <Box key={lang}>
        <Header />

        <Box py={10}>
          <Container maxW="container.md">
            <Outlet />
          </Container>
        </Box>
      </Box>
    </Box>
  );
}
