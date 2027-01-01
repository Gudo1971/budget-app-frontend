import {
  Box,
  HStack,
  IconButton,
  useDisclosure,
  VStack,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerCloseButton,
  useColorMode,
  useTheme,
  Show,
  Hide,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Button,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
} from "@chakra-ui/react";
import { HamburgerIcon, ChevronDownIcon } from "@chakra-ui/icons";
import { Link, useLocation } from "react-router-dom";
import { useMemo } from "react";
import { LanguageToggle } from "../../components/i18n/LanguageToggle";
import { ColorModeToggle } from "../../components/ui/ColorModeToggle";
import { t } from "@/i18n/i18n";

export function Header() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { colorMode } = useColorMode();
  const theme = useTheme();
  const location = useLocation();

  const isDashboard = location.pathname === "/app";
  const isTransactions = location.pathname === "/app/transactions";
  const isBudgets = location.pathname.startsWith("/app/budget");
  const isSavings = location.pathname.startsWith("/app/savings");

  // Huidige maand voor budget link
  const currentBudgetPath = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    console.log("Header: Huidige datum:", now);
    console.log("Header: Year:", year, "Month:", month);
    console.log("Header: Budget path:", `/budget/${year}/${month}`);
    return `/app/budget/${year}/${month}`;
  }, []);

  // Desktop: alles onder /receipts is actief
  const isReceipts = location.pathname.startsWith("/app/receipts");

  // Mobile: onderscheid tussen overzicht en archief
  const isReceiptsOverview = location.pathname === "/app/receipts";
  const isReceiptsArchive = location.pathname === "/app/receipts/archive";

  const text =
    colorMode === "light" ? theme.colors.light.text : theme.colors.dark.text;

  const border =
    colorMode === "light"
      ? theme.colors.light.border
      : theme.colors.dark.border;

  const surface =
    colorMode === "light"
      ? theme.colors.light.surface
      : theme.colors.dark.surface;

  return (
    <Box
      w="full"
      px={4}
      py={3}
      borderBottom="1px solid"
      borderColor={border}
      bg={surface}
    >
      <HStack justify="space-between" align="center">
        {/* Logo */}
        <Box fontWeight="bold" fontSize="lg" color={text}>
          BudgetApp
        </Box>

        {/* Desktop Navigation */}
        <Show above="md">
          <HStack spacing={6} align="center">
            {/* Dashboard */}
            <Link
              to="/app"
              style={{
                pointerEvents: isDashboard ? "none" : "auto",
                opacity: isDashboard ? 0.5 : 1,
                fontWeight: isDashboard ? "bold" : "normal",
                cursor: isDashboard ? "default" : "pointer",
              }}
            >
              Dashboard
            </Link>

            {/* Transactions */}
            <Link
              to="/app/transactions"
              style={{
                pointerEvents: isTransactions ? "none" : "auto",
                opacity: isTransactions ? 0.5 : 1,
                fontWeight: isTransactions ? "bold" : "normal",
                cursor: isTransactions ? "default" : "pointer",
              }}
            >
              {t("nav.transactions")}
            </Link>
            {/* Savings */}
            <Link
              to="/app/savings"
              style={{
                pointerEvents: isSavings ? "none" : "auto",
                opacity: isSavings ? 0.5 : 1,
                fontWeight: isSavings ? "bold" : "normal",
                cursor: isSavings ? "default" : "pointer",
              }}
            >
              {t("nav.savings")}
            </Link>

            {/* Budgets */}
            <Link
              to={currentBudgetPath}
              style={{
                pointerEvents: isBudgets ? "none" : "auto",
                opacity: isBudgets ? 0.5 : 1,
                fontWeight: isBudgets ? "bold" : "normal",
                cursor: isBudgets ? "default" : "pointer",
              }}
            >
              {t("nav.budgets")}
            </Link>

            {/* Receipts Dropdown */}
            <Menu>
              <MenuButton
                as={Button}
                variant="ghost"
                rightIcon={<ChevronDownIcon />}
                color={text}
                _hover={{ bg: "transparent", opacity: 0.8 }}
                fontWeight={isReceipts ? "bold" : "normal"}
              >
                {t("nav.receipts")}
              </MenuButton>

              <MenuList bg={surface} borderColor={border}>
                <MenuItem as={Link} to="/app/receipts">
                  {t("nav.overview")}
                </MenuItem>

                <MenuItem as={Link} to="/app/receipts/archive">
                  {t("nav.archive")}
                </MenuItem>
              </MenuList>
            </Menu>

            <ColorModeToggle />
            <LanguageToggle />
          </HStack>
        </Show>

        {/* Mobile Hamburger */}
        <Hide above="md">
          <IconButton
            aria-label="Open menu"
            icon={<HamburgerIcon />}
            variant="ghost"
            onClick={onOpen}
          />
        </Hide>
      </HStack>

      {/* Mobile Drawer */}
      <Drawer placement="right" onClose={onClose} isOpen={isOpen}>
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>Menu</DrawerHeader>

          <DrawerBody>
            <VStack align="start" spacing={4} mt={4}>
              {/* Dashboard */}
              <Link
                to="/app"
                onClick={isDashboard ? undefined : onClose}
                style={{
                  pointerEvents: isDashboard ? "none" : "auto",
                  opacity: isDashboard ? 0.5 : 1,
                  fontWeight: isDashboard ? "bold" : "normal",
                  cursor: isDashboard ? "default" : "pointer",
                }}
              >
                Dashboard
              </Link>

              {/* Transactions */}
              <Link
                to="/app/transactions"
                onClick={isTransactions ? undefined : onClose}
                style={{
                  pointerEvents: isTransactions ? "none" : "auto",
                  opacity: isTransactions ? 0.5 : 1,
                  fontWeight: isTransactions ? "bold" : "normal",
                  cursor: isTransactions ? "default" : "pointer",
                }}
              >
                {t("nav.transactions")}
              </Link>
              {/* Savings */}
              <Link
                to="/app/savings"
                onClick={isSavings ? undefined : onClose}
                style={{
                  pointerEvents: isSavings ? "none" : "auto",
                  opacity: isSavings ? 0.5 : 1,
                  fontWeight: isSavings ? "bold" : "normal",
                  cursor: isSavings ? "default" : "pointer",
                }}
              >
                {t("nav.savings")}
              </Link>

              {/* Budgets */}
              <Link
                to={currentBudgetPath}
                onClick={isBudgets ? undefined : onClose}
                style={{
                  pointerEvents: isBudgets ? "none" : "auto",
                  opacity: isBudgets ? 0.5 : 1,
                  fontWeight: isBudgets ? "bold" : "normal",
                  cursor: isBudgets ? "default" : "pointer",
                }}
              >
                {t("nav.budgets")}
              </Link>

              {/* Bonnen dropdown (mobile) */}
              <Accordion allowToggle w="full">
                <AccordionItem border="none">
                  <AccordionButton px={0}>
                    <Box
                      flex="1"
                      textAlign="left"
                      fontWeight={
                        isReceiptsOverview || isReceiptsArchive
                          ? "bold"
                          : "normal"
                      }
                    >
                      {t("nav.receipts")}
                    </Box>
                    <AccordionIcon />
                  </AccordionButton>

                  <AccordionPanel pb={2} pl={4}>
                    <VStack align="start" spacing={2}>
                      <Link
                        to="/app/receipts"
                        onClick={() => {
                          if (!isReceiptsOverview) onClose();
                        }}
                        style={{
                          pointerEvents: isReceiptsOverview ? "none" : "auto",
                          opacity: isReceiptsOverview ? 0.5 : 1,
                          fontWeight: isReceiptsOverview ? "bold" : "normal",
                          cursor: isReceiptsOverview ? "default" : "pointer",
                        }}
                      >
                        {t("nav.overview")}
                      </Link>

                      <Link
                        to="/app/receipts/archive"
                        onClick={() => {
                          if (!isReceiptsArchive) onClose();
                        }}
                        style={{
                          pointerEvents: isReceiptsArchive ? "none" : "auto",
                          opacity: isReceiptsArchive ? 0.5 : 1,
                          fontWeight: isReceiptsArchive ? "bold" : "normal",
                          cursor: isReceiptsArchive ? "default" : "pointer",
                        }}
                      >
                        {t("nav.archive")}
                      </Link>
                    </VStack>
                  </AccordionPanel>
                </AccordionItem>
              </Accordion>

              <ColorModeToggle />
              <LanguageToggle />
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  );
}
