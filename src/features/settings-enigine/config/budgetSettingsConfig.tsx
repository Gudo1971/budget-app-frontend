import { HeaderIconButton } from "@/components/icons/HeaderIconButton";
import { FiList } from "react-icons/fi";
import { SubBudgetSettingsPreview } from "@/features/budget/settings/SubBudgetSettingsPreview";
import { t } from "@/i18n/i18n";

export const budgetSettingsConfig = [
  {
    key: "subbudgets",
    get label() {
      return t("budget.subBudgets");
    },

    preview: (props: { month?: string }) => (
      <SubBudgetSettingsPreview {...props} />
    ),

    actions: ({
      openPreviewFor,
    }: {
      openPreviewFor: (key: string) => void;
    }) => (
      <HeaderIconButton
        label={t("budget.manageSubBudgets")}
        icon={<FiList />}
        onClick={() => openPreviewFor("subbudgets")}
      />
    ),
  },
];
