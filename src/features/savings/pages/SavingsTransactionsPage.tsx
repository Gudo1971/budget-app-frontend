import { useI18n } from "@/i18n/useI18n";

import { useSavingsTransactions } from "../hooks/useSavingsTransactions";
import { Box, Heading, Text } from "@chakra-ui/react";

import { SavingsTransactionCard } from "../components/SavingsTransactionCard";

import { useSavingsGoals } from "../hooks/useSavingsGoal";
import { useState } from "react";

export function SavingsTransactionsPage() {
  const { t } = useI18n();
  const { transactions, loading, error, refreshTransactions } =
    useSavingsTransactions();

  const [isEditingComment, setIsEditingComment] = useState(false);

  return (
    <Box>
      <Heading size="md">{t("savings.transactionsTab")}</Heading>

      {transactions.map((transaction) => (
        <SavingsTransactionCard
          key={transaction.id}
          transaction={transaction}
          onCommentSaved={() => void refreshTransactions()}
          onEditComment={() => {
            setIsEditingComment(true);
          }}
          onEditCommentClose={() => setIsEditingComment(false)}
        />
      ))}
      {!loading && !error && transactions.length === 0 && (
        <Text>{t("savings.noTransactions")}</Text>
      )}
    </Box>
  );
}
