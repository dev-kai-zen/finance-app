export const versionHistory = {
  heading: "Version History",
  continue: "Continue",
  dismissAccessibility: "Dismiss version history",
  versionLabel: "Version %{version}",
  empty: "Release notes for this version are not available yet.",
  categories: {
    new: "New:",
    improve: "Improve:",
    fix: "Fix:",
    feature: "Feature",
    update: "Update",
    accounts: "Accounts",
    transactions: "Transactions",
    calendar: "Calendar",
    budgets: "Budgets",
    scheduledTransactions: "Scheduled Transactions",
    creditCards: "Credit Cards",
    goals: "Goals",
    reports: "Reports & Analytics",
    security: "Privacy & Security",
    backup: "Backup & Sync",
    general: "General",
  },
  v180: {
    date: "November 18, 2026",
    newItem1:
      "Export all accounts, current balances, and pocket summaries into a clean CSV spreadsheet.",
    newItem2:
      "Import existing accounts directly from a spreadsheet during first-time onboarding.",
    newItem3:
      "Create custom account types on the spot while matching accounts during data import.",
    newItem4:
      "Choose from over 150 official world currencies with native symbols and decimals.",
    newItem5:
      "Import credit card accounts and transactions by mapping or entering credit limits and billing dates.",
    newItem6:
      "Alert you before overwriting newer Quick Sync data from another device, with custom device labels for clarity.",
    improveItem1:
      "Search and filter currencies instantly during first-time onboarding setup.",
    improveItem2:
      "Clarify account type labels and setup menus to make organizing finances easier.",
    improveItem3:
      "Highlight exporting CSV files and collapsing account groups in the accounts walkthrough.",
    improveItem4:
      "Speed up app startup and screen loading across Home, Accounts, Transactions, Calendar, and Search.",
    improveItem5:
      "Improve scrolling, filtering, and typing speed when managing large transaction histories and live budget previews.",
    improveItem6:
      "Personalize Chat with Kai prompt suggestions using your real accounts for expense, income, and transfer examples.",
    improveItem7:
      "Show clear Free plan account limits with an instant Unlock Pro option while importing accounts.",
    improveItem8:
      "Highlight transaction rows in the Transactions walkthrough to show swipe-left quick actions for Duplicate and Delete.",
    fixItem1:
      "Smooth onboarding import navigation so you can import accounts and go back to change preferences without getting stuck.",
    fixItem2:
      "Keep the currency search box fixed at the top while browsing with a floating indicator for remaining items.",
    fixItem3:
      "Eliminate delays when opening transaction forms with instant skeleton loaders and responsive close buttons.",
    fixItem4:
      "Fix unnecessary background widget updates and resume delays so taps respond immediately across the app.",
    fixItem5:
      "Fix transactions not refreshing immediately on the list when recorded through quick entry.",
    fixItem6:
      "Keep your Chat with Kai messages and drafted transactions intact when editing a transaction or reopening Kai.",
    fixItem7:
      "Rename Balance date to Opening date and fix card spacing on Step 1 of data import.",
    fixItem8:
      "Improve memory stability and prevent unexpected app closures when resetting data after recording many transactions.",
    fixItem9:
      "Fix bottom ads shifting buttons when switching screens and hide ads while the keyboard is open.",
    fixItem10:
      "Fix the Monthly Budget widget showing an outdated target after changing a monthly budget override.",
    fixItem11:
      "Improve Dashboard loading, subscription refreshes, and CSV exports, and fix totals for large category selections.",
    fixItem12:
      "Fix scheduled subscription payments increasing account balances instead of reducing them.",
  },
  v170: {
    date: "November 18, 2026",
    newItem1:
      "Track recurring subscriptions and bills with renewal countdowns, trial end dates, and monthly burn rate totals.",
    newItem2:
      "Link subscriptions directly to scheduled transactions and sub-account pockets for automatic tracking.",
    newItem3:
      "Learn how to manage your subscriptions with an interactive step-by-step walkthrough.",
    improveItem1:
      "View your latest balance and transaction history prominently at the top of account details.",
    improveItem2:
      "View complete figures and detailed financial totals directly inside Net Worth growth reports.",
    improveItem3:
      "Add quick help buttons and guidance popups to Google Drive backup and sync cards.",
    improveItem4:
      "Exclude subscription-linked schedules from counting against the free scheduled transaction limit.",
    improveItem5:
      "Show developer messages only after recording regular transactions for an uninterrupted start.",
    improveItem6:
      "Polish walkthrough tours with standardized styling and steady card layouts across all screens.",
    improveItem7:
      "Explore screens and forms on your own time with on-demand tour buttons instead of unexpected popups.",
    fixItem1:
      "Fix Google Drive sync and database errors when changing connected accounts.",
    fixItem2:
      "Show accurate sync status verified directly against files in Google Drive.",
    fixItem3:
      "Fix off-screen modal rendering to keep screen navigation and transitions fast and responsive.",
    fixItem4:
      "Adjust notification toast positioning across screens to prevent overlapping navigation buttons.",
  },
  v162: {
    date: "November 16, 2026",
    improveItem1:
      "Streamline the privacy settings screen by removing redundant descriptive text.",
    improveItem2:
      "Add hundreds of inspiring quotes focusing on cash flow, liquidity, and daily financial motivation.",
    fixItem1:
      "Fix an issue where resetting all app data could fail on accounts with existing data.",
    fixItem2:
      "Fix background duplicate and delete action buttons visibly peeking out behind transaction cards.",
  },
  v161: {
    date: "November 15, 2026",
    fixItem1:
      "Fix an issue where the app could unexpectedly close on launch after a fresh install.",
  },
  v160: {
    date: "November 15, 2026",
    newItem1:
      "Add anonymous usage analytics and crash reporting controls to keep Kaizen fast and reliable.",
    improveItem1:
      "Enhance app stability with automated technical error detection and responsiveness monitoring.",
  },
  v151: {
    date: "November 15, 2026",
    improveItem1:
      "Polish screen layouts and smooth scrolling performance across Budgets, Categories, Calendar, and Goals.",
  },
  v150: {
    date: "November 10, 2026",
    newItem1:
      "Import accounts and transaction history from CSV files with guided account and category matching.",
    newItem2:
      "Review balances, detect duplicates, and create a safety backup before applying imported CSV data.",
    newItem3:
      "Download sample CSV templates directly to your device for easy data formatting.",
    newItem4:
      "Add advance posting to record upcoming scheduled transactions early and automatically advance to the next cycle.",
    newItem5:
      "Add interactive walkthrough tours for Credit Cards and Reports to explore billing cycles, cutoffs, and visual charts.",
    improveItem1:
      "Expand Net Worth with a full-screen inspector, 7-day and yearly views, touch tooltips, and year filters.",
    improveItem2:
      "Enhance walkthrough tours with high-contrast buttons, a clear Skip option, and a smooth step sequence.",
    improveItem3:
      "Streamline transaction entry with a unified date-time picker, simplified transfer options, and compact field customization.",
    improveItem4:
      "Improve transaction filters with a multi-select label dropdown, front-aligned Clear All button, and balanced action buttons.",
    improveItem5:
      "Add tap-to-reverse sorting with skeleton loading, a return-to-top button, and rounded swipe action cards.",
    improveItem6:
      "Enhance Credit Cards with statement cutoff filters, dedicated activity review, and organized setup settings.",
    improveItem7:
      "Open account details directly from dashboard cards and keep editing balances visible when privacy mode is enabled.",
    improveItem8:
      "Show cycle toast notifications and keep amounts visible when editing scheduled transactions in privacy mode.",
    improveItem9:
      "Streamline the top navigation privacy button with an interactive loading state.",
    improveItem10:
      "Simplify Settings menus, standardize confirmation dialogs, and confirm data resets by typing RESET.",
    improveItem11:
      "Toggle expanded and collapsed account group views and set your default preference in Settings.",
    improveItem12:
      "Create custom hex colors in Theme Studio with harmonized, jump-free swatches across all screens.",
    improveItem13:
      "Streamline Google Drive connection with a disconnect chip, skeleton placeholder, and backup frequency toast feedback.",
    improveItem14:
      "Add smooth horizontal arrow buttons, floating scroll indicators, and micro loader transitions on feature toggles.",
    improveItem15:
      "Clean up the sidebar search divider into a flat line with an animated indicator for the active screen.",
    improveItem16:
      "Standardize help and info icons across screens and display count badges on budget frequency chips.",
    improveItem17:
      "Place the note field right below the goal title and prompt for confirmation when leaving unsaved category changes.",
    improveItem18:
      "Streamline SQLite Monitor layout and show a progress modal while database vacuuming is in progress.",
    fixItem1:
      "Ensure privacy mode consistently masks balances, credit card utilization, savings goals, and report figures across all screens.",
    fixItem2:
      "Keep billed item amounts and details visible when reviewing credit card statements even if privacy mode is active.",
    fixItem3:
      "Fix tour guide overlays and dock header buttons properly so walkthroughs never overlap or trigger the wrong screen guide.",
    fixItem4:
      "Prevent app lock from triggering during photo selection or file sharing, and keep version history locked when protected.",
    fixItem5:
      "Optimize navigation transitions and eliminate freezing when switching tabs, dates, languages, and themes.",
    fixItem6:
      "Resolve an unexpected app closure when opening Reports and ensure all modal forms open instantly without flickering.",
    fixItem7:
      "Prevent transaction group errors by restricting transfer type conversions and fix Top Spending shortcuts.",
    fixItem8:
      "Keep custom color name and hex code input fields fully visible above the virtual keyboard.",
    fixItem9:
      "Fix month selection on the net worth chart and color-code growth charts by positive or negative change.",
    fixItem10:
      "Fix Google Drive account switching to auto-relink backups and clarify offline backup security guidance.",
    fixItem11:
      "Fix toggle switch animations and align custom card switches across dashboard and settings.",
    fixItem12:
      "Fix layout spacing, border overlaps, and missing padding across chart cards, developer notes, and currency forms.",
  },
  v140: {
    date: "November 5, 2026",
    newItem1:
      "Shake your device to quickly launch Chat with Kai or transaction entry, with customizable shortcuts in Settings.",
    newItem2:
      "Toggle positive or negative amounts in schedules to easily record recurring refunds and income adjustments.",
    newItem3:
      "Prevent accidental data loss across forms with a confirmation prompt when leaving unsaved changes.",
    newItem4:
      "Instantly hide account balances and financial figures across the app with a single tap on the stealth eye toggle.",
    newItem5:
      "Customize tactile vibration feedback and optional sound chimes when recording expenses and tapping the keypad.",
    newItem6:
      "Quickly duplicate or delete transactions by swiping left on any row to reveal actions.",
    improveItem1:
      "Personalize your daily dashboard quote with custom background and text colors or reset to theme default.",
    improveItem2:
      "Place note color swatches directly above the title for effortless visibility and coloring.",
    improveItem3:
      "Keep the Greeting and Date header always active on the dashboard while freely toggling other cards.",
    improveItem4:
      "Simplify creating pockets by removing the unused target amount field.",
    improveItem5:
      "Optionally show Quick Date pills (Today, Yesterday, Calendar) or classic date selector in transaction forms.",
    improveItem6:
      "Reorganize Settings into clean, intuitive sections for effortless navigation.",
    improveItem7:
      "Discover clear, helpful empty states with one-tap action buttons across savings goals and ledgers.",
    improveItem8:
      "Jump directly into matching records and prefilled filters when tapping search results.",
    fixItem1:
      "Fix floating action button icons and custom dashboard text becoming unreadable when using custom colors.",
    fixItem2:
      "Fix bottom buttons in the tablet sidebar being partially obscured when three-button navigation is enabled.",
    fixItem3:
      "Fix missing Spanish and Filipino translations on dashboard recent transactions.",
    fixItem4:
      "Ensure stealth mode completely masks transaction group totals, balance sheet numbers, and report charts.",
    fixItem5:
      "Fix pull-to-refresh not responding on the transactions ledger.",
  },
  v130: {
    date: "November 2, 2026",
    newItem1:
      "Create your own color combinations in the new Custom Theme Studio.",
    newItem2:
      "Customize your Home screen layout with new Cashflow, Accounts, and Top Spending cards.",
    newItem3:
      "Add a Quick Actions card to your Home screen and fine-tune custom colors with the visual shade picker.",
    newItem4:
      "Get automatic in-app prompts to easily download and apply new updates from Google Play.",
    improveItem1:
      "Add expressive tinted light and dark theme presets and sync your chosen theme across devices.",
    improveItem2:
      "Show daily net totals and active filter chips on the Transactions screen.",
    improveItem3:
      "Jump directly to filtered transactions from Dashboard cards, Budgets, and Savings Goals.",
    improveItem4:
      "Show clear guides on where theme colors apply and choose from your saved hex color palette.",
    improveItem5:
      "Unify color swatches across Custom Theme Studio and app settings with a single palette.",
    improveItem6:
      "Refine icon colors across settings to distinguish primary actions and special assistant features.",
    improveItem7:
      "Improve currency setup sheets with on-demand helper information and cleaner option lists.",
    fixItem1:
      "Fix overlapping badges and cut-off text in the navigation menu and summary cards.",
    fixItem2: "Fix startup and screen loading reliability across the app.",
    fixItem3:
      "Fix Quick Actions on Home opening Expense instead of Income or Transfer.",
    fixItem4:
      "Prevent screen scrolling while first-time walkthrough guides are preparing or displayed.",
    fixItem5:
      "Fix an issue preventing existing users from creating or saving Fund Groups.",
    fixItem6:
      "Fix white and neutral colors showing red shades in Custom Theme Studio.",
    fixItem7:
      "Fix buttons and selection lists getting cut off behind the phone's system navigation bar.",
  },
  v121: {
    date: "October 28, 2026",
    newItem1:
      "Choose between Review First or Auto-Save mode in Chat with Kai.",
    improveItem1:
      "View your app version and membership status directly in the About settings section.",
    improveItem2:
      "Simplify account and transaction forms with a cleaner, clutter-free minimalist design.",
    improveItem3:
      "Streamline settings, categories, and dashboard cards for a cleaner, distraction-free layout.",
    improveItem4:
      "Streamline Quick Search, planning forms, and backup & security screens for a clean, minimalist experience.",
    fixItem1:
      "Preserve chosen positive and negative signs when recording expense refunds or income deductions.",
    fixItem2:
      "Update transaction draft cards in chat immediately after editing and saving in the form.",
    fixItem3:
      "Default liability accounts to a negative sign and asset accounts to positive when starting balance is zero.",
  },
  v120: {
    date: "October 27, 2026",
    newItem1:
      "Talk to Kai to quickly log expenses, record transactions, and ask financial questions.",
    newItem2:
      "Check your balances and finances right from your phone's home screen.",
    newItem3:
      "Organize and customize your frequent merchants and payees in one central place.",
    improveItem1:
      "Teach Kai your favorite keywords and pick categories directly inside the conversation.",
    improveItem2:
      "Jump straight to transfers, reports, and AI chat directly from Quick Search.",
    improveItem3:
      'Tap "Skip for now" on goal and budget milestone screens to return to your dashboard faster.',
    fixItem1:
      "Enjoy faster, stutter-free scrolling when viewing your full transaction history.",
    fixItem2:
      "Fixed button text and greeting messages across English, Spanish, and Filipino.",
    fixItem3:
      "Use your default expense or income account in Chat when no account is mentioned.",
    fixItem4:
      "Correct amounts in Chat for Japanese Yen, Korean Won, and other zero-decimal currencies.",
    fixItem5:
      "Allow customizing savings goal currency and ensure goals link only matching accounts.",
  },
  v111: {
    date: "October 26, 2026",
    quickActionsItem1:
      "Show free plan limits when using the dashboard's quick action buttons.",
  },
  v110: {
    date: "October 25, 2026",
    searchItem1:
      "Add Quick Search to quickly find and navigate to screens, settings, and actions.",
    updateItem1:
      "Rename What's New to Version History and show every past update in one list.",
  },
  v100: {
    date: "October 24, 2026",
    title: "Welcome to Kaizen Finance",
    accountsItem1:
      "Track cash, bank accounts, credit cards, and savings with running balances.",
    accountsItem2:
      "Transfer money between your accounts with automatic balance updates.",
    transactionsItem1:
      "Log income and expenses quickly with categories, notes, and custom fields.",
    transactionsItem2:
      "Attach receipt photos and filter transactions by date or account.",
    calendarItem1:
      "View your daily spending totals and upcoming expenses on a calendar.",
    calendarItem2: "Fix bugs when selecting date.",
    budgetsItem1:
      "Set monthly spending limits for each category to keep spending on track.",
    budgetsItem2:
      "Get visual progress bars and warnings before you overspend.",
    scheduledItem1:
      "Set up recurring bills, subscriptions, and paychecks with due date reminders.",
    creditCardsItem1:
      "Track statement billing cycles, due dates, credit limits, and utilization.",
    goalsItem1:
      "Set savings targets and monitor your progress as you save money.",
    reportsItem1:
      "See clear charts and visual breakdowns of your spending habits and net worth.",
    securityItem1:
      "100% offline-first — all financial data stays private on your device.",
    securityItem2:
      "Lock the app with your device fingerprint, Face ID, or PIN.",
    backupItem1:
      "Safely export and import backup files or sync securely with Google Drive.",
  },
} as const;
