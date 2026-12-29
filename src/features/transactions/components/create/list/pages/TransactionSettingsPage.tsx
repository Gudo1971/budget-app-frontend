import { PageLayout } from "@/components/layout/PageLayout";
import { SettingsEngine } from "@/features/settings-enigine/SettingsEngine";
import { transactionSettingsConfig } from "@/features/settings-enigine/config/transactionSettingsConfig";
import { t } from "@/i18n/i18n";

export default function TransactionSettingsPage() {
  return (
    <PageLayout title={t("tx.settingsTitle")}>
      <SettingsEngine config={transactionSettingsConfig} />
    </PageLayout>
  );
}
