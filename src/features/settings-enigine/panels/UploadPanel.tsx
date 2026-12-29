import { useState } from "react";
import {
  Box,
  Button,
  Text,
  VStack,
  HStack,
  IconButton,
  Progress,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useReceiptStore } from "../../../stores/receiptStore";
import { t } from "@/i18n/i18n";

type UploadingFile = {
  file: File;
  progress: number;
  status: "pending" | "uploading" | "done" | "error";
};

export function UploadPanel({
  transactionId,
  closePreview,
}: {
  transactionId?: number;
  closePreview?: () => void;
}) {
  const [files, setFiles] = useState<UploadingFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const setReceipts = useReceiptStore((s) => s.setReceipts);

  const toast = useToast();
  const navigate = useNavigate();

  const addFiles = (incoming: File[]) => {
    setFiles((prev) => {
      const existingNames = new Set(prev.map((f) => f.file.name));
      const filtered = incoming
        .filter((f) => !existingNames.has(f.name))
        .map((f) => ({
          file: f,
          progress: 0,
          status: "pending" as const,
        }));

      return [...prev, ...filtered];
    });
  };

  const removeFile = (name: string) => {
    setFiles((prev) => prev.filter((f) => f.file.name !== name));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setIsUploading(true);

    const uploadedReceipts: any[] = [];

    for (const f of files) {
      const formData = new FormData();
      formData.append("file", f.file);

      if (transactionId) {
        formData.append("transactionId", String(transactionId));
      }

      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/receipts/upload/smart`,
        {
          method: "POST",
          body: formData,
        },
      );

      if (!res.ok) {
        toast({
          title: t("receipt.uploadFailed"),
          description: t("receipt.uploadFailedFile", { name: f.file.name }),
          status: "error",
        });
        continue;
      }

      const data = await res.json();

      // ⭐⭐⭐ KOPPEL-FLOW
      if (transactionId) {
        toast({
          title: t("receipt.linkedTitle"),
          description: t("receipt.linkedText"),
          status: "success",
        });

        closePreview?.();
        setIsUploading(false);
        setFiles([]);
        return;
      }

      // --- DUPLICATE ---
      if (data.action === "duplicate") {
        toast({
          title: t("receipt.duplicate"),
          description: data.summary,
          status: "info",
        });

        uploadedReceipts.push({
          id: data.duplicate.receiptId,
          thumbnailUrl: `${import.meta.env.VITE_API_URL}/receipts/${data.duplicate.receiptId}/file`,
          date: data.duplicate.date ?? null,
        });

        continue;
      }

      // --- CREATED ---
      if (data.action === "created") {
        const r = data.receipt;

        uploadedReceipts.push({
          id: r.id,
          thumbnailUrl: `${import.meta.env.VITE_API_URL}/receipts/${r.id}/file`,
          date: r.uploaded_at,
        });

        continue;
      }
    }

    setIsUploading(false);

    // Update global store
    setReceipts(uploadedReceipts);

    // UX: bij 1 upload → direct naar detail
    if (uploadedReceipts.length === 1) {
      navigate(`/app/receipts`, {
        state: {
          autoAnalyze: true,
          receiptId: uploadedReceipts[0].id,
        },
      });
    } else {
      navigate("/app/receipts");
    }

    setFiles([]);
  };

  const dropzoneBg = useColorModeValue("gray.50", "gray.800");
  const itemBg = useColorModeValue("gray.100", "gray.700");

  return (
    <VStack align="stretch" spacing={4}>
      <Box
        border="2px dashed"
        borderColor={useColorModeValue("blue.300", "blue.500")}
        borderRadius="md"
        p={6}
        textAlign="center"
        bg={dropzoneBg}
        onDrop={(e) => {
          e.preventDefault();
          const dropped = Array.from(e.dataTransfer.files);
          addFiles(dropped);
        }}
        onDragOver={(e) => e.preventDefault()}
        cursor="pointer"
      >
        <Text mb={1}>{t("receipt.dropHere")}</Text>

        <Text fontSize="sm" opacity={0.7}>
          {t("receipt.or")}{" "}
          <Button
            variant="link"
            size="sm"
            color={useColorModeValue("blue.600", "blue.300")}
            onClick={() =>
              document.getElementById("receipt-upload-input")?.click()
            }
          >
            {t("receipt.clickHere")}
          </Button>{" "}
          {t("receipt.toSelect")}
        </Text>

        <input
          type="file"
          multiple
          style={{ display: "none" }}
          id="receipt-upload-input"
          onChange={(e) => {
            if (e.target.files) addFiles(Array.from(e.target.files));
          }}
        />
      </Box>

      {files.length > 0 && (
        <Box>
          <HStack justify="space-between" mb={2}>
            <Text fontWeight="bold">{t("receipt.selectedFiles")}:</Text>

            <Button
              size="sm"
              colorScheme="blue"
              onClick={handleUpload}
              isDisabled={isUploading}
              isLoading={isUploading}
            >
              {t("receipt.uploadButton")}
            </Button>
          </HStack>

          <VStack align="stretch" spacing={2}>
            {files.map((f) => {
              const previewUrl = URL.createObjectURL(f.file);

              return (
                <Box key={f.file.name} p={2} borderRadius="md" bg={itemBg}>
                  <HStack justify="space-between">
                    <HStack spacing={3}>
                      <Box
                        boxSize="48px"
                        borderRadius="md"
                        overflow="hidden"
                        bg="blackAlpha.200"
                      >
                        <img
                          src={previewUrl}
                          alt={f.file.name}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </Box>

                      <Text fontSize="sm" noOfLines={1} maxW="150px">
                        {f.file.name}
                      </Text>
                    </HStack>

                    <IconButton
                      aria-label={t("receipt.removeFile")}
                      icon={<FiX />}
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFile(f.file.name)}
                      isDisabled={isUploading}
                    />
                  </HStack>

                  {f.status !== "pending" && (
                    <Progress
                      mt={2}
                      size="xs"
                      value={f.progress}
                      colorScheme={
                        f.status === "error"
                          ? "red"
                          : f.status === "done"
                            ? "green"
                            : "blue"
                      }
                    />
                  )}
                </Box>
              );
            })}
          </VStack>
        </Box>
      )}
    </VStack>
  );
}
