import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/landingPage/LandingPage";

import DashboardPage from "./pages/dashboard/DashboardPage";
import InsightsPage from "./pages/dashboard/DashboardInsights";
import SplitPage from "./features/receipts/extract/pages/SplitPage";
import TransactionsPage from "./features/transactions/components/create/list/pages/TransactionsPage";
import { SavingsOverviewPage } from "./features/savings/pages/SavingsOverviewPage";
import Layout from "./lib/layout/Layout";
import { ReceiptListPage } from "./features/receipts/extract/pages/ReceiptListPage";
import ReceiptSettingsPage from "./features/receipts/extract/pages/ReceiptSettingPage";
import TransactionSettingsPage from "./features/transactions/components/create/list/pages/TransactionSettingsPage";
import { ReceiptArchivePage } from "./features/receipts/extract/pages/ReceiptArchivePage";
import MerchantMemoryDebug from "./pages/debug/MerchantMemoryDebug";
import FilterPage from "./pages/filters/FilterPage";
import { UploadReceiptEntry } from "./features/settings-enigine/panels/UploadReceiptEntry";
import { BudgetPage } from "./features/budget/BudgetPage";
import BudgetSettingsPage from "./features/budget/pages/BudgetSettingsPage";
import { DashboardPeriodProvider } from "./context/DashboardPeriodContext";
import { BudgetOverviewContainer } from "./pages/budget/BudgetOverviewContainer";
import { BudgetDetailPage } from "@/features/budget/pages/BudgetDetailPage";
import { BudgetInsightsPage } from "@/features/budget/pages/BudgetInsightsPage";
import CategoryInsightsPage from "@/features/budget/pages/CategoryInsightsPage";
import { ChangelogPage } from "./pages/changelog/changelogPage";

export default function App() {
  return (
    <Routes>
      {/* Landing Page */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/changelog" element={<ChangelogPage />} />
      {/* De volledige app onder /app */}
      <Route
        path="/app"
        element={
          <DashboardPeriodProvider>
            <Layout />
          </DashboardPeriodProvider>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="dashboard/insights" element={<InsightsPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route
          path="transactions/settings"
          element={<TransactionSettingsPage />}
        />

        <Route path="budget/settings" element={<BudgetSettingsPage />} />
        <Route path="budget/overview" element={<BudgetOverviewContainer />} />
        <Route path="receipts" element={<ReceiptListPage />} />
        <Route path="upload-receipt" element={<UploadReceiptEntry />} />
        <Route path="receipts/archive" element={<ReceiptArchivePage />} />
        <Route path="savings" element={<SavingsOverviewPage />} />
        <Route
          path="budget/settings/:year/:month"
          element={<BudgetSettingsPage />}
        />
        <Route
          path="category/:id/insights"
          element={<CategoryInsightsPage />}
        />

        <Route path="split/:id" element={<SplitPage />} />
        <Route path="budget/:year/:month" element={<BudgetDetailPage />} />
        <Route
          path="budget/insights/:year/:month"
          element={<BudgetInsightsPage />}
        />
        <Route path="debug/merchant-memory" element={<MerchantMemoryDebug />} />
        <Route path="filters" element={<FilterPage />} />
      </Route>
    </Routes>
  );
}
