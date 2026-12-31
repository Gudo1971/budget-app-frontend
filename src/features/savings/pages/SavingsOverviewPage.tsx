import {
  Box,
  Heading,
  Text,
  Spinner,
  SimpleGrid,
  useDisclosure,
  Button,
} from "@chakra-ui/react";
import { useSavingsGoals } from "../hooks/useSavingsGoal";
import { useI18n } from "@/i18n/useI18n";
import { SavingsGoalCard } from "../components/SavingsGoalCard";
import { CreateSavingsGoalForm } from "../components/CreateSavingsGoalFForm";
import { useState, useEffect } from "react";
import type { SavingsGoal } from "../types/SavingsGoal";
import { FreeSavingsCard } from "../components/FreeSavingsCard";

export function SavingsOverviewPage() {
  const { goals, loading, error, refreshGoals } = useSavingsGoals();
  const { t } = useI18n();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const freeSavings = goals.find((goal) => goal.goal_type === "free");

  const targetGoals = goals.filter((goal) => goal.goal_type === "target");

  function handleGoalCreated() {
    void refreshGoals();
    onClose();
  }
  function handleGoalUpdated() {
    void refreshGoals();
    setEditingGoal(null);
  }
  useEffect(() => {
    if (editingGoal) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }, [editingGoal]);
  function handleEditGoal(goal: SavingsGoal) {
    onClose();
    setEditingGoal(goal);
  }

  return (
    <Box>
      <Heading size="xl">{t("savings.title")}</Heading>
      {isOpen && !editingGoal && (
        <CreateSavingsGoalForm onSaved={handleGoalCreated} onCancel={onClose} />
      )}
      {editingGoal && (
        <CreateSavingsGoalForm
          key={editingGoal.id}
          goal={editingGoal}
          onSaved={handleGoalUpdated}
          onCancel={() => setEditingGoal(null)}
        />
      )}

      {!isOpen && !editingGoal && (
        <Button colorScheme="teal" onClick={onOpen} my={4}>
          {t("savings.createGoal")}
        </Button>
      )}

      {loading && <Spinner />}

      {error && <Text color="red.500">{t("savings.errorLoading")}</Text>}

      {!loading && !error && targetGoals.length === 0 && (
        <Text>{t("savings.empty")}</Text>
      )}

      {!loading && !error && freeSavings && (
        <Box mt={4}>
          <FreeSavingsCard goal={freeSavings} />
        </Box>
      )}

      {!loading && !error && targetGoals.length > 0 && (
        <SimpleGrid
          columns={{ base: 1, md: 2, xl: 3 }}
          spacing={4}
          marginTop={4}
          w="full"
        >
          {targetGoals.map((goal) => (
            <SavingsGoalCard
              key={goal.id}
              goal={goal}
              onEdit={handleEditGoal}
            />
          ))}
        </SimpleGrid>
      )}
    </Box>
  );
}
