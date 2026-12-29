import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Button,
  VStack,
  HStack,
  Text,
  Input,
  Divider,
  Box,
} from "@chakra-ui/react";

import { useEffect, useState } from "react";
import { categoryName, merchantName } from "@/i18n/names";
import type { Category } from "@/features/categories/types/Category";
import { t } from "@/i18n/i18n";

export function CategorySelectModal({
  isOpen,
  onClose,
  merchant,
  categories,
  categoriesLoading,
  categoriesError,
  onRetryCategories,
  onSelectCategory,
  onCreateCategory,
}: {
  isOpen: boolean;
  onClose: () => void;
  merchant: string | null;
  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  onRetryCategories: () => Promise<void>;
  onSelectCategory: (categoryId: number) => Promise<void>;
  onCreateCategory: (name: string) => Promise<Category>;
}) {
  const [newCategory, setNewCategory] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setNewCategory("");
      setError("");
    }
  }, [isOpen]);

  const handleSelect = async (categoryId: number) => {
    setIsSaving(true);
    setError("");
    try {
      await onSelectCategory(categoryId);
    } catch (err) {
      console.error("Categorie opslaan mislukt:", err);
      setError(t("category.saveError"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreate = async () => {
    if (!newCategory.trim()) return;

    setIsSaving(true);
    setIsCreating(true);
    setError("");
    let created = false;
    try {
      const category = await onCreateCategory(newCategory.trim());
      created = true;
      setNewCategory("");
      await onSelectCategory(category.id);
    } catch (err) {
      console.error("Categorie aanmaken of koppelen mislukt:", err);
      setError(
        created
          ? t("category.createdNotLinked")
          : t("category.createError"),
      );
    } finally {
      setIsCreating(false);
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      closeOnOverlayClick={!isSaving}
      closeOnEsc={!isSaving}
      size="md"
      isCentered
    >
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          {t("category.categorize")} {merchant ? `– ${merchantName(merchant)}` : ""}
        </ModalHeader>
        <ModalCloseButton isDisabled={isSaving} />

        <ModalBody>
          <VStack align="stretch" spacing={4}>
            <Text fontSize="sm" color="gray.500">
              {t("category.choose")}
            </Text>

            {categoriesLoading && (
              <Text role="status" fontSize="sm">
                {t("category.loading")}
              </Text>
            )}

            {categoriesError && (
              <Box>
                <Text role="alert" color="red.400" fontSize="sm">
                  {t("category.loadError")}
                </Text>
                <Button
                  size="sm"
                  mt={2}
                  onClick={() => void onRetryCategories()}
                  isLoading={categoriesLoading}
                  isDisabled={isSaving}
                >
                  {t("common.reload")}
                </Button>
              </Box>
            )}

            {error && (
              <Text role="alert" color="red.400" fontSize="sm">
                {error}
              </Text>
            )}

            {/* ⭐ Lijst met categorieën */}
            <VStack align="stretch" spacing={2}>
              {categories.map((cat) => (
                <Button
                  key={cat.id}
                  variant="outline"
                  justifyContent="flex-start"
                  isDisabled={isSaving}
                  onClick={() => void handleSelect(cat.id)}
                >
                  {categoryName(cat.name)}
                </Button>
              ))}
            </VStack>

            <Divider />

            {/* ⭐ Nieuwe categorie aanmaken */}
            <Box>
              <Text fontSize="sm" mb={2}>
                {t("category.new")}
              </Text>

              <HStack>
                <Input
                  placeholder={t("category.name")}
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  isDisabled={isSaving}
                />
                <Button
                  onClick={() => void handleCreate()}
                  colorScheme="blue"
                  isLoading={isCreating}
                  isDisabled={isSaving || !newCategory.trim()}
                >
                  {t("common.add")}
                </Button>
              </HStack>
            </Box>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <Button onClick={onClose} variant="ghost" isDisabled={isSaving}>
            {t("common.close")}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
