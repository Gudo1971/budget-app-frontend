import { useState } from "react";
import { Box, Button, HStack, Input, Text } from "@chakra-ui/react";

import { useI18n } from "@/i18n/useI18n";
import { apiPatch } from "@/lib/api/api";

import type { SavingsTransaction } from "../types/SavingsTransaction";

type SavingsTransactionCardProps = {
  transaction: SavingsTransaction;
  onCommentSaved: () => void;
  onEditComment: () => void;
  onEditCommentClose: () => void;
};

export function SavingsTransactionCard({
  transaction,
  onCommentSaved,
  onEditComment,
  onEditCommentClose,
}: SavingsTransactionCardProps) {
  const { t, lang } = useI18n();
  const locale = lang === "nl" ? "nl-NL" : "en-GB";

  const [isEditingComment, setIsEditingComment] = useState(false);
  const [editedComment, setEditedComment] = useState(transaction.comment ?? "");
  const [savingComment, setSavingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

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

  const formatCurrency = (value: number | string) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EUR",
    }).format(Number(value));

  function handleStartEdit() {
    setEditedComment(transaction.comment ?? "");
    setCommentError(null);
    onEditComment();
    setIsEditingComment(true);
  }

  function handleCancelEdit() {
    setEditedComment(transaction.comment ?? "");
    setCommentError(null);
    setIsEditingComment(false);
    onEditCommentClose();
  }

  async function handleSaveComment() {
    setSavingComment(true);
    setCommentError(null);

    try {
      await apiPatch(`/savings/transactions/${transaction.id}/comment`, {
        userId: "demo-user",
        comment: editedComment.trim() || null,
      });

      setIsEditingComment(false);
      onEditCommentClose();
      onCommentSaved();
    } catch (error) {
      setCommentError(error instanceof Error ? error.message : "UNKNOWN_ERROR");
    } finally {
      setSavingComment(false);
    }
  }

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

      <Text>{formatCurrency(transaction.amount)}</Text>

      {!("type" in transaction) && (
        <Text fontSize="sm" color="gray.500">
          {t("savings.balanceAfter")}:{" "}
          {formatCurrency(transaction.balance_after)}
        </Text>
      )}

      {"type" in transaction && (
        <Box mt={2}>
          <Text fontSize="sm" fontWeight="semibold">
            {t("savings.balanceAfter")}
          </Text>

          <Text>
            {transaction.from_goal_name}:{" "}
            {formatCurrency(transaction.from_balance_after)}
          </Text>

          <Text>
            {transaction.to_goal_name}:{" "}
            {formatCurrency(transaction.to_balance_after)}
          </Text>
        </Box>
      )}

      <Text fontSize="xs" color="gray.500" mt={2}>
        {new Date(transaction.created_at).toLocaleString("nl-NL", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </Text>

      {!isEditingComment && transaction.comment && (
        <Text fontSize="sm" fontStyle="italic" mt={2}>
          {transaction.comment}
        </Text>
      )}

      {!isEditingComment && (
        <Button size="sm" variant="outline" mt={2} onClick={handleStartEdit}>
          {t("savings.editComment")}
        </Button>
      )}

      {isEditingComment && (
        <Box mt={3}>
          <Input
            value={editedComment}
            onChange={(event) => setEditedComment(event.target.value)}
            disabled={savingComment}
          />

          {commentError && (
            <Text color="red.500" fontSize="sm" mt={2}>
              {t("savings.errors.UNKNOWN_ERROR")}
            </Text>
          )}

          <HStack spacing={3} mt={3}>
            <Button
              type="button"
              size="sm"
              variant="outline"
              colorScheme="red"
              onClick={handleCancelEdit}
              disabled={savingComment}
            >
              {t("common.cancel")}
            </Button>

            <Button
              type="button"
              size="sm"
              colorScheme="teal"
              isLoading={savingComment}
              onClick={handleSaveComment}
            >
              {t("savings.saveComment")}
            </Button>
          </HStack>
        </Box>
      )}
    </Box>
  );
}
