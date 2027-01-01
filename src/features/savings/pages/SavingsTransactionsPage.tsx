import { useI18n } from "@/i18n/useI18n";

import { useSavingsTransactions } from "../hooks/useSavingsTransactions";
import { Box, Button, Heading, Spinner, Text } from "@chakra-ui/react";

import { SavingsTransactionCard } from "../components/SavingsTransactionCard";

import { SavingsTransferForm } from "../components/SavingsTransferForm";
import { useSavingsGoals } from "../hooks/useSavingsGoal";
import { useState } from "react";

export function SavingsTransactionsPage() {
  const { t } = useI18n();
  const { transactions, loading, error, refreshTransactions } =
    useSavingsTransactions();
  const { goals, refreshGoals } = useSavingsGoals();

  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isEditingComment, setIsEditingComment] = useState(false);

  return (
    <Box>
      <Heading size="md">{t("savings.transactionsTab")}</Heading>
      {!loading && !error && (
        <Box mt={4}>
          {!isTransferOpen && !isEditingComment && (
            <Button
              colorScheme="teal"
              onClick={() => setIsTransferOpen(true)}
              my={4}
            >
              {t("savings.transferSubmit")}
            </Button>
          )}
          {isTransferOpen && (
            <SavingsTransferForm
              goals={goals}
              onSaved={() => {
                setIsTransferOpen(false);
                void refreshGoals();
                void refreshTransactions();
              }}
              onCancel={() => setIsTransferOpen(false)}
            />
          )}

          {transactions.map((transaction) => (
            <SavingsTransactionCard
              key={transaction.id}
              transaction={transaction}
              onCommentSaved={() => void refreshTransactions()}
              onEditComment={() => {
                setIsEditingComment(true);
                setIsTransferOpen(false);
              }}
              onEditCommentClose={() => setIsEditingComment(false)}
            />
          ))}
          {!loading && !error && transactions.length === 0 && (
            <Text>{t("savings.noTransactions")}</Text>
          )}
        </Box>
      )}
    </Box>
  );
}
