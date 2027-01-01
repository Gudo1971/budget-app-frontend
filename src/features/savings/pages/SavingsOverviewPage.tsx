import {
  Box,
  Heading,
  Text,
  Spinner,
  SimpleGrid,
  useDisclosure,
  Button,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  Checkbox,
} from "@chakra-ui/react";
import { useSavingsGoals } from "../hooks/useSavingsGoal";
import { useI18n } from "@/i18n/useI18n";
import { SavingsGoalCard } from "../components/SavingsGoalCard";
import { CreateSavingsGoalForm } from "../components/CreateSavingsGoalFForm";
import { useState, useEffect, useRef } from "react";
import type { SavingsGoal } from "../types/SavingsGoal";
import { FreeSavingsCard } from "../components/FreeSavingsCard";
import { SavingsTransactionsPage } from "./SavingsTransactionsPage";
import { ArchiveSavingsGoalForm } from "../components/ArchiveSavingsGoalForm";
import { SavingsTransferForm } from "../components/SavingsTransferForm";

export function SavingsOverviewPage() {
  const { goals, loading, error, refreshGoals } = useSavingsGoals();
  const { t } = useI18n();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [archivingGoal, setArchivingGoal] = useState<SavingsGoal | null>(null);
  const [transferringGoal, setTransferringGoal] = useState<SavingsGoal | null>(
    null,
  );
  const [archiveInfoGoal, setArchiveInfoGoal] = useState<SavingsGoal | null>(
    null,
  );
  const archiveInfoCancelRef = useRef<HTMLButtonElement>(null);

  const [hideArchiveInfo, setHideArchiveInfo] = useState(
    () => localStorage.getItem("savings-hide-archive-info") === "true",
  );
  const [archiveInfoReminderUntil, setArchiveInfoReminderUntil] = useState(() =>
    Number(localStorage.getItem("savings-archive-reminder-until") || 0),
  );

  const freeSavings = goals.find((goal) => goal.goal_type === "free");

  const targetGoals = goals.filter(
    (goal) => goal.goal_type === "target" && goal.status !== "archived",
  );

  const archivedGoals = goals.filter(
    (goal) => goal.goal_type === "target" && goal.status === "archived",
  );
  function handleGoalCreated() {
    void refreshGoals();
    onClose();
  }
  function handleGoalUpdated() {
    void refreshGoals();
    setEditingGoal(null);
  }
  useEffect(() => {
    if (editingGoal || archivingGoal || transferringGoal) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }, [editingGoal, archivingGoal, transferringGoal]);

  function handleEditGoal(goal: SavingsGoal) {
    onClose();
    setEditingGoal(goal);
  }
  function handleArchiveGoal(goal: SavingsGoal) {
    onClose();
    setEditingGoal(null);

    const hasBalance = Number(goal.current_amount) > 0;
    const reminderActive = Date.now() < archiveInfoReminderUntil;

    if (hasBalance && !hideArchiveInfo && !reminderActive) {
      setArchiveInfoGoal(goal);
      setArchivingGoal(null);
      return;
    }

    setArchiveInfoGoal(null);
    setArchivingGoal(goal);
  }
  function handleContinueToDistribution() {
    if (!archiveInfoGoal) return;

    setArchivingGoal(archiveInfoGoal);
    setArchiveInfoGoal(null);
  }
  function handleTransferGoal(goal: SavingsGoal) {
    onClose();
    setEditingGoal(null);
    setArchivingGoal(null);
    setArchiveInfoGoal(null);
    setTransferringGoal(goal);
  }
  function handleRemindLater() {
    const reminderUntil = Date.now() + 7 * 24 * 60 * 60 * 1000;

    localStorage.setItem(
      "savings-archive-reminder-until",
      String(reminderUntil),
    );

    setArchiveInfoReminderUntil(reminderUntil);
    setArchiveInfoGoal(null);
  }
  function handleHideArchiveInfo(checked: boolean) {
    setHideArchiveInfo(checked);

    localStorage.setItem("savings-hide-archive-info", String(checked));
  }

  return (
    <Box>
      <Heading size="xl">{t("savings.title")}</Heading>
      <Tabs variant="enclosed" colorScheme="teal" isLazy lazyBehavior="unmount">
        <TabList>
          <Tab>{t("savings.goalsTab")}</Tab>
          <Tab>{t("savings.transactionsTab")}</Tab>
          <Tab>{t("savings.archiveTab")}</Tab>
        </TabList>

        <TabPanels>
          <TabPanel>
            {isOpen && !editingGoal && (
              <CreateSavingsGoalForm
                onSaved={handleGoalCreated}
                onCancel={onClose}
              />
            )}
            {editingGoal && (
              <CreateSavingsGoalForm
                key={editingGoal.id}
                goal={editingGoal}
                onSaved={handleGoalUpdated}
                onCancel={() => setEditingGoal(null)}
              />
            )}
            {archivingGoal && (
              <ArchiveSavingsGoalForm
                goal={archivingGoal}
                goals={goals}
                onArchived={() => {
                  void refreshGoals();
                  setArchivingGoal(null);
                }}
                onCancel={() => setArchivingGoal(null)}
              />
            )}
            {transferringGoal && (
              <SavingsTransferForm
                goals={goals}
                initialFromGoalId={transferringGoal.id}
                onSaved={() => {
                  void refreshGoals();
                  setTransferringGoal(null);
                }}
                onCancel={() => setTransferringGoal(null)}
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
                    onArchive={handleArchiveGoal}
                    onTransfer={handleTransferGoal}
                  />
                ))}
              </SimpleGrid>
            )}
          </TabPanel>

          <TabPanel>
            <SavingsTransactionsPage />
          </TabPanel>
          <TabPanel>
            {archivedGoals.length === 0 && (
              <Text>{t("savings.archiveEmpty")}</Text>
            )}

            {archivedGoals.length > 0 && (
              <SimpleGrid
                columns={{ base: 1, md: 2, xl: 3 }}
                spacing={4}
                mt={4}
                w="full"
              >
                {archivedGoals.map((goal) => (
                  <SavingsGoalCard
                    key={goal.id}
                    goal={goal}
                    onEdit={handleEditGoal}
                    onArchive={handleArchiveGoal}
                    onTransfer={handleTransferGoal}
                  />
                ))}
              </SimpleGrid>
            )}
          </TabPanel>
        </TabPanels>
      </Tabs>
      <AlertDialog
        isOpen={archiveInfoGoal !== null}
        leastDestructiveRef={archiveInfoCancelRef}
        onClose={() => setArchiveInfoGoal(null)}
      >
        <AlertDialogOverlay>
          <AlertDialogContent w="calc(100% - 32px)" maxW="500px" mx="auto">
            <AlertDialogHeader>
              {t("savings.archiveInfoTitle")}
              <AlertDialogBody>
                {archiveInfoGoal && (
                  <Text>
                    {t("savings.archiveInfoMessage", {
                      name: archiveInfoGoal.name,
                      amount: new Intl.NumberFormat("nl-NL", {
                        style: "currency",
                        currency: "EUR",
                      }).format(Number(archiveInfoGoal.current_amount)),
                    })}
                  </Text>
                )}
                <Checkbox
                  mt={4}
                  isChecked={hideArchiveInfo}
                  onChange={(event) =>
                    handleHideArchiveInfo(event.target.checked)
                  }
                >
                  {t("savings.dontShowArchiveInfoAgain")}
                </Checkbox>
                <AlertDialogFooter
                  display="flex"
                  flexDirection="column"
                  gap={3}
                  alignItems="stretch"
                >
                  <Button
                    colorScheme="teal"
                    w="full"
                    onClick={handleContinueToDistribution}
                  >
                    {t("savings.distributeBalance")}
                  </Button>

                  <Button
                    variant="outline"
                    w="full"
                    onClick={handleRemindLater}
                  >
                    {t("savings.remindArchiveLater")}
                  </Button>

                  <Button
                    ref={archiveInfoCancelRef}
                    variant="outline"
                    colorScheme="red"
                    w="full"
                    onClick={() => setArchiveInfoGoal(null)}
                  >
                    {t("common.cancel")}
                  </Button>
                </AlertDialogFooter>
              </AlertDialogBody>
            </AlertDialogHeader>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
}
