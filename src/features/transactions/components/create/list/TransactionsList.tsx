import { useState } from "react";
import { VStack, useDisclosure, useToast } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import type { Transaction } from "@/shared/types/Transaction";
import type { Category } from "@/features/categories/types/Category";

import { TransactionCard } from "@/features/transactions/components/create/list/TransactionCard";

import { CategorySelectModal } from "@/components/categories/CategorySelectModal";
import { ReceiptViewerModal } from "@/components/receiptViewer/ReceiptViewerModal";

import { updateTransactionCategory } from "@/lib/api/transactions";
import { apiDelete, apiPost } from "@/lib/api/api";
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
  const [createdCategories, setCreatedCategories] = useState<Category[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);
  const [selectedReceiptId, setSelectedReceiptId] = useState<number | null>(
    null,
  );

  const { isOpen, onOpen, onClose } = useDisclosure(); // categorie-modal
  const {
    isOpen: isReceiptOpen,
    onOpen: openReceiptModal,
    onClose: closeReceiptModal,
  } = useDisclosure(); // receipt viewer modal

  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const availableCategories = [
    ...categories,
    ...createdCategories.filter(
      (created) => !categories.some((category) => category.id === created.id),
    ),
  ];

  // ⭐ Categorie-modal openen
  const openModal = (t: Transaction) => {
    setSelected(t);
    onOpen();
  };

  const closeModal = () => {
    setSelected(null);
    onClose();
  };

  // ⭐ Receipt viewer openen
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

  // ⭐ Categorie selecteren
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

  // ⭐ Nieuwe categorie aanmaken (via API-client)
  const handleCreateCategory = async (name: string) => {
    if (!selected) throw new Error("No transaction selected");

    const newCat = await apiPost<Category>("/categories", {
      userId: "demo-user",
      name,
    });

    setCreatedCategories((previous) => [...previous, newCat]);
    return newCat;
  };

  // ⭐ Upload-flow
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
            onOpenReceiptPreview={onOpenReceiptPreview} // ⭐ BELANGRIJK
          />
        ))}
      </VStack>

      {/* ⭐ Categorie-modal */}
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

      {/* ⭐ Fullscreen neon receipt viewer */}
      <ReceiptViewerModal
        isOpen={isReceiptOpen}
        onClose={closeReceiptModal}
        imageUrl={selectedReceipt ?? ""}
        onDelete={handleDeleteReceipt}
      />
    </>
  );
}
