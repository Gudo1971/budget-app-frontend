import { useState } from "react";
import { VStack, Text, Button, useToast } from "@chakra-ui/react";
import { PdfUploader } from "../components/PdfUploader";
import { mapPdfRowToTransaction } from "../logic/mapPdfRowsToTransactions";
import { isDuplicate } from "../logic/duplicateCheck";
import { saveTransactions } from "../logic/saveTransaction";
import { useNavigate } from "react-router-dom";
import { apiGet } from "@/lib/api/api";

export function PdfPanel({ onClose }: { onClose?: () => void }) {
  const [preview, setPreview] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);

  const toast = useToast();
  const navigate = useNavigate();

  // ===============================
  // Stap 1: PDF inlezen + duplicate check
  // ===============================
  async function handlePdfLoaded(rows: any[]) {
    const mapped = rows.map(mapPdfRowToTransaction);

    // ⭐ Vervangt fetch(`${API}/transactions`)
    const existing = await apiGet<{ data: any[] }>("/transactions");

    const filtered = mapped.filter((tx) => !isDuplicate(existing.data, tx));
    setPreview(filtered);

    if (filtered.length === 0) {
      toast({
        title: "Geen nieuwe transacties",
        description: "Alle transacties in deze PDF zijn al bekend.",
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
        title: `${imported} transacties geïmporteerd`,
        description: skipped
          ? `${skipped} transacties overgeslagen.`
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
        title: "Fout bij importeren",
        description: `${error instanceof Error ? error.message : "Onbekende fout"}. ${imported} transacties geïmporteerd, ${skipped} overgeslagen. Controleer de resterende transacties en probeer opnieuw.`,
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
        PDF importeren
      </Text>

      <PdfUploader
        isDisabled={importing}
        onData={(rows) => {
          console.log("PDF LOADED!", rows);
          console.log("PDF ROW EXAMPLE:", rows[0]);
          handlePdfLoaded(rows);
        }}
      />

      {preview.length > 0 && (
        <>
          <Text fontWeight="bold">Nieuwe transacties ({preview.length})</Text>
          <pre style={{ whiteSpace: "pre-wrap" }}>
            {preview.map((row) => Object.values(row).join(", ")).join("\n")}
          </pre>

          <Button
            colorScheme="green"
            onClick={handleImport}
            isLoading={importing}
          >
            Importeren
          </Button>
        </>
      )}
    </VStack>
  );
}
