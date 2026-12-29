import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Select,
  Text,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { categoryName } from "@/i18n/names";
import { SubBudget } from "../../types/SubBudget";
import { t, formatNumber } from "@/i18n/i18n";
import { useCategories } from "@/features/categories/hooks/useCategories";

export function MoveTransactionModal({
  isOpen,
  onClose,
  transaction,
  subBudgets,
  onMove,
}: {
  isOpen: boolean;
  onClose: () => void;
  transaction: any;
  subBudgets: SubBudget[];
  onMove: (newCategoryId: number) => Promise<void>;
}) {
  const [target, setTarget] = useState(transaction?.category_id ?? 0);
  const { categories } = useCategories();

  // Update target wanneer transaction verandert
  useEffect(() => {
    if (transaction?.category_id) {
      setTarget(transaction.category_id);
    }
  }, [transaction]);

  if (!transaction) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent bg="gray.800" border="1px solid #333">
        <ModalHeader color="gray.100">{t("tx.moveTitle")}</ModalHeader>

        <ModalBody color="gray.300">
          <Text fontSize="sm" mb={3}>
            {t("common.move")}: <strong>{transaction?.description}</strong> (€
            {formatNumber(transaction?.amount ?? 0)})
          </Text>
          <Select
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
          >
            {categories
              .filter((category) => category.id !== 12) // geen inkomen
              .map((category) => (
                <option key={category.id} value={category.id}>
                  {categoryName(category.name)}
                  {!subBudgets.some((sb) => sb.category_id === category.id) &&
                    ` (${t("tx.noSubBudget")})`}
                </option>
              ))}
          </Select>
        </ModalBody>

        <ModalFooter>
          <Button onClick={onClose}>{t("common.cancel")}</Button>
          <Button colorScheme="purple" ml={3} onClick={() => onMove(target)}>
            {t("common.move")}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
