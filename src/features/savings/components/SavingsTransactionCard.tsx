import { Box, Text } from "@chakra-ui/react";
import type { SavingsTransaction } from "../types/SavingsTransaction";
import { useI18n } from "@/i18n/useI18n";

type SavingsTransactionCardProps = {
  transaction: SavingsTransaction;
};

export function SavingsTransactionCard({
  transaction,
}: SavingsTransactionCardProps) {
  const { t } = useI18n();
  const isTransfer = "type" in transaction;
  const transactionLabel = isTransfer
    ? t("savings.internalTransfer")
    : transaction.movement_type === "DEPOSIT"
      ? t("savings.deposit")
      : transaction.movement_type === "WITHDRAWAL"
        ? t("savings.withdrawal")
        : t("savings.openingBalance");
  const transactionColor = isTransfer
    ? "purple.500"
    : transaction.movement_type === "DEPOSIT"
      ? "green.500"
      : transaction.movement_type === "WITHDRAWAL"
        ? "red.500"
        : "blue.500";

  return (
    <Box p={4} mb={3} borderWidth="1px" borderRadius="md">
      {isTransfer && (
        <Text fontWeight="bold">
          {transaction.from_goal_name} → {transaction.to_goal_name}
        </Text>
      )}
      <Text fontSize="sm" fontWeight="semibold" color={transactionColor}>
        {transactionLabel}
      </Text>

      {!isTransfer && (
        <Text fontWeight="bold">{transaction.savings_goal_name}</Text>
      )}
      <Text>
        {new Intl.NumberFormat("nl-NL", {
          style: "currency",
          currency: "EUR",
        }).format(Number(transaction.amount))}
      </Text>
      {!isTransfer && (
        <Text fontSize="sm" color="gray.500">
          {new Intl.NumberFormat("nl-NL", {
            style: "currency",
            currency: "EUR",
          }).format(Number(transaction.balance_after))}
        </Text>
      )}
      {"type" in transaction && (
        <Box mt={2}>
          <Text fontSize="sm" fontWeight="semibold">
            {t("savings.balanceAfter")}
          </Text>

          <Text>
            {transaction.from_goal_name}:{" "}
            {new Intl.NumberFormat("nl-NL", {
              style: "currency",
              currency: "EUR",
            }).format(Number(transaction.from_balance_after))}
          </Text>

          <Text>
            {transaction.to_goal_name}:{" "}
            {new Intl.NumberFormat("nl-NL", {
              style: "currency",
              currency: "EUR",
            }).format(Number(transaction.to_balance_after))}
          </Text>
        </Box>
      )}
      {new Date(transaction.created_at).toLocaleString("nl-NL", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })}
      {transaction.comment && (
        <Text fontSize="sm" fontStyle="italic" mt={2}>
          {transaction.comment}
        </Text>
      )}
    </Box>
  );
}
