import type { WeekInfo } from "@/shared/types/period";
import { monthName } from "@/i18n/i18n";

export type MonthListProps = {
  year: number;
  selectedMonth: number | null;
  multiSelected?: (string | number)[];
  onSelect: (month: number) => void;
};

export const MONTHS: { month: number; label: string }[] = Array.from(
  { length: 12 },
  (_, i) => ({
    month: i + 1,
    get label() {
      return monthName(i + 1);
    },
  }),
);
export type YearListProps = {
  selectedYear: number;
  multiSelected?: (string | number)[];
  onSelect: (year: number) => void;
  years?: number[]; // optional override
};

export type WeekListProps = {
  year: number;
  month: number;
  selectedWeek: number | null;
  multiSelected?: (string | number)[];
  onSelect: (week: number) => void;
  onOpenFilter?: (week: WeekInfo) => void;
};
