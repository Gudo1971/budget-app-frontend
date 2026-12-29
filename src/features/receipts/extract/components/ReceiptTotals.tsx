import { VStack, HStack, Text } from "@chakra-ui/react";
import { ExtractedReceipt } from "../types/extractTypes";
import { t, formatNumber } from "@/i18n/i18n";

export function ReceiptTotals({ r }: { r: ExtractedReceipt }) {
  const fields = [
    ["subtotal", t("receipt.subtotal")],
    ["tax", t("receipt.tax")],
    ["total", t("receipt.total")],
  ];

  return (
    <VStack align="stretch" spacing={1}>
      {fields.map(([key, label]) =>
        r[key] != null ? (
          <HStack key={key} justify="space-between">
            <Text>{label}</Text>
            <Text>
              {formatNumber(r[key])} {r.currency}
            </Text>
          </HStack>
        ) : null
      )}
    </VStack>
  );
}
