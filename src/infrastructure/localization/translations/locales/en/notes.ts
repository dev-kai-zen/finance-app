export const notesScreen = {
  loadFailed: "Unable to load notes.",
  deleteFailed: "Could not delete this note. Try again.",
} as const;

export const notesWalkthrough = {
  introTitle: "Welcome to Notes!",
  introSubtitle: "Financial checklists & memos",
  introMessage:
    "Keep track of checklists, receipts, reminders, and financial ideas in one organized place. Would you like a quick walkthrough?",
  stepEmptyCreateTitle: "Create Your First Note",
  stepEmptyCreateDesc:
    "Tap here to start capturing your thoughts, financial checklists, memos, and receipt photos.",
  stepSearchTitle: "Search Notes",
  stepSearchDesc:
    "Quickly find any note by searching through titles, checklist items, or memo content.",
  stepViewModeTitle: "Display Mode",
  stepViewModeDesc:
    "Toggle between square tiles for a visual gallery or a compact list view.",
  stepSortFilterTitle: "Modified & Sort Filter",
  stepSortFilterDesc:
    "Sort your notes by last modified date (newest or oldest) or alphabetically by title.",
  stepFirstItemTitle: "Note Preview & Gestures",
  stepFirstItemDesc:
    "Tap any note to view or edit details. When the display mode is list, you can swipe it to the left to show the delete button.",
  stepFabTitle: "Add New Note",
  stepFabDesc:
    "Tap the (+) button anytime to create a new note with rich attachments, color tags, and pinning options.",
} as const;

export const noteEditorWalkthrough = {
  stepTitleTitle: "Note Title",
  stepTitleDesc:
    "Add a concise title to organize your financial thoughts, receipts, or reminders.",
  stepContentTitle: "Note Content",
  stepContentDesc:
    "Write down detailed notes, financial plans, checklists, or transaction summaries.",
  stepColorTitle: "Color Coding",
  stepColorDesc:
    "Pick an accent color to visually group related notes in your notebook.",
  stepPinTitle: "Pin to Top",
  stepPinDesc:
    "Keep your most important financial notes pinned right at the very top.",
  stepAttachmentsTitle: "Attachments",
  stepAttachmentsDesc:
    "Attach photos of receipts, invoices, warranties, or documents directly to this note.",
  stepSaveTitle: "Save Note",
  stepSaveDesc:
    "Tap the checkmark to save your note securely in your local database.",
} as const;
