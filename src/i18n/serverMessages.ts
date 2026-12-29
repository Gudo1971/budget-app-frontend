import { getLang, t } from "./i18n";

// Backend messages that can reach the user, translated by their exact text.
const messages: Record<string, { nl: string; en: string }> = {
  "Sub-budget allocations exceed the monthly budget or no budget exists": {
    nl: "De subbudgetten zijn hoger dan het maandbudget, of er is nog geen budget ingesteld",
    en: "The category budgets exceed the monthly budget, or no budget has been set",
  },
  "Het bedrag is hoger dan wat er van deze maand over is": {
    nl: "Het bedrag is hoger dan wat er van deze maand over is",
    en: "The amount is higher than what is left of this month",
  },
  "No remaining budget to roll over": {
    nl: "Er is geen resterend budget om mee te nemen",
    en: "There is no remaining budget to carry over",
  },
  "Budget not found": { nl: "Budget niet gevonden", en: "Budget not found" },
  "Sub-budget not found": {
    nl: "Subbudget niet gevonden",
    en: "Category budget not found",
  },
  "Transaction not found": {
    nl: "Transactie niet gevonden",
    en: "Transaction not found",
  },
  "Transaction already has a linked receipt": {
    nl: "Aan deze transactie is al een bon gekoppeld",
    en: "This transaction already has a linked receipt",
  },
  "Category not found for user": {
    nl: "Categorie niet gevonden",
    en: "Category not found",
  },
  "Receipt not found": { nl: "Bon niet gevonden", en: "Receipt not found" },
  "File not found": { nl: "Bestand niet gevonden", en: "File not found" },
  "Receipt has no merchant or total. AI analysis may have failed.": {
    nl: "De bon heeft geen winkel of totaalbedrag. De AI-analyse is mogelijk mislukt.",
    en: "The receipt has no merchant or total. The AI analysis may have failed.",
  },
  "Extraction failed": {
    nl: "De bon kon niet worden uitgelezen",
    en: "The receipt could not be read",
  },
};

export function serverMessage(message: unknown, status: number): string {
  const known = typeof message === "string" ? messages[message] : undefined;
  return known ? known[getLang()] : t("common.requestFailed", { status });
}

export async function responseMessage(response: Response): Promise<string> {
  const body = await response.json().catch(() => null);
  return serverMessage(body?.error, response.status);
}
