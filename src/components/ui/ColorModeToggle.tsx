import { HStack, IconButton, Tooltip } from "@chakra-ui/react";
import { SunIcon, MoonIcon } from "@chakra-ui/icons";
import { FaCog } from "react-icons/fa";
import { t } from "@/i18n/i18n";
import {
  setThemePreference,
  useThemePreference,
} from "@/hooks/useThemePreference";

export function ColorModeToggle() {
  const currentMode = useThemePreference();

  return (
    <HStack spacing={1}>
      <Tooltip label={t("theme.light")} hasArrow>
        <IconButton
          aria-label={t("theme.light")}
          icon={<SunIcon />}
          size="sm"
          variant={currentMode === "light" ? "solid" : "ghost"}
          onClick={() => setThemePreference("light")}
        />
      </Tooltip>

      <Tooltip label={t("theme.dark")} hasArrow>
        <IconButton
          aria-label={t("theme.dark")}
          icon={<MoonIcon />}
          size="sm"
          variant={currentMode === "dark" ? "solid" : "ghost"}
          onClick={() => setThemePreference("dark")}
        />
      </Tooltip>

      <Tooltip label={t("theme.system")} hasArrow>
        <IconButton
          aria-label={t("theme.system")}
          icon={<FaCog />}
          size="sm"
          variant={currentMode === "system" ? "solid" : "ghost"}
          onClick={() => setThemePreference("system")}
        />
      </Tooltip>
    </HStack>
  );
}
