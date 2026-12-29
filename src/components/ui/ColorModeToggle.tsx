import { HStack, IconButton, Tooltip, useColorMode } from "@chakra-ui/react";
import { SunIcon, MoonIcon } from "@chakra-ui/icons";
import { FaCog } from "react-icons/fa";
import { t } from "@/i18n/i18n";

export function ColorModeToggle() {
  const { colorMode, setColorMode } = useColorMode();

  const currentMode = localStorage.getItem("chakra-ui-color-mode") || "system";

  const handleModeChange = (mode: "light" | "dark" | "system") => {
    if (mode === "system") {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      setColorMode(prefersDark ? "dark" : "light");
    } else {
      setColorMode(mode);
    }
    localStorage.setItem("chakra-ui-color-mode", mode);
  };

  return (
    <HStack spacing={1}>
      <Tooltip label={t("theme.light")} hasArrow>
        <IconButton
          aria-label={t("theme.light")}
          icon={<SunIcon />}
          size="sm"
          variant={currentMode === "light" ? "solid" : "ghost"}
          onClick={() => handleModeChange("light")}
        />
      </Tooltip>

      <Tooltip label={t("theme.dark")} hasArrow>
        <IconButton
          aria-label={t("theme.dark")}
          icon={<MoonIcon />}
          size="sm"
          variant={currentMode === "dark" ? "solid" : "ghost"}
          onClick={() => handleModeChange("dark")}
        />
      </Tooltip>

      <Tooltip label={t("theme.system")} hasArrow>
        <IconButton
          aria-label={t("theme.system")}
          icon={<FaCog />}
          size="sm"
          variant={currentMode === "system" ? "solid" : "ghost"}
          onClick={() => handleModeChange("system")}
        />
      </Tooltip>
    </HStack>
  );
}
