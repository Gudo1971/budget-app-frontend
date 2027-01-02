import { useState } from "react";
import {
  VStack,
  useDisclosure,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Button,
  Select,
  Text,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import type { Transaction } from "@/shared/types/Transaction";
import type { Category } from "@/features/categories/types/Category";

import { TransactionCard } from "@/features/transactions/components/create/list/TransactionCard";
import { useSavingsGoals } from "@/features/savings/hooks/useSavingsGoal";

import { CategorySelectModal } from "@/components/categories/CategorySelectModal";
import { ReceiptViewerModal } from "@/components/receiptViewer/ReceiptViewerModal";

import { updateTransactionCategory } from "@/lib/api/transactions";
import { apiDelete, apiPost, apiGet } from "@/lib/api/api";
import { t as translate } from "@/i18n/i18n";

export function TransactionsList({
  items,
  categories,
  categoriesLoading,
  categoriesError,
  refetchCategories,
  refetchTransactions,
}: {
  items: Transaction[];
  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  refetchCategories: () => Promise<void>;
  refetchTransactions: () => Promise<boolean>;
}) {
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [selectedSavingsTransaction, setSelectedSavingsTransaction] =
    useState<Transaction | null>(null);
  const [selectedSavingsGoalId, setSelectedSavingsGoalId] = useState<
    number | null
  >(null);
  const [availableSavingsAmount, setAvailableSavingsAmount] = useState<
    number | null
  >(null);
  const [isAllocatingSavings, setIsAllocatingSavings] = useState(false);
  const [createdCategories, setCreatedCategories] = useState<Category[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);
  const [selectedReceiptId, setSelectedReceiptId] = useState<number | null>(
    null,
  );

  const { isOpen, onOpen, onClose } = useDisclosure(); // categorie-modal
  const {
    isOpen: isSavingsModalOpen,
    onOpen: openSavingsModal,
    onClose: closeSavingsModal,
  } = useDisclosure();
  const {
    isOpen: isReceiptOpen,
    onOpen: openReceiptModal,
    onClose: closeReceiptModal,
  } = useDisclosure(); // receipt viewer modal

  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const {
    goals: savingsGoals,
    loading: savingsGoalsLoading,
    error: savingsGoalsError,
    refreshGoals,
  } = useSavingsGoals();
  const availableCategories = [
    ...categories,
    ...createdCategories.filter(
      (created) => !categories.some((category) => category.id === created.id),
    ),
  ];

  //  Categorie-modal openen
  const openModal = (t: Transaction) => {
    setSelected(t);
    onOpen();
  };
  const openSavingsAllocationModal = async (transaction: Transaction) => {
    setSelectedSavingsTransaction(transaction);
    setAvailableSavingsAmount(null);
    openSavingsModal();

    try {
      const result = await apiGet<{
        transaction_id: number;
        bank_amount: number;
        allocated_amount: number;
        available_amount: number;
      }>(
        `/savings/allocations/available?userId=demo-user&transactionId=${transaction.id}`,
      );

      setAvailableSavingsAmount(result.available_amount);
    } catch (error) {
      console.error("Failed to fetch available savings amount:", error);
      setAvailableSavingsAmount(null);
    }
  };

  const handleCloseSavingsModal = () => {
    setSelectedSavingsTransaction(null);
    setSelectedSavingsGoalId(null);
    closeSavingsModal();
  };
  const handleConfirmSavingsAllocation = async () => {
    if (!selectedSavingsTransaction || selectedSavingsGoalId === null) {
      return;
    }

    //  API-aanroep.
    if (availableSavingsAmount === null || availableSavingsAmount <= 0) {
      return;
    }

    const amount = availableSavingsAmount;

    setIsAllocatingSavings(true);

    try {
      await apiPost("/savings/allocations", {
        userId: "demo-user",
        transaction_id: Number(selectedSavingsTransaction.id),
        savings_goal_id: selectedSavingsGoalId,
        amount,
        reservation_id: null,
      });

      await refreshGoals();
      await refetchTransactions();
      toast({
        title: translate("savings.allocationSuccess"),
        status: "success",
        duration: 4000,
        isClosable: true,
      });
      handleCloseSavingsModal();
    } catch (error) {
      console.error("Savings allocation failed:", error);
      toast({
        title: translate("savings.allocationFailed"),
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsAllocatingSavings(false);
    }
  };

  const closeModal = () => {
    setSelected(null);
    onClose();
  };

  //  Receipt viewer openen
  function onOpenReceiptPreview(t: Transaction) {
    setSelectedReceipt(t.receipt?.url ?? null);
    setSelectedReceiptId(t.receipt?.id ?? t.receipt_id);
    openReceiptModal();
  }

  async function handleDeleteReceipt() {
    if (selectedReceiptId === null) return;

    try {
      await apiDelete<{ message: string }>(`/receipts/${selectedReceiptId}`);
      await refetchTransactions();
      closeReceiptModal();
      setSelectedReceipt(null);
      setSelectedReceiptId(null);
    } catch (error) {
      console.error("Bon verwijderen mislukt:", error);
    }
  }

  //  Categorie selecteren
  const handleSelectCategory = async (categoryId: number) => {
    if (!selected) throw new Error("No transaction selected");

    const result = await updateTransactionCategory(selected.id, categoryId);
    if (!result.success) throw new Error("Category update was not confirmed");

    const refreshed = await refetchTransactions();
    let dashboardRefreshFailed = false;
    try {
      await queryClient.invalidateQueries(
        { queryKey: ["all-transactions"] },
        { throwOnError: true },
      );
    } catch (error) {
      console.error("Dashboard verversen mislukt:", error);
      dashboardRefreshFailed = true;
    }

    const warnings: string[] = [];
    if (!result.merchantMemoryUpdated) {
      warnings.push(translate("tx.merchantNotRemembered"));
    }
    if (!refreshed || dashboardRefreshFailed) {
      warnings.push(translate("common.refreshPage"));
    }

    toast({
      title: translate("tx.categorySaved"),
      description: warnings.length ? warnings.join(" ") : undefined,
      status: warnings.length ? "warning" : "success",
      duration: 5000,
      isClosable: true,
    });

    closeModal();
  };

  //  Nieuwe categorie aanmaken (via API-client)
  const handleCreateCategory = async (name: string) => {
    if (!selected) throw new Error("No transaction selected");

    const newCat = await apiPost<Category>("/categories", {
      userId: "demo-user",
      name,
    });

    setCreatedCategories((previous) => [...previous, newCat]);
    return newCat;
  };

  // Upload-flow
  const handleUploadReceipt = (transaction: Transaction) => {
    navigate("/app/upload-receipt", {
      state: { transactionId: transaction.id },
    });
  };

  return (
    <>
      <VStack w="100%" spacing={4} align="stretch">
        {items.map((t) => (
          <TransactionCard
            key={t.id}
            transaction={t}
            categories={availableCategories}
            onOpenModal={openModal}
            onUploadReceipt={handleUploadReceipt}
            onOpenReceiptPreview={onOpenReceiptPreview} // BELANGRIJK
            onOpenSavingsAllocation={openSavingsAllocationModal}
          />
        ))}
      </VStack>
      // koppelen aan spaardoel
      <Modal
        isOpen={isSavingsModalOpen}
        onClose={handleCloseSavingsModal}
        isCentered
      >
        <ModalOverlay />

        <ModalContent>
          <ModalHeader>{translate("savings.linkToGoal")}</ModalHeader>
          <ModalCloseButton />

          <ModalBody>
            <Text mb={3}>
              {translate("savings.availableToAllocate")}:{" "}
              {availableSavingsAmount === null
                ? "..."
                : `€ ${availableSavingsAmount.toFixed(2)}`}
            </Text>
            <Select
              placeholder={translate("savings.selectGoal")}
              value={selectedSavingsGoalId ?? ""}
              onChange={(event) =>
                setSelectedSavingsGoalId(Number(event.target.value))
              }
            >
              {savingsGoals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.name}
                </option>
              ))}
            </Select>
          </ModalBody>

          <ModalFooter>
            <Button
              colorScheme="green"
              mr={3}
              isLoading={isAllocatingSavings}
              isDisabled={
                isAllocatingSavings ||
                selectedSavingsGoalId === null ||
                availableSavingsAmount === null ||
                availableSavingsAmount <= 0
              }
              onClick={handleConfirmSavingsAllocation}
            >
              {translate("savings.confirmAllocation")}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      {/*  Categorie-modal */}
      <CategorySelectModal
        isOpen={isOpen}
        onClose={closeModal}
        merchant={selected?.merchant ?? null}
        categories={availableCategories}
        categoriesLoading={categoriesLoading}
        categoriesError={categoriesError}
        onRetryCategories={refetchCategories}
        onSelectCategory={handleSelectCategory}
        onCreateCategory={handleCreateCategory}
      />
      {/*  Fullscreen neon receipt viewer */}
      <ReceiptViewerModal
        isOpen={isReceiptOpen}
        onClose={closeReceiptModal}
        imageUrl={selectedReceipt ?? ""}
        onDelete={handleDeleteReceipt}
      />
    </>
  );
}
