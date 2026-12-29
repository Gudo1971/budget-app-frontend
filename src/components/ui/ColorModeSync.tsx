import { useEffect } from "react";
import { useColorMode } from "@chakra-ui/react";
import { useThemePreference } from "@/hooks/useThemePreference";

export function ColorModeSync() {
  const preference = useThemePreference();
  const { setColorMode } = useColorMode();

  useEffect(() => {
    if (preference !== "system") {
      setColorMode(preference);
      return;
    }

    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => setColorMode(query.matches ? "dark" : "light");
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [preference, setColorMode]);

  return null;
}
