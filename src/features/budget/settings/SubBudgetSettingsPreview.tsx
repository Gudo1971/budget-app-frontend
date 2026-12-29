import { useState, useMemo, useEffect } from "react";
import { SubBudgetList } from "../components/SubBudgetList";
import { SubBudgetModal } from "../components/SubBudgetModal";
import { useSubBudgets } from "../hooks/useSubBudgets";
import { useBudget } from "../hooks/useBudget";
import { SubBudget } from "../types/SubBudget";
import { useTransactions } from "@/hooks/useTransactions";
import { SubBudgetSuggestionModal } from "./components/SubBudgetSuggestionModal";
import { CATEGORY_MAP } from "@/features/categories/constants";
import { updateTransactionCategory } from "@/lib/api/transactions";
import { MoveTransactionModal } from "../components/MoveTransactions/MoveTransactionModal";
import { t } from "@/i18n/i18n";

// ⭐ FIX: helper zodat CATEGORY_MAP (string) → { id, name, color }
function getCategoryMeta(id: number) {
  const name = CATEGORY_MAP[id] ?? `${t("transaction.category")} ${id}`;

  const colors = [
    "#5FFFD4",
    "#FF6B6B",
    "#FFD93D",
    "#6C63FF",
    "#4ECDC4",
    "#FF9F1C",
    "#2EC4B6",
    "#E71D36",
    "#9B5DE5",
    "#00BBF9",
    "#00F5D4",
    "#F15BB5",
    "#FEE440",
  ];

  const color = colors[(id - 1) % colors.length];

  return { id, name, color };
}

