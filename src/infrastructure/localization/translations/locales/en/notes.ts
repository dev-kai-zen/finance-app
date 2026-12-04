export const notesScreen = {
  loadFailed: "Unable to load notes.",
  deleteFailed: "Could not delete this note. Try again.",
  loading: "Loading notes...",
  emptyTitle: "No Notes Yet",
  emptyDescription:
    "Capture your financial goals, checklists, memos, and receipt photos.",
  emptyAction: "+ Create First Note",
  noMatchTitle: "No Matching Notes",
  noMatchDescription: 'No notes found matching "{{query}}".',
  noMatchClear: "Clear Search",
  fabAddA11y: "Add new note",
  deleteTitle: "Delete Note",
  deleteMessage:
    'Are you sure you want to permanently delete "{{title}}"? This action cannot be undone.',
  deleteFallbackTitle: "this note",
} as const;

export const notesSort = {
  searchA11y: "Search notes",
  searchPlaceholder: "Search notes...",
  clearSearchA11y: "Clear search",
  tilesViewA11y: "Tiles view",
  tilesViewSelectedA11y: "Tiles view, selected",
  tableViewA11y: "Table view",
  tableViewSelectedA11y: "Table view, selected",
  sortOptionsA11y: "Sort options",
  sortSheetTitle: "Sort Notes By",
  sortModifiedNewest: "Last Modified (Newest First)",
  sortModifiedOldest: "Last Modified (Oldest First)",
  sortTitleAsc: "Title (A → Z)",
  sortTitleDesc: "Title (Z → A)",
  chipModified: "Modified",
  chipTitle: "Title",
} as const;

export const notesRow = {
  noteA11y: 'Note: {{title}}',
  deleteA11y: 'Delete {{title}}',
  deleteSwipeLabel: "Delete",
} as const;

export const notesDates = {
  justNow: "Just now",
  minutesAgo: "{{count}}m ago",
  hoursAgo: "{{count}}h ago",
  yesterday: "Yesterday",
  daysAgo: "{{count}}d ago",
} as const;

export const notesEditor = {
  newTitle: "New Note",
  editTitle: "Edit Note",
  goBackA11y: "Go back",
  pinNoteA11y: "Pin note",
  pinNoteSelectedA11y: "Pin note, pinned",
  deleteNoteA11y: "Delete note",
  saveNoteA11y: "Save note",
  saveButton: "Save",
  defaultColorA11y: "Default color (no accent)",
  defaultColorSelectedA11y: "Default color (no accent), selected",
  customColorA11y: "Add custom color",
  accentColorSelectedA11y: "Accent color, selected",
  colorOptionA11y: "Color {{name}} ({{hex}})",
  legacyColorSelectedA11y: "Note color {{color}}, selected",
  titleA11y: "Note title",
  titlePlaceholder: "Title",
  contentA11y: "Note content",
  contentPlaceholder:
    "Write your thoughts, financial goals, checklist, or receipt notes here...",
  titleRequired: "Please enter a note title.",
  attachmentsRequirePro:
    "Photo attachments require Pro. Upgrade to save new photos, or remove them and save the note text.",
  saveFailed: "Failed to save note.",
  deleteFailed: "Failed to delete note.",
  deleteConfirmTitle: "Delete Note",
  deleteConfirmMessage:
    "Are you sure you want to permanently delete this note and its attachments? This action cannot be undone.",
  noticeTitle: "Notice",
} as const;

export const notesAttachments = {
  sectionTitle: "Photos & Attachments",
  proBadge: "PRO",
  addPhotosA11y: "Add photos",
  addPhotoButton: "Add Photo",
  addEmptyA11y: "Add attachment photo",
  emptyHint: "Attach photos, receipts, or documents to this note",
  viewPhotoA11y: 'View {{name}}',
  removePhotoA11y: "Remove photo",
  sheetTitle: "Attach Photo",
  takePhoto: "Take Photo",
  chooseFromLibrary: "Choose from Photos",
} as const;

export const notesViewer = {
  fallbackTitle: "Attachment",
  deleteImageA11y: "Delete image",
  closeA11y: "Close image viewer",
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