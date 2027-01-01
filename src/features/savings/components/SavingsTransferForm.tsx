import { useState } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Text,
  HStack,
  Select,
} from "@chakra-ui/react";
import { useI18n } from "@/i18n/useI18n";
import { apiPost } from "@/lib/api/api";
import { hasValidDecimals } from "@/utils/moneyValidation";
import { SavingsGoal } from "../types/SavingsGoal";

type SavingsTransferFormProps = {
  goals: SavingsGoal[];
  initialFromGoalId?: number;
  onSaved: () => void;
  onCancel: () => void;
};

export function SavingsTransferForm({
  goals,
  initialFromGoalId,
  onSaved,
  onCancel,
}: SavingsTransferFormProps) {
  const { t } = useI18n();

  const [fromGoalId, setFromGoalId] = useState(
    initialFromGoalId !== undefined ? String(initialFromGoalId) : "",
  );
  const [toGoalId, setToGoalId] = useState("");
  const [amount, setAmount] = useState("");
  const [comment, setComment] = useState("");

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const sourceId = Number(fromGoalId);
    if (!Number.isSafeInteger(sourceId) || sourceId <= 0) {
      setFormError("INVALID_FROM_GOAL_ID");
      return;
    }

    const destinationId = Number(toGoalId);
    if (!Number.isSafeInteger(destinationId) || destinationId <= 0) {
      setFormError("INVALID_TO_GOAL_ID");
      return;
    }

    if (sourceId === destinationId) {
      setFormError("SAME_SAVINGS_GOAL");
      return;
    }

    const transferAmount = Number(amount);

    if (
      amount.trim() === "" ||
      !Number.isFinite(transferAmount) ||
      transferAmount <= 0 ||
      !hasValidDecimals(transferAmount)
    ) {
      setFormError("INVALID_TRANSFER_AMOUNT");
      return;
    }
    const sourceGoal = goals.find((goal) => goal.id === sourceId);

    if (!sourceGoal) {
      setFormError("SAVINGS_GOAL_NOT_FOUND");
      return;
    }
    if (transferAmount > Number(sourceGoal.current_amount)) {
      setFormError("INSUFFICIENT_SAVINGS_BALANCE");
      return;
    }

    const destinationGoal = goals.find((goal) => goal.id === destinationId);

    if (!destinationGoal) {
      setFormError("SAVINGS_GOAL_NOT_FOUND");
      return;
    }

    const transferData = {
      userId: "demo-user",
      fromGoalId: sourceId,
      toGoalId: destinationId,
      amount: transferAmount,
      comment: comment.trim() || null,
    };
    setSubmitting(true);
    try {
      await apiPost("/savings/transfers", transferData);
      onSaved();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "UNKNOWN_ERROR");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Box>
      <form onSubmit={handleSubmit}>
        <VStack spacing={4} align="stretch">
          {formError && (
            <Text color="red.500">{t(`savings.errors.${formError}`)}</Text>
          )}

          <FormControl isRequired>
            <FormLabel>{t("savings.transferFrom")}</FormLabel>

            <Select
              value={fromGoalId}
              onChange={(event) => setFromGoalId(event.target.value)}
            >
              <option value="">--</option>
              {goals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.name}
                </option>
              ))}
            </Select>
          </FormControl>

          <FormControl isRequired>
            <FormLabel>{t("savings.transferTo")}</FormLabel>

            <Select
              value={toGoalId}
              onChange={(event) => setToGoalId(event.target.value)}
            >
              <option value="">--</option>

              {goals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.name}
                </option>
              ))}
            </Select>
          </FormControl>

          <FormControl isRequired>
            <FormLabel>{t("savings.transferAmount")}</FormLabel>
            <Input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </FormControl>
          <FormControl>
            <FormLabel>{t("savings.transferComment")}</FormLabel>

            <Input
              type="text"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
            />
          </FormControl>

          <HStack spacing={3}>
            <Button
              variant="outline"
              colorScheme="red"
              onClick={onCancel}
              disabled={submitting}
            >
              {t("common.cancel")}
            </Button>

            <Button type="submit" colorScheme="teal" isLoading={submitting}>
              {t("savings.transferSubmit")}
            </Button>
          </HStack>
        </VStack>
      </form>
    </Box>
  );
}
