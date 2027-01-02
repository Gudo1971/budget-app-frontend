import { HStack, VStack, IconButton, Text, Button } from "@chakra-ui/react";
import { FiImage, FiEdit } from "react-icons/fi";
import { categoryName, merchantName } from "@/i18n/names";
import { ReceiptIcon } from "@/components/icons/ReceiptIcon";
import type { Transaction } from "@/shared/types/Transaction";
import type { Category } from "@/features/categories/types/Category";

import { NeonCard } from "@/theme/neon/NeonCard";
import { NeonBadge } from "@/theme/neon/NeonBadge";
import { NeonText } from "@/theme/neon/NeonText";
import { t, formatNumber, formatDate } from "@/i18n/i18n";

type Props = {
  transaction: Transaction;
  categories: Category[];
  onOpenModal: (t: Transaction) => void;
  onUploadReceipt: (t: Transaction) => void;
  onOpenReceiptPreview: (t: Transaction) => void;
  onOpenSavingsAllocation: (t: Transaction) => void;
};

export function TransactionCard({
  transaction,
  categories,
  onOpenModal,
  onUploadReceipt,
  onOpenReceiptPreview,
  onOpenSavingsAllocation,
}: Props) {
  const hasReceipt = !!transaction.receipt;

  // ⭐ Category altijd veilig ophalen
  const category = categories.find((c) => c.id == transaction.category_id);

  // Ruwe naam: bepaalt de kleur en mag nooit undefined zijn
  const rawCategoryName = category?.name ?? "Onbekend";

  return (
    <NeonCard depth={2} categoryName={rawCategoryName}>
      <HStack justify="space-between" align="flex-start">
        {/* LINKERKOLOM */}
        <VStack align="flex-start" spacing={1}>
          <Text fontWeight="bold" fontSize="md">
            {merchantName(transaction.merchant)}
          </Text>

          <Text fontSize="sm" opacity={0.6}>
            {formatDate(transaction.date)}
          </Text>

          <Text fontSize="sm" opacity={0.7}>
            {transaction.description}
          </Text>

          <Button
            variant="unstyled"
            h="auto"
            minW={0}
            aria-label={`${t("tx.changeCategory")}: ${categoryName(rawCategoryName)}`}
            onClick={() => onOpenModal(transaction)}
          >
            <NeonBadge categoryName={rawCategoryName}>
              {category ? categoryName(category.name) : t("common.unknown")}
            </NeonBadge>
          </Button>
        </VStack>

        {/* RECHTERKOLOM */}
        <VStack spacing={2} align="flex-end">
          <NeonText
            categoryName={rawCategoryName}
            fontWeight="bold"
            fontSize="md"
          >
            {formatNumber(transaction.amount)} €
          </NeonText>

          <IconButton
            aria-label={t("tx.edit")}
            icon={<FiEdit />}
            size="sm"
            variant="ghost"
            onClick={() => onOpenModal(transaction)}
          />
          {transaction.category_id === 18 && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => onOpenSavingsAllocation(transaction)}
            >
              {t("savings.linkToGoal")}
            </Button>
          )}

          <IconButton
            aria-label={t("receipt.upload")}
            icon={<FiImage />}
            size="sm"
            variant="ghost"
            onClick={() => onUploadReceipt(transaction)}
          />

          {hasReceipt && (
            <IconButton
              aria-label={t("receipt.view")}
              icon={<ReceiptIcon hasReceipt />}
              size="sm"
              variant="ghost"
              onClick={() => onOpenReceiptPreview(transaction)}
            />
          )}
        </VStack>
      </HStack>
    </NeonCard>
  );
}
