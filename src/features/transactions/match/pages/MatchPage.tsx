import { Box } from "@chakra-ui/react";
import { t } from "@/i18n/i18n";
import {
  Receipt,
  ExtractedReceipt,
} from "../../../receipts/extract/types/extractTypes";
import { ReceiptLinkFlow } from "../flows/ReceiptLinkFlow";

export function MatchPage({
  receipt,
  extracted,
  onClose,
}: {
  receipt: Receipt;
  extracted: ExtractedReceipt;
  onClose: () => void;
}) {
  if (!receipt || !receipt.id) {
    return <Box>{t("receipt.noValid")}</Box>;
  }

  return (
    <ReceiptLinkFlow
      receipt={receipt}
      extracted={extracted}
      onClose={onClose}
    />
  );
}
