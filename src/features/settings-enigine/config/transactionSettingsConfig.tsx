import { HeaderIconButton } from "@/components/icons/HeaderIconButton";
import { FiUpload, FiFileText, FiFilePlus } from "react-icons/fi";

import { CsvPanel } from "@/features/import/panels/CsvPanel";
import { PdfPanel } from "../../import/panels/PdfPanel";
import { UploadPanel } from "../panels/UploadPanel";
import { t } from "@/i18n/i18n";

export const transactionSettingsConfig = [
  {
    key: "csv",
    get label() {
      return t("import.csv");
    },
    preview: CsvPanel,
    actions: ({ openPreviewFor }: any) => (
      <HeaderIconButton
        label={t("import.csv")}
        icon={<FiUpload />}
        onClick={() => openPreviewFor("csv")}
      />
    ),
  },
  {
    key: "pdf",
    get label() {
      return t("import.pdf");
    },
    preview: PdfPanel,
    actions: ({ openPreviewFor }: any) => (
      <HeaderIconButton
        label={t("import.pdf")}
        icon={<FiFileText />}
        onClick={() => openPreviewFor("pdf")}
      />
    ),
  },
  {
    key: "receipts",
    get label() {
      return t("import.receipts");
    },
    preview: UploadPanel,
    actions: ({ openPreviewFor }: any) => (
      <HeaderIconButton
        label={t("import.receipts")}
        icon={<FiFilePlus />}
        onClick={() => openPreviewFor("receipts")}
      />
    ),
  },
];