export function SubBudgetSettingsPreview({ month }: { month?: string }) {
  if (!month) {
    console.error("❌ SubBudgetSettingsPreview: month is missing!");
    return null;
  }

  const effectiveMonth = month;

  const [showSuggestion, setShowSuggestion] = useState(false);
  const [hasSeenSuggestion, setHasSeenSuggestion] = useState(false);

  const {
    data: subBudgets,
    add,
    update,
    remove,
    refetch,
  } = useSubBudgets(effectiveMonth);

  // ⭐ Calculate from/to for the month
  const [year, monthNumber] = effectiveMonth.split("-").map(Number);
  const previousMonth =
    monthNumber === 1
      ? `${year - 1}-12`
      : `${year}-${String(monthNumber - 1).padStart(2, "0")}`;
  const { data: previousSubBudgets } = useSubBudgets(previousMonth);
  const { budget } = useBudget(effectiveMonth);
  const lastDay = new Date(year, monthNumber, 0).getDate();
  const from = `${effectiveMonth}-01`;
  const to = `${effectiveMonth}-${lastDay}`;

  const { data: transactions, refetch: refetchTransactions } = useTransactions(
    effectiveMonth,
    from,
    to,
  );

  const [selected, setSelected] = useState<SubBudget | null>(null);
  const [isModalOpen, setModalOpen] = useState(false);

  const [moveTx, setMoveTx] = useState<any | null>(null);
  const [isMoveOpen, setMoveOpen] = useState(false);

  function openModal(item: SubBudget | null) {
    setSelected(item);
    setModalOpen(true);
  }

  // ⭐ Filter transacties op maand
  const monthFiltered = useMemo(() => {
    if (!transactions) return [];
    return transactions.filter((tx) => tx.date?.startsWith(effectiveMonth));
  }, [transactions, effectiveMonth]);

  // ⭐ Grouping (alleen expenses, amounts positief)
  const grouped = useMemo(() => {
    if (!monthFiltered) return [];

    const map: Record<
      number,
      { category_id: number; spent: number; transactions: any[] }
    > = {};

    for (const tx of monthFiltered) {
      if (tx.category_id == null) continue;

      // ⬅️ FIX: inkomen nooit tonen als categorie
      if (tx.category_id === 12) continue;

      if (tx.amount >= 0) continue;

      const positiveAmount = Math.abs(tx.amount);

      if (!map[tx.category_id]) {
        map[tx.category_id] = {
          category_id: tx.category_id,
          spent: 0,
          transactions: [],
        };
      }

      map[tx.category_id].spent += positiveAmount;

      map[tx.category_id].transactions.push({
        ...tx,
        amount: positiveAmount,
      });
    }

    return Object.values(map);
  }, [monthFiltered]);

  // ⭐ Enriched subbudgets (met echte naam + kleur)
  const enriched = useMemo(() => {
    if (!subBudgets) return [];

    return subBudgets.map((sb) => {
      const g = grouped.find((g) => g.category_id === sb.category_id);
      const cat = getCategoryMeta(sb.category_id);

      return {
        ...sb,
        spent: g?.spent ?? 0,
        transactions: g?.transactions ?? [],
        categoryName: cat.name,
        categoryColor: cat.color,
      };
    });
  }, [subBudgets, grouped]);

  // ⭐ Slimme suggesties: bedrag van het subbudget van de vorige maand, anders €0
  const suggestions = useMemo(() => {
    const previous = new Map(
      previousSubBudgets
        .filter((sb) => sb.month === previousMonth)
        .map((sb) => [sb.category_id, Number(sb.amount)]),
    );

    const ids = new Set([
      ...grouped.map((g) => g.category_id),
      ...[...previous].filter(([, amount]) => amount > 0).map(([id]) => id),
      ...subBudgets.map((sb) => sb.category_id),
    ]);
    ids.delete(12); // geen inkomen

    return [...ids].flatMap((id) => {
      const existing = subBudgets.find((sb) => sb.category_id === id);
      // Ingevulde bedragen blijven ongemoeid
      if (existing && Number(existing.amount) > 0) return [];

      return [
        {
          ...getCategoryMeta(id),
          subBudgetId: existing?.id,
          amount: previous.get(id) ?? 0,
        },
      ];
    });
  }, [grouped, subBudgets, previousSubBudgets, previousMonth]);

  // ⭐ Automatisch tonen bij eerste keer (optie C)
  useEffect(() => {
    const hasSomethingNew = suggestions.some(
      (s) => s.subBudgetId === undefined || s.amount > 0,
    );

    // toon modal alleen als er iets te tonen is
    if (hasSomethingNew && !hasSeenSuggestion) {
      setShowSuggestion(true);
      setHasSeenSuggestion(true);
    }
  }, [suggestions, hasSeenSuggestion]);

  async function refetchAll() {
    await Promise.all([
      refetch(), // subbudgets
      refetchTransactions(), // transactions
    ]);
  }

  async function moveTransaction(id: number, newCategoryId: number) {
    await updateTransactionCategory(id, newCategoryId);

    await refetchAll();
  }

  return (
    <>
      {/* Slim voorstel knop */}
      <button
        onClick={() => setShowSuggestion(true)}
        className="mb-3 px-3 py-1.5 text-sm rounded-md bg-slate-800 text-slate-200 border border-slate-700"
      >
        {t("budget.viewSuggestion")}
      </button>

      <SubBudgetList
        data={enriched}
        onAdd={() => openModal(null)}
        onEdit={(item) => openModal(item)}
        onDelete={async (id) => {
          await remove(id);
          await refetchAll();
        }}
        refetchAll={refetchAll}
        onMoveTransaction={(tx) => {
          setMoveTx(tx);
          setMoveOpen(true);
        }}
      />

      {isModalOpen && (
        <SubBudgetModal
          isOpen={isModalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={async (data) => {
            if (selected) {
              await update(selected.id, data);
            } else {
              await add(data);
            }
            await refetch();
            setModalOpen(false);
          }}
          initial={selected}
        />
      )}

      {/* Slim voorstel modal */}
      <SubBudgetSuggestionModal
        isOpen={showSuggestion}
        onClose={() => setShowSuggestion(false)}
        suggestions={suggestions}
        allocated={subBudgets.reduce((sum, sb) => sum + Number(sb.amount), 0)}
        monthBudget={Number(budget?.total_budget ?? 0)}
        onApply={async (items) => {
          for (const { subBudgetId, ...item } of items) {
            const payload = { ...item, month: effectiveMonth };
            if (subBudgetId === undefined) await add(payload);
            else if (item.amount > 0) await update(subBudgetId, payload);
          }
          await refetch();
        }}
      />

      <MoveTransactionModal
        isOpen={isMoveOpen}
        onClose={() => setMoveOpen(false)}
        transaction={moveTx}
        subBudgets={subBudgets ?? []}
        onMove={async (newCat: number) => {
          if (!moveTx) return;
          await moveTransaction(moveTx.id, newCat);
          setMoveOpen(false);
        }}
      />
    </>
  );
}
