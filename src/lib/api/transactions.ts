import { apiPatch } from "@/lib/api/api";

export async function updateTransactionCategory(
  id: number,
  categoryId: number,
) {
  return apiPatch<{ success: boolean; merchantMemoryUpdated: boolean }>(
    `/transactions/${id}`,
    {
      category_id: categoryId,
      remember_merchant: true,
    },
  );
}
