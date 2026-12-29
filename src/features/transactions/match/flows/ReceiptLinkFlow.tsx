import { Box, Spinner, Text, Heading } from "@chakra-ui/react";
import { t } from "@/i18n/i18n";
import {
  Receipt,
  ExtractedReceipt,
} from "../../../receipts/extract/types/extractTypes";
import { CreateTransactionForm } from "../../../transactions/components/create/CreateTransactionForm";

export function ReceiptLinkFlow({
  receipt,
  extracted,
  onClose,
}: {
  receipt: Receipt;
  extracted: ExtractedReceipt;
  onClose: () => void;
}) {
  if (!extracted) {
    return (
      <Box>
        <Spinner /> <Text>{t("receipt.processing")}</Text>
      </Box>
    );
  }

  return (
    <Box>
      <Heading size="md" mb={3}>
        {t("txForm.createNew")}
      </Heading>

      <CreateTransactionForm
        receipt={receipt}
        extracted={extracted}
        userId="demo-user"
        onClose={onClose}
      />
    </Box>
  );
}
