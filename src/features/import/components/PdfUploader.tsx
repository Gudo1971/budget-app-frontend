import { useState } from "react";
import {
  Button,
  VStack,
  Text,
  useToast,
  Spinner,
  HStack,
} from "@chakra-ui/react";
import { apiPost } from "@/lib/api/api";
import { t } from "@/i18n/i18n";

export function PdfUploader({
  onData,
  isDisabled = false,
}: {
  onData: (rows: any[]) => void;
  isDisabled?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const toast = useToast();

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError("");

    const toastId = toast({
      title: t("import.processing", { type: "PDF" }),
      status: "loading",
      duration: null,
    });

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      // ⭐ Gebruik API-client (apiPost ondersteunt FormData)
      const data = await apiPost<{ rows: any[] }>("/ai/pdf-extract", formData);

      toast.update(toastId, {
        title: t("import.loaded", { type: "PDF" }),
        status: "success",
        duration: 2000,
      });

      setLoading(false);
      onData(data.rows);
    } catch (e) {
      console.error(e);

      toast.update(toastId, {
        title: t("import.readFailed", { type: "PDF" }),
        status: "error",
        duration: 3000,
      });

      setLoading(false);
      setError(t("import.readFailed", { type: "PDF" }));
    }
  }

  return (
    <VStack align="start" spacing={3}>
      <Button
        as="label"
        htmlFor="pdf-input"
        colorScheme="blue"
        isDisabled={loading || isDisabled}
      >
        {loading ? (
          <HStack>
            <Spinner size="sm" />
            <Text>{t("common.busy")}</Text>
          </HStack>
        ) : (
          t("import.select", { type: "PDF" })
        )}
      </Button>

      <input
        id="pdf-input"
        type="file"
        accept=".pdf"
        disabled={isDisabled}
        onChange={handleFile}
        style={{ display: "none" }}
      />

      {error && (
        <Text fontSize="sm" color="red.500">
          {error}
        </Text>
      )}
    </VStack>
  );
}
