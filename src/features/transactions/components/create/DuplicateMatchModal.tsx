import {
  Box,
  Button,
  Divider,
  HStack,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  VStack,
} from "@chakra-ui/react";
import { t, formatDate, formatNumber } from "@/i18n/i18n";
import { merchantName } from "@/i18n/names";

type Props = {
  isOpen: boolean;
  duplicate: {
    id: number;
    date: string;
    merchant: string;
    amount: number;
  } | null;
  isLoading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function DuplicateMatchModal({
  isOpen,
  duplicate,
  isLoading,
  onConfirm,
  onCancel,
}: Props) {
  if (!duplicate) return null;

  return (
    <Modal isOpen={isOpen} onClose={onCancel} isCentered>
      <ModalOverlay />
      <ModalContent bg="gray.800" color="white">
        <ModalHeader>{t("txForm.matchFound")}</ModalHeader>

        <ModalBody>
          <VStack align="start" spacing={4}>
            <Text>{t("txForm.matchText")}</Text>

            <Divider />

            <Box bg="gray.900" p={4} borderRadius="md" w="100%">
              <VStack align="start" spacing={2}>
                <Text fontWeight="bold">{t("txForm.existing")}:</Text>
                <Text fontSize="sm">📅 {formatDate(duplicate.date)}</Text>
                <Text fontSize="sm">🏪 {merchantName(duplicate.merchant)}</Text>
                <Text fontSize="sm" fontWeight="bold" color="green.300">
                  💰 € {formatNumber(duplicate.amount)}
                </Text>
              </VStack>
            </Box>

            <Divider />

            <Text fontSize="sm" color="gray.400">
              {t("txForm.matchHint")}
            </Text>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <HStack spacing={3}>
            <Button variant="ghost" onClick={onCancel}>
              {t("common.cancel")}
            </Button>
            <Button
              colorScheme="green"
              onClick={onConfirm}
              isLoading={isLoading}
            >
              {t("txForm.yesLink")}
            </Button>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
