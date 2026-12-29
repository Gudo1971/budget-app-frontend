import { useRef, useState } from "react";
import {
  Box,
  Button,
  HStack,
  VStack,
  useColorModeValue,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { Link, useParams } from "react-router-dom";

import { CategorySelectModal } from "@/components/categories/CategorySelectModal";
import type { Category } from "@/features/categories/types/Category";
import { getNeonColor } from "@/hooks/getNeonColor";
import { useHoverSync } from "@/hooks/useHoverSync";
import { useScrollSync } from "@/hooks/useScrollSync";
import { apiPost } from "@/lib/api/api";
import { updateTransactionCategory } from "@/lib/api/transactions";
import type { Transaction } from "@/shared/types/Transaction";
import { t as translate, formatNumber } from "@/i18n/i18n";

import { rolloverBudget } from "../api/rollover";
import { isMonthOver } from "../isMonthOver";
import { CategoryList } from "../components/CategoryList";
import { DistributeModal } from "../components/DistributeModal";
import { DonutSection } from "../components/DonutSection";
import { useBudgetDetailData } from "../hooks/useBudgetDetailData";
import { useBudgetGrouping } from "../hooks/useBudgetGrouping";
import { useDonutTransactions } from "../hooks/useDonutTransactions";

export function BudgetInsightsPage() {
  const { year, month } = useParams();
  const toast = useToast();
  const {
    budget,
    loading,
    refreshBudget,
    categories,
    categoriesLoading,
    categoriesError,
    refetchCategories,
    transactions,
    transactionsLoading,
    refetchTransactions,
    totalIncome,
    remaining,
  } = useBudgetDetailData(year, month);

  const neon = getNeonColor(`${year}-${month?.padStart(2, "0")}`);
  const bg = useColorModeValue("rgba(255,255,255,0.06)", "rgba(0,0,0,0.35)");
  const border = useColorModeValue("whiteAlpha.300", "whiteAlpha.200");

  const {
    hoverCategory,
    isHoverLocked,
    setHoverWithDelay,
    lockHoverFromList,
    clearHover,
  } = useHoverSync();
  const itemRefs = useRef<Record<number, HTMLDivElement | null>>({});
  useScrollSync(hoverCategory, isHoverLocked, itemRefs);

  const donutTransactions = useDonutTransactions(transactions, categories);
  const { grouped } = useBudgetGrouping(transactions, categories, budget);
  // Rollover and distribution are decided only after the month has ended.
  const monthOver = isMonthOver(`${year}-${month?.padStart(2, "0")}`);
  const canRollover = remaining > 0 && monthOver;

  const [openMap, setOpenMap] = useState<Record<number, boolean>>({});
  const toggle = (id: number) =>
    setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  const [openTxMap, setOpenTxMap] = useState<Record<number, boolean>>({});
  const toggleTx = (id: number) =>
    setOpenTxMap((prev) => ({ ...prev, [id]: !prev[id] }));
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const {
    isOpen: isCategoryModalOpen,
    onOpen: openCategoryModal,
    onClose: closeCategoryModal,
  } = useDisclosure();

  const handleSelectedCategory = async (categoryId: number) => {
    if (!selectedTransaction) {
      throw new Error("Geen transactie geselecteerd");
    }

    const result = await updateTransactionCategory(
      selectedTransaction.id,
      categoryId,
    );
    if (!result.success) {
      throw new Error("Categoriewijziging niet bevestigd");
    }

    const refreshed = await refetchTransactions();
    if (!refreshed) {
      toast({
        title: translate("tx.categorySaved"),
        description: translate("common.refreshPage"),
        status: "warning",
      });
    } else {
      toast({ title: translate("tx.categorySaved"), status: "success" });
    }
    closeCategoryModal();
    setSelectedTransaction(null);
  };

  const handleCreateCategory = async (name: string) => {
    if (!selectedTransaction) {
      throw new Error("Geen transactie geselecteerd");
    }
    const newCategory = await apiPost<Category>("/categories", {
      userId: "demo-user",
      name,
    });
    await refetchCategories();
    return newCategory;
  };

  const [rolloverLoading, setRolloverLoading] = useState(false);
  const [rolloverModalOpen, setRolloverModalOpen] = useState(false);

  return (
    <Box p={4}>
      <VStack align="stretch" spacing={4}>
        <Button
          as={Link}
          to={`/app/budget/${year}/${month}`}
          alignSelf="flex-start"
          variant="outline"
          colorScheme="cyan"
        >
          {translate("budget.backToBudget")}
        </Button>

        <HStack align="flex-start" spacing={12} w="full" mt={8}>
          <Box flexShrink={0} mt={24}>
            <DonutSection
              loading={loading}
              transactionsLoading={transactionsLoading}
              donutTransactions={donutTransactions}
              hoverCategory={hoverCategory}
              isHoverLocked={isHoverLocked}
              bg={bg}
              border={border}
              setHoverWithDelay={setHoverWithDelay}
              totalBudget={budget?.total_budget ?? totalIncome}
            />
          </Box>

          <Box flex="1" minW="0">
            <Box
              bg={bg}
              border="1px solid"
              borderColor={border}
              borderRadius="lg"
              p={4}
              mb={4}
            >
              {canRollover && (
                <Box
                  bg={bg}
                  border="1px solid"
                  borderColor={border}
                  borderRadius="lg"
                  p={4}
                  mb={4}
                >
                  <HStack justify="space-between">
                    <Box fontSize="sm" color="gray.400">
                      Rollover
                    </Box>
                    <Button
                      size="xs"
                      variant="ghost"
                      color="cyan.300"
                      border="1px solid"
                      borderColor="cyan.300"
                      borderRadius="md"
                      isLoading={rolloverLoading}
                      _hover={{
                        color: "cyan.400",
                        borderColor: "cyan.400",
                      }}
                      onClick={async () => {
                        setRolloverLoading(true);
                        try {
                          const result = await rolloverBudget(
                            `${year}-${month?.padStart(2, "0")}`,
                          );
                          toast({
                            title: translate("budget.rolloverDone"),
                            description: translate("budget.rolloverAdded", {
                              amount: result.amount,
                              month: result.to,
                            }),
                            status: "success",
                          });
                          refreshBudget();
                        } catch (err) {
                          toast({
                            title: translate("budget.rolloverFailed"),
                            description:
                              err instanceof Error ? err.message : String(err),
                            status: "error",
                          });
                        } finally {
                          setRolloverLoading(false);
                        }
                      }}
                    >
                      {translate("budget.rolloverOptional")}
                    </Button>
                  </HStack>
                </Box>
              )}

              <HStack justify="space-between">
                <Box>
                  <Box fontSize="sm" color="gray.400">
                    {translate("common.income")}
                  </Box>
                  <Box fontSize="lg" fontWeight="bold">
                    € {formatNumber(totalIncome)}
                  </Box>
                </Box>

                <Box>
                  <Box fontSize="sm" color="gray.400">
                    Budget
                  </Box>
                  <Box fontSize="lg" fontWeight="bold">
                    € {formatNumber(budget?.total_budget ?? 0)}
                  </Box>
                </Box>

                <Box textAlign="right">
                  <Box fontSize="sm" color="gray.400">
                    {translate("common.left")}
                  </Box>
                  <Box
                    as="button"
                    onClick={() => {
                      if (!canRollover) return;
                      setRolloverModalOpen(true);
                    }}
                    fontSize="lg"
                    fontWeight="bold"
                    color={remaining >= 0 ? "green.300" : "red.300"}
                    textDecoration={canRollover ? "underline" : "none"}
                    cursor={canRollover ? "pointer" : "default"}
                  >
                    € {formatNumber(remaining)}
                  </Box>
                </Box>
              </HStack>

              {remaining > 0 && !monthOver && (
                <Box fontSize="xs" color="gray.400" mt={2}>
                  {translate("budget.afterMonthHint")}
                </Box>
              )}
            </Box>

            <Box flex="1" minW="0" maxH="40vh" overflowY="auto" pr={2} mt={6}>
              <CategoryList
                grouped={grouped}
                loading={loading}
                transactionsLoading={transactionsLoading}
                bg={bg}
                border={border}
                neon={neon.text}
                hoverCategory={hoverCategory}
                lockHoverFromList={lockHoverFromList}
                clearHover={clearHover}
                openMap={openMap}
                toggle={toggle}
                openTxMap={openTxMap}
                toggleTx={toggleTx}
                itemRefs={itemRefs}
                onMoveTransaction={(transaction) => {
                  setSelectedTransaction(transaction);
                  openCategoryModal();
                }}
              />
            </Box>
          </Box>
        </HStack>
      </VStack>

      <DistributeModal
        isOpen={rolloverModalOpen}
        onClose={() => setRolloverModalOpen(false)}
        remaining={remaining}
        year={year}
        month={month}
        refreshBudget={refreshBudget}
        bg={bg}
        border={border}
      />

      <CategorySelectModal
        isOpen={isCategoryModalOpen}
        onClose={closeCategoryModal}
        merchant={selectedTransaction?.merchant ?? null}
        categories={categories}
        categoriesLoading={categoriesLoading}
        categoriesError={categoriesError}
        onRetryCategories={refetchCategories}
        onSelectCategory={handleSelectedCategory}
        onCreateCategory={handleCreateCategory}
      />
    </Box>
  );
}
