import { useColorModeValue, useTheme } from "@chakra-ui/react";
import type { Lang } from "@/i18n/i18n";

export type AllocationRow = {
  categoryId: number;
  name: string;
  color: string;
  amount: number;
  spent: number;
};

const locale = (lang: Lang) => (lang === "nl" ? "nl-NL" : "en-IE");

export function formatEuro(value: number, lang: Lang) {
  const rounded = Math.round(value * 100) / 100;
  return new Intl.NumberFormat(locale(lang), {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rounded);
}

export function formatPercentage(ratio: number, lang: Lang) {
  return new Intl.NumberFormat(locale(lang), {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(ratio);
}

export function useAllocationColors() {
  const { colors } = useTheme();
  return useColorModeValue(colors.light, colors.dark) as {
    surface: string;
    text: string;
    textMuted: string;
    border: string;
  };
}
