import { useState, useRef } from "react";
import {
  VStack,
  HStack,
  Text,
  Box,
  Button,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
} from "@chakra-ui/react";
import { SubBudget } from "../types/SubBudget";
import { useCategories } from "../../categories/hooks/useCategories";
import { SubBudgetItem } from "./SubBudgetItem";
import { t } from "@/i18n/i18n";

type Props = {
  data: SubBudget[];
  onAdd: () => void;
  onEdit: (item: SubBudget) => void;
  onDelete: (id: number) => Promise<void>; // belangrijk: async
  refetchAll: () => Promise<void>;
  onMoveTransaction: (tx: any) => void;
  // subbudgets + transactions
};

export function SubBudgetList({
  data,
  onAdd,
  onEdit,
  onDelete,
  refetchAll,
  onMoveTransaction,
}: Props) {
  const { categories } = useCategories();

  const [deleteId, setDeleteId] = useState<number | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [loading, setLoading] = useState(false);

  async function handleConfirmDelete() {
    if (!deleteId) return;

    setLoading(true);

    await onDelete(deleteId); // backend delete
    await refetchAll(); // subbudgets + transactions opnieuw ophalen

    setLoading(false);
    setDeleteId(null);
  }

  return (
    <>
      <VStack align="stretch" spacing={3} mt={4}>
        <HStack justify="space-between">
          <Text fontSize="sm" fontWeight="bold" color="gray.200">
            {t("budget.subBudgets")}
          </Text>

          <Button size="xs" colorScheme="purple" onClick={onAdd}>
            + {t("common.add")}
          </Button>
        </HStack>

        {data.length === 0 && (
          <Text fontSize="xs" color="gray.500">
            {t("budget.allocation.noSubBudgets")}
          </Text>
        )}

        {data.map((item: SubBudget) => (
          <SubBudgetItem
            key={item.id}
            item={item}
            onEdit={() => onEdit(item)}
            onDelete={() => setDeleteId(item.id)} // ⭐ open modal
            onMoveTransaction={onMoveTransaction}
          />
        ))}
      </VStack>

      {/* ⭐ DELETE CONFIRM MODAL */}
      <AlertDialog
        isOpen={deleteId !== null}
        leastDestructiveRef={cancelRef}
        onClose={() => setDeleteId(null)}
      >
        <AlertDialogOverlay>
          <AlertDialogContent bg="gray.800" border="1px solid #333">
            <AlertDialogHeader fontSize="lg" fontWeight="bold" color="gray.100">
              {t("budget.deleteSubBudgetTitle")}
            </AlertDialogHeader>

            <AlertDialogBody color="gray.300">
              {t("budget.deleteSubBudgetText")}
              <br />
              {t("budget.areYouSure")}
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={() => setDeleteId(null)}>
                {t("common.cancel")}
              </Button>
              <Button
                colorScheme="red"
                ml={3}
                isLoading={loading}
                onClick={handleConfirmDelete}
              >
                {t("common.delete")}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </>
  );
}
