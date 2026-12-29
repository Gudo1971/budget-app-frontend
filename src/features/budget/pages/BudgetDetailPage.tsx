// src/features/budget/pages/BudgetDetailPage.tsx
import { Box, VStack, Button } from "@chakra-ui/react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { BudgetHeader } from "../components/BudgetHeader";
import { BudgetForm } from "../components/BudgetForm";
import { BudgetRequiredAlert } from "../components/BudgetRequiredAlert";
import { SubBudgetOverview } from "../components/allocation/SubBudgetOverview";

import { useBudgetDetailData } from "../hooks/useBudgetDetailData";
import { useBudgetNavigationGuard } from "../hooks/useBudgetNavigationGuard";
import { suggestIncome } from "../suggestIncome";

import { useAllTransactions } from "@/hooks/useAllTransactions";
import { getNeonColor } from "@/hooks/getNeonColor";
import { t } from "@/i18n/i18n";

export function BudgetDetailPage() {
  const { year, month } = useParams();
  const navigate = useNavigate();

  const {
    budget,
    loading,
    categories,
    categoriesLoading,
    categoriesError,
    transactions,
    transactionsLoading,
    transactionsError,
    isSaved,
    refreshBudget,
    setIsSaved,
    totalIncome,
    totalExpenses,
    remaining,
  } = useBudgetDetailData(year, month);

  const monthKey = `${year}-${month?.padStart(2, "0")}`;
  const { data: allTransactions } = useAllTransactions();
  const historyIncome =
    !transactionsLoading && totalIncome === 0
      ? suggestIncome(allTransactions ?? [], monthKey)
      : null;

  const neon = getNeonColor(monthKey);

  const { showModal, setShowModal, focusBudget, requireSave } =
    useBudgetNavigationGuard(isSaved);

  return (
    <Box p={4}>
      <BudgetRequiredAlert
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onFocusBudget={focusBudget}
      />

      <VStack align="stretch" spacing={4}>
        <BudgetHeader
          year={year}
          month={month}
          neon={neon}
          onNavigate={(y, m) => navigate(`/app/budget/${y}/${m}`)}
        />

        <BudgetForm
          month={`${year}-${month?.padStart(2, "0")}`}
          suggested={historyIncome ?? totalIncome}
          suggestionNote={
            historyIncome ? t("budget.suggestionNote") : undefined
          }
          message=""
          isSaved={isSaved}
          onRequireSave={requireSave}
          onUpdated={refreshBudget}
          setIsSaved={setIsSaved}
          remaining={remaining}
          totalExpenses={totalExpenses}
        />

        <SubBudgetOverview
          month={`${year}-${month?.padStart(2, "0")}`}
          budget={budget}
          categories={categories}
          transactions={transactions}
          loading={loading || categoriesLoading || transactionsLoading}
          error={Boolean(categoriesError || transactionsError)}
        />

        <Button
          as={Link}
          to={`/app/budget/insights/${year}/${month}`}
          alignSelf="flex-start"
          variant="outline"
          colorScheme="cyan"
        >
          {t("budget.spendingAnalysis")}
        </Button>
      </VStack>
    </Box>
  );
}
