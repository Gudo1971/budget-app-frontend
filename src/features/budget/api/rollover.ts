import { responseMessage } from "@/i18n/serverMessages";

export async function rolloverBudget(month: string) {
  const res = await fetch(
    `${import.meta.env.VITE_API_URL}/budget/rollover/${month}`,
    {
      method: "POST",
    },
  );

  if (!res.ok) {
    throw new Error(await responseMessage(res));
  }

  return res.json();
}
