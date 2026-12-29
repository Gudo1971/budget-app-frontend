import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { categoryName } from "@/i18n/names";
import { t, formatNumber } from "@/i18n/i18n";

type Suggestion = {
  id: number;
  name: string;
  color: string;
  subBudgetId?: number;
  amount: number;
};

type SubBudgetSuggestionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  suggestions: Suggestion[];
  allocated: number;
  monthBudget: number;
  onApply: (
    items: { subBudgetId?: number; category_id: number; amount: number }[],
  ) => Promise<void>;
};

export function SubBudgetSuggestionModal({
  isOpen,
  onClose,
  suggestions: missing,
  allocated,
  monthBudget,
  onApply,
}: SubBudgetSuggestionModalProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [selected, setSelected] = useState<number[]>([]);
  const [edited, setEdited] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const amountOf = (s: Suggestion) =>
    Math.max(0, Number(edited[s.id] ?? s.amount) || 0);

  const chosen = missing.filter((s) => selected.includes(s.id));
  const chosenTotal = chosen.reduce((sum, s) => sum + amountOf(s), 0);
  const total = Math.round((allocated + chosenTotal) * 100) / 100;
  const overBudget = chosenTotal > 0 && total > monthBudget;
  const disabled = chosen.length === 0 || overBudget || saving;

  function selectAll() {
    setSelected(missing.map((c) => c.id));
  }

  function deselectAll() {
    setSelected([]);
  }

  function toggle(id: number) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleConfirm() {
    setSaving(true);
    setFailed(false);
    try {
      await onApply(
        chosen.map((s) => ({
          subBudgetId: s.subBudgetId,
          category_id: s.id,
          amount: amountOf(s),
        })),
      );
      setSelected([]);
      setEdited({});
      onClose();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  if (!mounted || !isOpen) {
    return null;
  }

  return createPortal(
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        backgroundColor: "rgba(0, 0, 0, 0.75)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: "500px",
          width: "90%",
          backgroundColor: "#1a202c",
          border: "1px solid #2d3748",
          borderRadius: "12px",
          padding: "24px",
          boxShadow:
            "0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.4)",
        }}
      >
        <h2
          style={{
            fontSize: "18px",
            fontWeight: "600",
            color: "#f1f5f9",
            marginBottom: "16px",
          }}
        >
          {t("budget.smartSuggestions")}
        </h2>

        {missing.length === 0 && (
          <p style={{ color: "#a0aec0", fontSize: "14px" }}>
            {t("budget.noSuggestions")}
          </p>
        )}

        {missing.length > 0 && (
          <>
            <p
              style={{
                color: "#a0aec0",
                fontSize: "13px",
                marginBottom: "12px",
              }}
            >
              {t("budget.suggestionFromPrevious")}
            </p>

            {/* HEADER */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <p style={{ color: "#a0aec0", fontSize: "14px" }}>
                {t("common.selectedOf", {
                  count: chosen.length,
                  total: missing.length,
                })}
              </p>

              <div style={{ display: "flex", gap: "8px" }}>
                {/* SELECT ALL */}
                <button
                  onClick={selectAll}
                  style={{
                    padding: "6px 12px",
                    fontSize: "12px",
                    borderRadius: "6px",
                    backgroundColor: "#1e293b",
                    color: "#e2e8f0",
                    border: "1px solid #2EE9D1",
                    cursor: "pointer",
                    fontWeight: "500",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#334155")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "#1e293b")
                  }
                >
                  {t("common.selectAll")}
                </button>

                {/* DESELECT ALL */}
                <button
                  onClick={deselectAll}
                  style={{
                    padding: "6px 12px",
                    fontSize: "12px",
                    borderRadius: "6px",
                    backgroundColor: "#1e293b",
                    color: "#e2e8f0",
                    border: "1px solid #2EE9D1",
                    cursor: "pointer",
                    fontWeight: "500",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#334155")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "#1e293b")
                  }
                >
                  {t("common.deselectAll")}
                </button>
              </div>
            </div>

            {/* LIST */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                maxHeight: "256px",
                overflowY: "auto",
                paddingRight: "4px",
              }}
            >
              {missing.map((cat) => (
                <label
                  key={cat.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "8px",
                    borderRadius: "6px",
                    cursor: "pointer",
                    backgroundColor: "transparent",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#2d3748")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(cat.id)}
                    onChange={() => toggle(cat.id)}
                    style={{
                      width: "16px",
                      height: "16px",
                      accentColor: "#2EE9D1", // AQUA
                      cursor: "pointer",
                    }}
                  />

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <div
                      style={{
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        backgroundColor: cat.color,
                      }}
                    />
                    <span style={{ color: "#e2e8f0", fontSize: "14px" }}>
                      {categoryName(cat.name)}
                    </span>
                  </div>

                  <span
                    style={{
                      marginLeft: "auto",
                      color: "#a0aec0",
                      fontSize: "14px",
                    }}
                  >
                    €
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label={categoryName(cat.name)}
                    value={edited[cat.id] ?? cat.amount}
                    onChange={(e) => {
                      setEdited((prev) => ({
                        ...prev,
                        [cat.id]: e.target.value,
                      }));
                      if (!selected.includes(cat.id)) toggle(cat.id);
                    }}
                    style={{
                      width: "96px",
                      padding: "4px 8px",
                      borderRadius: "6px",
                      backgroundColor: "#0f172a",
                      color: "#e2e8f0",
                      border: "1px solid #2d3748",
                      textAlign: "right",
                    }}
                  />
                </label>
              ))}
            </div>

            <p
              role="status"
              style={{
                marginTop: "12px",
                fontSize: "14px",
                color: overBudget || failed ? "#fc8181" : "#a0aec0",
              }}
            >
              {t(
                overBudget
                  ? "budget.suggestionOverBudget"
                  : "budget.suggestionTotal",
                {
                  total: formatNumber(total),
                  budget: formatNumber(monthBudget),
                },
              )}
              {failed && ` ${t("budget.suggestionFailed")}`}
            </p>
          </>
        )}

        {/* FOOTER */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "24px",
          }}
        >
          {/* CLOSE BUTTON */}
          <button
            onClick={onClose}
            style={{
              padding: "10px 16px",
              borderRadius: "6px",
              backgroundColor: "#1e293b",
              color: "#e2e8f0",
              border: "1px solid #2EE9D1",
              cursor: "pointer",
              fontWeight: "500",
              fontSize: "14px",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#334155")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "#1e293b")
            }
          >
            {t("common.close")}
          </button>

          {/* CONFIRM BUTTON */}
          {missing.length > 0 && (
            <button
              onClick={handleConfirm}
              disabled={disabled}
              style={{
                padding: "10px 16px",
                borderRadius: "6px",
                backgroundColor: "#2EE9D1", // AQUA
                color: "#0A0F1A",
                border: "1px solid #00C4E6",
                cursor: disabled ? "not-allowed" : "pointer",
                fontWeight: "600",
                fontSize: "14px",
                opacity: disabled ? 0.4 : 1,
              }}
              onMouseEnter={(e) => {
                if (!disabled) {
                  e.currentTarget.style.backgroundColor = "#5FF3E0"; // lighter aqua
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#2EE9D1";
              }}
            >
              {chosen.length > 0
                ? `${chosen.length} ${t("budget.applySuggestions")}`
                : t("budget.applySuggestions")}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
