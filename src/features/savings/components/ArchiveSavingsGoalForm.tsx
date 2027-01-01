import type { SavingsGoal } from "../types/SavingsGoal";
import { useI18n } from "@/i18n/useI18n";
import { useState, useRef } from "react";

import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Button,
  IconButton,
  Select,
  Input,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogBody,
  Grid,
} from "@chakra-ui/react";
import { apiPost } from "@/lib/api/api";
import { CloseIcon } from "@chakra-ui/icons";

type ArchiveSavingsGoalFormProps = {
  goal: SavingsGoal;
  goals: SavingsGoal[];
  onArchived: () => void;
  onCancel: () => void;
};
type SavingsDistribution = {
  goal_id: number;
  amount: number;
};

export function ArchiveSavingsGoalForm({
  goal,
  goals,
  onArchived,
  onCancel,
}: ArchiveSavingsGoalFormProps) {
  const { lang, t } = useI18n();
  const currentAmount = Number(goal.current_amount);
  const currencyFormatter = new Intl.NumberFormat(
    lang === "nl" ? "nl-NL" : "en-IE",
    {
      style: "currency",
      currency: "EUR",
    },
  );
  const [distributions, setDistributions] = useState<SavingsDistribution[]>([]);
  const [isArchiving, setIsArchiving] = useState(false);
  const [archieveError, setArchiveError] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const totalDistributed = distributions.reduce(
    (total, distribution) => total + distribution.amount,
    0,
  );

  const remainingAmount =
    Math.round(currentAmount * 100 - totalDistributed * 100) / 100;

  const hasInvalidAmounts = distributions.some(
    (distribution) =>
      !Number.isFinite(distribution.amount) ||
      distribution.amount <= 0 ||
      !Number.isInteger(Number((distribution.amount * 100).toFixed(6))),
  );

  const canArchive =
    Number.isFinite(currentAmount) &&
    currentAmount >= 0 &&
    !hasInvalidAmounts &&
    remainingAmount === 0 &&
    (currentAmount === 0 || distributions.length > 0);

  const availableGoals = goals.filter(
    (destination) =>
      destination.id !== goal.id && destination.status !== "archived",
  );
  function addDistribution() {
    const unusedGoal = availableGoals.find(
      (destination) =>
        !distributions.some(
          (distribution) => distribution.goal_id === destination.id,
        ),
    );

    if (!unusedGoal) return;

    setDistributions((previous) => [
      ...previous,
      {
        goal_id: unusedGoal.id,
        amount: 0,
      },
    ]);
  }
  function updateDistributionGoal(index: number, goalId: number) {
    setDistributions((previous) =>
      previous.map((distribution, currentIndex) =>
        currentIndex === index
          ? { ...distribution, goal_id: goalId }
          : distribution,
      ),
    );
  }
  function updateDistributionAmount(index: number, amount: number) {
    setDistributions((previous) =>
      previous.map((distribution, currentIndex) =>
        currentIndex === index ? { ...distribution, amount } : distribution,
      ),
    );
  }
  function removeDistribution(index: number) {
    setDistributions((previous) =>
      previous.filter((_, currentIndex) => currentIndex !== index),
    );
  }
  async function handleArchive() {
    if (!canArchive || isArchiving) return;

    setIsArchiving(false);
    setIsArchiving(true);

    try {
      await apiPost(`/savings-goals/${goal.id}/archive`, {
        userId: "demo-user",
        distributions,
      });

      onArchived();
    } catch (error) {
      console.error("Error archiving savings goal:", error);
      setArchiveError(true);
    } finally {
      setIsArchiving(false);
      setIsConfirmOpen(false);
    }
  }

  return (
    <>
      <Box p={4} borderWidth="1px" borderRadius="lg" position="relative">
        <IconButton
          aria-label={t("common.cancel")}
          icon={<CloseIcon />}
          size="sm"
          variant="ghost"
          position="absolute"
          top={2}
          right={2}
          onClick={onCancel}
        />
        <VStack align="stretch" spacing={4}>
          {archieveError && (
            <Text color="red.500" role="alert">
              {t("savings.archiveError")}
            </Text>
          )}
          <Heading size="md">
            {t("savings.archiveGoal")}: {goal.name}
          </Heading>

          <Text>
            {t("savings.availableBalance")}:{" "}
            <strong>{currencyFormatter.format(currentAmount)}</strong>
          </Text>

          <Text>
            {t("savings.remainingToDistribute")}:{" "}
            <strong>{currencyFormatter.format(remainingAmount)}</strong>
          </Text>
          {currentAmount > 0 && (
            <Button
              size="sm"
              variant="outline"
              colorScheme="teal"
              onClick={addDistribution}
              isDisabled={distributions.length >= availableGoals.length}
            >
              {t("savings.addDestination")}
            </Button>
          )}
          {distributions.map((distribution, index) => (
            <Grid
              key={index}
              templateColumns={{
                base: "minmax(0, 1fr) 110px",
                md: "minmax(0, 2fr) minmax(0, 1fr) auto",
              }}
              gap={3}
              w="full"
              alignItems="center"
            >
              <Select
                w="full"
                minW={0}
                value={distribution.goal_id}
                onChange={(event) =>
                  updateDistributionGoal(index, Number(event.target.value))
                }
              >
                {availableGoals.map((destination) => (
                  <option
                    key={destination.id}
                    value={destination.id}
                    disabled={distributions.some(
                      (item, itemIndex) =>
                        itemIndex !== index && item.goal_id === destination.id,
                    )}
                  >
                    {destination.name}
                  </option>
                ))}
              </Select>

              <Input
                w="full"
                minW={0}
                type="number"
                min={0}
                step="0.01"
                value={distribution.amount}
                onChange={(event) =>
                  updateDistributionAmount(index, Number(event.target.value))
                }
              />

              <Button
                gridColumn={{ base: "1 / -1", md: "auto" }}
                justifySelf={{ base: "end", md: "auto" }}
                size="sm"
                fontSize="sm"
                colorScheme="red"
                variant="outline"
                onClick={() => removeDistribution(index)}
              >
                {t("common.cancel")}
              </Button>
            </Grid>
          ))}
        </VStack>
      </Box>
      <AlertDialog
        isOpen={isConfirmOpen}
        leastDestructiveRef={cancelRef}
        onClose={() => setIsConfirmOpen(false)}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader>
              {t("savings.confirmArchiveTitle")}
            </AlertDialogHeader>

            <AlertDialogBody>
              {t("savings.confirmArchiveMessage")}
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={() => setIsConfirmOpen(false)}>
                {t("common.cancel")}
              </Button>

              <Button
                colorScheme="orange"
                ml={3}
                isLoading={isArchiving}
                onClick={() => void handleArchive()}
              >
                {t("savings.archiveGoal")}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </>
  );
}
