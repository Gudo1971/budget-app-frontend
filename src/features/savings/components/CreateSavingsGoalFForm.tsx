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
} from "@chakra-ui/react";
import { useI18n } from "@/i18n/useI18n";
import { apiPost, apiPatch } from "@/lib/api/api";
import { hasValidDecimals } from "@/utils/moneyValidation";
import { SavingsGoal } from "../types/SavingsGoal";

type CreateSavingsGoalFormProps = {
  goal?: SavingsGoal;
  onSaved: () => void;
  onCancel: () => void;
};

export function CreateSavingsGoalForm({
  goal,
  onSaved,
  onCancel,
}: CreateSavingsGoalFormProps) {
  const { t } = useI18n();
  const [name, setName] = useState(goal?.name ?? "");
  const [targetAmount, setTargetAmount] = useState(
    goal ? String(goal.target_amount) : "",
  );
  const [initialAmount, setInitialAmount] = useState("");
  const [deadline, setDeadline] = useState(
    goal?.deadline ? String(goal.deadline).slice(0, 10) : "",
  );

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (name.trim() === "") {
      setFormError("INVALID_NAME");
      return;
    }
    const target = Number(targetAmount);
    if (!Number.isFinite(target) || target <= 0 || !hasValidDecimals(target)) {
      setFormError("INVALID_TARGET_AMOUNT");
      return;
    }
    const initial = initialAmount.trim() === "" ? 0 : Number(initialAmount);
    if (
      !Number.isFinite(initial) ||
      initial < 0 ||
      !hasValidDecimals(initial)
    ) {
      setFormError("INVALID_INITIAL_AMOUNT");
      return;
    }
    const deadlineValue = deadline.trim() === "" ? null : deadline;
    const newGoal = {
      userId: "demo-user",
      name: name.trim(),
      target_amount: target,
      initial_amount: initial,
      deadline: deadlineValue,
    };
    setSubmitting(true);
    try {
      if (goal) {
        await apiPatch(`/savings-goals/${goal.id}`, {
          userId: "demo-user",
          name: name.trim(),
          target_amount: target,
          deadline: deadlineValue,
        });
        onSaved();
      } else {
        await apiPost("/savings-goals", newGoal);
        setName("");
        setTargetAmount("");
        setInitialAmount("");
        setDeadline("");
        onSaved();
      }
    } catch (error) {
      console.error("Failed to create savings goal:", error);
      setFormError(goal ? "UPDATE_FAILED" : "CREATE_FAILED");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Box as="form" onSubmit={handleSubmit}>
      <VStack spacing={4} w="full">
        {/* Naam spaardoel */}
        <FormControl isRequired>
          <FormLabel>{t("savings.goalName")}</FormLabel>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </FormControl>

        {/* Doelbedrag */}
        <FormControl isRequired>
          <FormLabel>{t("savings.targetAmount")}</FormLabel>
          <Input
            type="number"
            min={0.01}
            step={0.01}
            value={targetAmount}
            onChange={(event) => setTargetAmount(event.target.value)}
          />
        </FormControl>
        {!goal && (
          <FormControl>
            <FormLabel>{t("savings.initialAmount")}</FormLabel>
            <Input
              type="number"
              min={0}
              step={0.01}
              value={initialAmount}
              onChange={(event) => setInitialAmount(event.target.value)}
            />
          </FormControl>
        )}

        <FormControl>
          <FormLabel>{t("savings.deadline")}</FormLabel>
          <Input
            type="date"
            value={deadline}
            onChange={(event) => setDeadline(event.target.value)}
          />
        </FormControl>
        {formError && (
          <Text color="red.500">{t(`savings.errors.${formError}`)}</Text>
        )}
        <HStack spacing={3} w="full">
          <Button
            type="button"
            variant="outline"
            colorScheme="red"
            size="sm"
            alignSelf="flex-end"
            onClick={onCancel}
            isDisabled={submitting}
          >
            {t("common.cancel")}
          </Button>

          <Button
            type="submit"
            colorScheme="teal"
            size="sm"
            alignSelf="flex-end"
            isLoading={submitting}
            isDisabled={submitting}
          >
            {goal ? t("savings.saveChanges") : t("savings.createGoal")}
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
}
