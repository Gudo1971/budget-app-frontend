// src/features/budget/pages/BudgetDetailPage.tsx
import { Box, VStack, Button } from "@chakra-ui/react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { BudgetHeader } from "../components/BudgetHeader";
import { BudgetForm } from "../components/BudgetForm";
import { BudgetRequiredAlert } from "../components/BudgetRequiredAlert";

import { useBudgetDetailData } from "../hooks/useBudgetDetailData";
import { useBudgetNavigationGuard } from "../hooks/useBudgetNavigationGuard";

import { getNeonColor } from "@/hooks/getNeonColor";

export function BudgetDetailPage() {
  const { year, month } = useParams();
  const navigate = useNavigate();

  const {
    isSaved,
    refreshBudget,
    setIsSaved,
    totalIncome,
    totalExpenses,
    remaining,
  } = useBudgetDetailData(year, month);

  const neon = getNeonColor(`${year}-${month?.padStart(2, "0")}`);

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
          suggested={totalIncome}
          message=""
          isSaved={isSaved}
          onRequireSave={requireSave}
          onUpdated={refreshBudget}
          setIsSaved={setIsSaved}
          remaining={remaining}
          totalExpenses={totalExpenses}
        />

        <Button
          as={Link}
          to={`/app/budget/insights/${year}/${month}`}
          alignSelf="flex-start"
          variant="outline"
          colorScheme="cyan"
        >
          Uitgavenanalyse
        </Button>
      </VStack>
    </Box>
  );
}
