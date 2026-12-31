import { useI18n } from "@/i18n/useI18n";

import { useSavingsTransactions } from "../hooks/useSavingsTransactions";
import { Box, Heading, Spinner, Text } from "@chakra-ui/react";

import { SavingsTransactionCard } from "../components/SavingsTransactionCard";

export function SavingsTransactionsPage() {
  const { t } = useI18n();
  const { transactions, loading, error } = useSavingsTransactions();

  return (
    <Box>
      <Heading size="md">{t("savings.transactionsTab")}</Heading>
      {!loading && !error && (
        <Box mt={4}>
          {transactions.map((transaction) => (
            <SavingsTransactionCard
              key={transaction.id}
              transaction={transaction}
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
