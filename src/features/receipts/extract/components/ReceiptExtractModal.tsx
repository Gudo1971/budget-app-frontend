import { Box, Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalCloseButton, VStack, Divider } from "@chakra-ui/react";

import { t } from "@/i18n/i18n";
import { Receipt } from "../../extract/types/extractTypes";
import { ReceiptTotals } from "./ReceiptTotals";
import { ReceiptItems } from "./ReceiptItems";
import { ReceiptMetadata } from "./ReceiptMetadata";
import { MatchPage } from "@/features/transactions/match/pages/MatchPage";
import { ExtractedReceipt } from "../../extract/types/extractTypes";

export function ReceiptExtractModal({
  isOpen,
  onClose,
  extracted,
  receipt,
}: {
  isOpen: boolean;
  onClose: () => void;
  extracted: ExtractedReceipt;
  receipt: Receipt;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" trapFocus={false}>
      <ModalOverlay />
      <ModalContent bg="gray.800" color="white">
        <ModalHeader>{t("receipt.analysis")}</ModalHeader>
        <ModalCloseButton />

        <ModalBody p={0}>
          <Box bg="gray.900" p={6}>
            <VStack align="stretch" spacing={4}>
              <ReceiptTotals r={extracted} />
              <Divider />

              <ReceiptItems items={extracted.items ?? []} />
              <Divider />

              <ReceiptMetadata r={extracted} />
              <Divider />

              <Box bg="gray.900" p={4} borderRadius="md">
                <MatchPage
                  receipt={receipt}
                  extracted={extracted}
                  onClose={onClose} // ⭐ doorgeven aan MatchPage
                />
              </Box>
            </VStack>
          </Box>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
