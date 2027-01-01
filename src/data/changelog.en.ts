// English texts for data/changelog.ts, by entry id
export const changelogEn: Record<
  number,
  { title: string; description: string; changes?: string[] }
> = {
  1: {
    title: "Automatic backend status and notifications",
    description:
      "The application automatically checks whether the backend is reachable and shows matching messages.",
  },
  2: {
    title: "Changelog added",
    description:
      "Added a changelog that is reachable from the landing page, sorted by the latest update first.",
  },
  3: {
    title: "Cloudinary integration for receipts",
    description:
      "Receipts can now be stored and managed with Cloudinary. Uploading has been improved and receipts can be deleted safely without losing linked transactions.",
    changes: [
      "Integrated Cloudinary for storing receipts.",
      "Tested single and multi upload.",
      "Added support for local and Cloudinary storage.",
      "Made it possible to delete receipts from Cloudinary.",
      "Linked transactions are kept when receipts are deleted.",
      "Improved navigation to the receipt overview.",
    ],
  },
  4: {
    title: "Improved dashboard reliability",
    description:
      "The dashboard now shows income and expenses more reliably when loading and switching months. Temporary zero values have been replaced by clear loading and error messages.",
    changes: [
      "Transactions and income are now processed from a single data request.",
      "Prevented separate month requests from overwriting each other.",
      "Added a loading message so income no longer appears as €0.00 temporarily.",
      "Added an error message with a 'Try again' button.",
      "Improved automatic month selection to avoid showing the wrong data.",
      "Kept the existing calculation of income and expenses.",
    ],
  },
  5: {
    title: "Correct budget progress and transaction dates",
    description:
      "The spending breakdown and budget progress now use the same budget and the same transactions. Transactions keep their correct calendar date, so income no longer shows up in the wrong month.",
  },
  6: {
    title: "Categorising transactions",
    description:
      "Change the category through the badge or the pencil, or create a new category. The choice is saved and, where possible, remembered for future transactions from the same merchant. Existing subcategories are kept.",
  },
  7: {
    title: "Creating new categories fixed",
    description:
      "Fixed an error when creating categories. New categories can still be created correctly after importing categories.",
  },
  8: {
    title: "More reliable transaction import",
    description:
      "Transactions from CSV and PDF files are saved one after another with checks. After an interruption the remaining transactions stay available to retry.",
  },
  9: {
    title: "Merchant preferences and database connections repaired",
    description:
      "Invalid confidence values of merchant preferences have been repaired without changing category choices. The calculation has been improved and the number of database connections is limited.",
  },
  10: {
    title: "Reliable budget validation",
    description:
      "Category budgets together can no longer exceed the monthly budget. This check also applies to changes and simultaneous requests.",
  },
  11: {
    title: "Budget analysis and navigation",
    description:
      "The spending analysis has its own page. Navigation and settings take the selected month into account and remaining category budgets are shown correctly.",
  },
  12: {
    title: "Docker development environment",
    description:
      "The frontend, backend and PostgreSQL can be started locally with Docker. A separate test database has been set up for PostgreSQL integration tests.",
  },
  13: {
    title: "Starting up and viewing updates",
    description:
      "The start button becomes available as soon as the backend responds, or after at most 90 seconds. The changelog is reachable from the landing page again.",
  },
  14: {
    title: "New budget overview and English language",
    description:
      "The budget page shows your category budgets next to the allocation of the monthly budget, and the app can be used in Dutch and English.",
    changes: [
      "Overview of category budgets with spending, remaining amount and progress bar.",
      "Donut chart showing how the monthly budget is allocated, including the unassigned part.",
      "Rollover and total monthly budget are visible, plus an income suggestion based on earlier months.",
      "Transactions keep their category when a category budget is removed.",
      "App, landing page, changelog and default categories are also available in English.",
    ],
  },
  15: {
    title: "Smarter budgeting with category budgets",
    description:
      "The smart suggestion reuses last month's amounts, category budgets show by color how you are doing and transactions are easier to move.",
    changes: [
      "Smart suggestion with editable amounts taken from the previous month's category budgets.",
      "Green border within budget, red border when exceeded and a note when no budget is set.",
      "Transactions can be moved to any expense category; the app remembers the choice for that merchant.",
      "More merchants and payment descriptions are recognised automatically.",
      "The smart suggestion now also works in months with fewer than 31 days.",
    ],
  },
  16: {
    title: "Improved light mode and theme choice",
    description:
      "The dashboard cards now follow light mode, your theme choice is remembered and the weekly amount is correct at the end of the month.",
    changes: [
      "Transaction analysis and the other dashboard cards are readable in light mode.",
      "The 'System' choice is kept after reloading.",
      "A chosen light or dark theme no longer changes along with your device.",
      "The weekly amount only appears when more than 7 days are left.",
    ],
  },
  17: {
    title: "Savings Goals and Transactions",
    description:
      "The Budget App now includes a comprehensive savings module. Create savings goals, track your progress, transfer money between savings goals, and manage closed goals in a dedicated archive.",
    changes: [
      "Create and edit savings goals with a target amount and optional deadline.",
      "View savings balances and progress for each goal.",
      "Added Free Savings as a separate savings pot.",
      "Transfer money directly between savings goals.",
      "View savings transactions and edit transaction comments.",
      "Archive savings goals while preserving their financial history.",
      "Distribute remaining savings balances across multiple goals before archiving.",
      "Added confirmation dialogs and explanations when archiving savings goals.",
      "Options to temporarily or permanently hide archiving explanations.",
      "Dedicated archive tab for closed savings goals.",
      "Improved navigation and mobile experience.",
    ],
  },
};
