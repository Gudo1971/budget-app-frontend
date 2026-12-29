import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Input,
  VStack,
  Text,
  Heading,
  FormControl,
  FormLabel,
  Select,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import { categoryName } from "@/i18n/names";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUser } from "../../../../context/UserContext";

type Category = {
  id: number;
  name: string;
};

const schema = z.object({
  amount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Voer een geldig positief getal in",
  }),
  description: z.string().min(1, "Omschrijving is verplicht"),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Ongeldige datum",
  }),
  category_id: z.string().min(1, "Kies een categorie"),
});

type FormData = z.infer<typeof schema>;

export function TransactionForm() {
  const { id: userId } = useUser();
  const [categories, setCategories] = useState<Category[]>([]);

  // ⭐ Load categories from backend (NO localhost)
  useEffect(() => {
    const fetchCategories = async () => {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/categories?userId=${userId}`,
      );
      const data = await res.json();
      setCategories(data);
    };

    fetchCategories();
  }, [userId]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  // ⭐ Submit to backend (NO localhost)
  const onSubmit = async (data: FormData) => {
    await fetch(`${import.meta.env.VITE_API_URL}/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Number(data.amount),
        description: data.description,
        date: data.date,
        category_id: Number(data.category_id),
        subcategory_id: null,
        userId,
      }),
    });

    reset();
    alert("Transactie toegevoegd!");
  };

  return (
    <Box bg="white" p={6} borderRadius="md" boxShadow="sm" mt={8}>
      <Heading size="md" mb={4}>
        Handmatig transactie toevoegen
      </Heading>

      <form onSubmit={handleSubmit(onSubmit)}>
        <VStack gap={4} align="stretch">
          <FormControl isInvalid={!!errors.amount}>
            <FormLabel>Bedrag</FormLabel>
            <Input type="number" step="0.01" {...register("amount")} />
            {errors.amount && (
              <Text color="red.500">{errors.amount.message}</Text>
            )}
          </FormControl>

          <FormControl isInvalid={!!errors.description}>
            <FormLabel>Omschrijving</FormLabel>
            <Input {...register("description")} />
            {errors.description && (
              <Text color="red.500">{errors.description.message}</Text>
            )}
          </FormControl>

          <FormControl isInvalid={!!errors.date}>
            <FormLabel>Datum</FormLabel>
            <Input type="date" {...register("date")} />
            {errors.date && <Text color="red.500">{errors.date.message}</Text>}
          </FormControl>

          <FormControl isInvalid={!!errors.category_id}>
            <FormLabel>Categorie</FormLabel>
            <Select
              placeholder="Kies een categorie"
              {...register("category_id")}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {categoryName(cat.name)}
                </option>
              ))}
            </Select>
            {errors.category_id && (
              <Text color="red.500">{errors.category_id.message}</Text>
            )}
          </FormControl>

          <Button type="submit" colorScheme="teal" isLoading={isSubmitting}>
            Voeg transactie toe
          </Button>
        </VStack>
      </form>
    </Box>
  );
}
