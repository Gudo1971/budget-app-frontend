// ===============================
// CSVUploader.tsx (gecorrigeerd)
// ===============================

import { useRef, useState } from "react";
import {
  Box,
  Button,
  Text,
  VStack,
  useToast,
  Spinner,
  HStack,
} from "@chakra-ui/react";
import Papa from "papaparse";
import { t } from "@/i18n/i18n";

export function CSVUploader({
  onData,
  isDisabled = false,
}: {
  onData: (rows: any[]) => void;
  isDisabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const toast = useToast();

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!selected.name.endsWith(".csv")) {
      setError(t("import.invalidCsv"));
      setFile(null);
      return;
    }

    setError(null);
    setFile(selected);
  }

  function handleImport() {
    if (!file) return;

    setLoading(true);

    const toastId = toast({
      title: t("import.processing", { type: "CSV" }),
      status: "loading",
      duration: null,
    });

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        toast.update(toastId, {
          title: t("import.loaded", { type: "CSV" }),
          status: "success",
          duration: 1500,
        });

        setLoading(false);

        // ⭐ Alleen data doorgeven
        onData(result.data);
      },
      error: () => {
        toast.update(toastId, {
          title: t("import.readFailed", { type: "CSV" }),
          status: "error",
          duration: 3000,
        });

        setLoading(false);
        setError(t("import.readFailed", { type: "CSV" }));
      },
    });
  }

  return (
    <VStack align="start" w="100%" gap={3}>
      <input
        type="file"
        accept=".csv"
        ref={inputRef}
        disabled={isDisabled}
        style={{ display: "none" }}
        onChange={handleFileSelect}
      />

      <Button
        colorScheme="blue"
        onClick={() => inputRef.current?.click()}
        isDisabled={loading || isDisabled}
      >
        {t("import.select", { type: "CSV" })}
      </Button>

      {file && (
        <Text fontSize="sm" color="gray.600">
          {t("import.selected")}: {file.name}
        </Text>
      )}

      {file && (
        <Button
          colorScheme="green"
          onClick={handleImport}
          isDisabled={loading || isDisabled}
        >
          {loading ? (
            <HStack>
              <Spinner size="sm" />
              <Text>{t("common.busy")}</Text>
            </HStack>
          ) : (
            t("import.load", { type: "CSV" })
          )}
        </Button>
      )}

      {error && (
        <Box bg="red.100" color="red.700" p={2} borderRadius="md" w="100%">
          {error}
        </Box>
      )}
    </VStack>
  );
}
