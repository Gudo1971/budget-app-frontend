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
import type { Category } from "@/features/categories/types/Category";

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
      setError("De categorie kon niet worden opgeslagen. Probeer het opnieuw.");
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
          ? "De categorie is aangemaakt, maar niet gekoppeld. Kies de nieuwe categorie om opnieuw te proberen."
          : "De categorie kon niet worden aangemaakt. Probeer het opnieuw.",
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
          Categoriseer {merchant ? `– ${merchant}` : ""}
        </ModalHeader>
        <ModalCloseButton isDisabled={isSaving} />

        <ModalBody>
          <VStack align="stretch" spacing={4}>
            <Text fontSize="sm" color="gray.500">
              Kies een categorie
            </Text>

            {categoriesLoading && (
              <Text role="status" fontSize="sm">
                Categorieën laden...
              </Text>
            )}

            {categoriesError && (
              <Box>
                <Text role="alert" color="red.400" fontSize="sm">
                  Categorieën konden niet worden geladen.
                </Text>
                <Button
                  size="sm"
                  mt={2}
                  onClick={() => void onRetryCategories()}
                  isLoading={categoriesLoading}
                  isDisabled={isSaving}
                >
                  Opnieuw laden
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
                  {cat.name}
                </Button>
              ))}
            </VStack>

            <Divider />

            {/* ⭐ Nieuwe categorie aanmaken */}
            <Box>
              <Text fontSize="sm" mb={2}>
                Nieuwe categorie
              </Text>

              <HStack>
                <Input
                  placeholder="Naam categorie"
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
                  Voeg toe
                </Button>
              </HStack>
            </Box>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <Button onClick={onClose} variant="ghost" isDisabled={isSaving}>
            Sluiten
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
