import { PageLayout } from "@/components/layout/PageLayout";
import { SettingsEngine } from "@/features/settings-enigine/SettingsEngine";
import { budgetSettingsConfig } from "@/features/settings-enigine/config/budgetSettingsConfig";
import { useDateFilter } from "@/context/DateFilterContext";
import { CollapsibleMonthSelector } from "../components/MonthSelector/CollapsibleMonthSelector";
import { Text, VStack } from "@chakra-ui/react";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { t, monthName } from "@/i18n/i18n";

function monthRange(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  const from = new Date(0);
  from.setFullYear(year, monthNumber - 1, 1);
  from.setHours(0, 0, 0, 0);
  const to = new Date(0);
  to.setFullYear(year, monthNumber, 0);
  to.setHours(0, 0, 0, 0);
  return { from, to };
}

export default function BudgetSettingsPage() {
  const { range, setRange } = useDateFilter();
  const { year, month: routeMonth } = useParams();
  const navigate = useNavigate();
  const hasRouteMonth = year !== undefined || routeMonth !== undefined;
  const validRouteMonth =
    year !== undefined &&
    routeMonth !== undefined &&
    /^(?!0000)\d{4}$/.test(year) &&
    /^(?:0?[1-9]|1[0-2])$/.test(routeMonth);
  const selectedRouteMonth = validRouteMonth
    ? `${year}-${routeMonth.padStart(2, "0")}`
    : null;

  const month = selectedRouteMonth ?? (range?.from
    ? `${range.from.getFullYear()}-${String(range.from.getMonth() + 1).padStart(
        2,
        "0",
      )}`
    : "");

  useEffect(() => {
    if (!selectedRouteMonth) return;
    const next = monthRange(selectedRouteMonth);
    if (
      range.from.getTime() !== next.from.getTime() ||
      range.to.getTime() !== next.to.getTime()
    ) {
      setRange(next);
    }
  }, [selectedRouteMonth, range.from, range.to, setRange]);

  if (hasRouteMonth && !selectedRouteMonth) {
    return (
      <PageLayout title={t("budget.settingsTitle")}>
        <Text role="alert">{t("budget.invalidMonth")}</Text>
      </PageLayout>
    );
  }

  return (
    <PageLayout title={t("budget.settingsTitle")}>
      <VStack align="stretch" spacing={4}>
        <Text>
          {t("budget.selectedMonth")}:{" "}
          {month &&
            `${monthName(Number(month.slice(5, 7)))} ${month.slice(0, 4)}`}
        </Text>
        <CollapsibleMonthSelector
          selectedMonth={month}
          onChange={(newMonth) => {
            setRange(monthRange(newMonth));
            if (selectedRouteMonth) {
              navigate(`/app/budget/settings/${newMonth.replace("-", "/")}`, {
                replace: true,
              });
            }
          }}
        />
        <SettingsEngine config={budgetSettingsConfig} month={month} />
      </VStack>
    </PageLayout>
  );
}
