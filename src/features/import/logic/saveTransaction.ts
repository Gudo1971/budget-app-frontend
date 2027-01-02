import { t } from "@/i18n/i18n";
import { responseMessage } from "@/i18n/serverMessages";

type ImportTransaction = {
  amount: number;
  date?: string;
  merchant: string;
  description?: string;
  category?: string;
  subcategory?: string;
};

type SaveTransactionResult = {
  success: boolean;
  data?: { duplicate?: boolean; ignored?: boolean } | null;
  error?: string | null;
};

export async function saveTransaction(tx: ImportTransaction) {
  const payload = {
    amount: tx.amount,
    date: tx.date ?? "",
    merchant: tx.merchant,
    source: "csv",
    description: tx.description ?? tx.merchant,
    category: tx.category ?? "Overige",
    subcategory: tx.subcategory ?? "",
    receiptId: null,
    userId: "demo-user",
  };

  const res = await fetch(`${import.meta.env.VITE_API_URL}/transactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(
      `${t("import.saveTxFailed")}: ${await responseMessage(res)}`,
    );
  }

  const result: SaveTransactionResult = await res.json();
  if (!result.success || !result.data) {
    throw new Error(t("import.saveTxFailed"));
  }
  return result;
}

export async function saveTransactions(
  transactions: ImportTransaction[],
  onProcessed: (result: SaveTransactionResult) => void,
) {
  for (const transaction of transactions) {
    const result = await saveTransaction(transaction);
    onProcessed(result);
  }
}
