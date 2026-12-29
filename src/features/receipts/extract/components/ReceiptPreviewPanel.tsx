import { useState } from "react";
import { Box, Spinner, Text, HStack, Button } from "@chakra-ui/react";

import { Receipt, ExtractedReceipt } from "../types/extractTypes";
import { analyzeReceipt } from "../services/extractService";

import { ReceiptImage } from "./ReceiptImage";
import { ReceiptExtractModal } from "./ReceiptExtractModal";
import { t } from "@/i18n/i18n";

export function ReceiptPreviewPanel({
  receipt,
  onClose,
}: {
  receipt: Receipt;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [extracted, setExtracted] = useState<ExtractedReceipt | null>(null);
  const [isModalOpen, setModalOpen] = useState(false);

  async function analyze() {
    setLoading(true);
    const parsed = await analyzeReceipt(receipt.id);
    setExtracted(parsed);
    setLoading(false);
    setModalOpen(true);
  }

  return (
    <Box p={4} borderRadius="md" bg="gray.800" color="white" boxShadow="md">
      <ReceiptImage receiptId={receipt.id} />

      {!extracted && !loading && (
        <Button colorScheme="blue" onClick={analyze}>
          {t("receipt.analyze")}
        </Button>
      )}

      {loading && (
        <HStack mt={2}>
          <Spinner size="sm" />
          <Text>{t("receipt.analyzing")}</Text>
        </HStack>
      )}

      {extracted && (
        <ReceiptExtractModal
          isOpen={isModalOpen}
          onClose={() => {
            setModalOpen(false);
            onClose(); // ⭐ trigger refresh in ReceiptListPage
          }}
          extracted={extracted}
          receipt={receipt}
        />
      )}
    </Box>
  );
}
