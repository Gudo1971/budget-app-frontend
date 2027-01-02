import { useState } from "react";
import { VStack, Text, Button, useToast } from "@chakra-ui/react";
import { CSVUploader } from "../components/CsvUploader";
import { mapCsvRowToTransaction } from "../logic/mapCsvRowToTransaction";
import { isDuplicate } from "../logic/duplicateCheck";
import { saveTransactions } from "../logic/saveTransaction";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPost } from "@/lib/api/api";
import { t } from "@/i18n/i18n";

export function CsvPanel({ onClose }: { onClose?: () => void }) {
  const [preview, setPreview] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);

  const toast = useToast();
  const navigate = useNavigate();

  // ===============================
  // Stap 1: CSV inlezen + duplicate check
  // ===============================
  async function handleCsvLoaded(rows: any[]) {
    const mapped = rows.map(mapCsvRowToTransaction);
    const categorized = await Promise.all(
      mapped
        .filter((tx): tx is NonNullable<typeof tx> => tx !== null)
        .map(async (tx) => {
          const prediction = await apiPost<{
            category_id: number;
            confidence: number;
            source: string;
          }>("/categories/preview", {
            userId: tx.userId,
            merchant: tx.merchant,
            description: tx.description,
            amount: tx.amount,
          });

          return {
            ...tx,
            categoryId: prediction.category_id,
          };
        }),
    );

    //  Vervangt fetch(`${API}/transactions`)
    const existing = await apiGet<{ data: any[] }>("/transactions");

    const filtered = categorized.filter(
      (tx) => !isDuplicate(existing.data, tx),
    );
    setPreview(filtered);

    if (filtered.length === 0) {
      toast({
        title: t("import.noNew"),
        description: t("import.allKnown", { type: "CSV" }),
        status: "info",
        duration: 3000,
        isClosable: true,
      });

      if (onClose) onClose();
    }
  }

  // ===============================
  // Stap 2: Importeren van alleen nieuwe transacties
  // ===============================
  async function handleImport() {
    setImporting(true);
    let processed = 0;
    let imported = 0;
    let skipped = 0;

    try {
      console.log(`⏳ Starting import of ${preview.length} transactions...`);
      const startTime = Date.now();

      await saveTransactions(preview, (result) => {
        processed++;
        if (result.data?.duplicate || result.data?.ignored) {
          skipped++;
        } else {
          imported++;
        }
      });

      const elapsed = Date.now() - startTime;
      console.log(
        `✅ All ${preview.length} transactions processed in ${elapsed}ms`,
      );

      toast({
        title: t("import.imported", { count: imported }),
        description: skipped
          ? t("import.skipped", { count: skipped })
          : undefined,
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      if (onClose) onClose();

      const refreshDelay = 1000;
      console.log(`⏱️ Navigating in ${refreshDelay}ms...`);

      setTimeout(() => {
        navigate("/app/transactions?refresh=" + Date.now());
      }, refreshDelay);
    } catch (error) {
      console.error("❌ Import error:", error);
      setPreview((current) => current.slice(processed));
      toast({
        title: t("import.failed"),
        description: t("import.failedDetails", {
          error:
            error instanceof Error ? error.message : t("common.unknownError"),
          imported,
          skipped,
        }),
        status: "error",
        duration: null,
        isClosable: true,
      });
    } finally {
      setImporting(false);
    }
  }

  return (
    <VStack align="stretch" spacing={4}>
      <Text fontSize="lg" fontWeight="bold">
        {t("import.csv")}
      </Text>

      <Text fontSize="sm" opacity={0.8}>
        {t("import.maxOneMonth")}
      </Text>

      <CSVUploader
        isDisabled={importing}
        onData={(rows) => {
          console.log("CSV LOADED!", rows);
          console.log("CSV ROW EXAMPLE:", rows[0]);
          handleCsvLoaded(rows);
        }}
      />

      {preview.length > 0 && (
        <>
          <Text fontWeight="bold">
            {t("import.newTransactions")} ({preview.length})
          </Text>
          <pre style={{ whiteSpace: "pre-wrap" }}>
            {preview.map((row) => Object.values(row).join(", ")).join("\n")}
          </pre>

          <Button
            colorScheme="green"
            onClick={handleImport}
            isLoading={importing}
          >
            {t("import.run")}
          </Button>
        </>
      )}
    </VStack>
  );
}
