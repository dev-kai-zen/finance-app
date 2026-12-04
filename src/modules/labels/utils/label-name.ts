export const MAX_LABEL_NAME_LENGTH = 40;

const LABEL_COLOR_PATTERN = /^#([A-Fa-f0-9]{6})$/;

export function stripLabelNamePrefix(value: string): string {
  return value.trim().replace(/^#+/, "");
}

/** Canonical comparison key shared by create, import, picker matching, and search. */
export function normalizeLabelNameKey(value: string): string {
  return stripLabelNamePrefix(value).normalize("NFKC").toLowerCase();
}

export function prepareLabelName(value: string): string {
  const name = stripLabelNamePrefix(value);
  if (!name) {
    throw new Error("Label name cannot be empty.");
  }
  if (name.length > MAX_LABEL_NAME_LENGTH) {
    throw new Error(
      `Label name must be ${MAX_LABEL_NAME_LENGTH} characters or fewer.`,
    );
  }
  return name;
}

export function normalizeLabelColor(
  value: string | null | undefined,
): string | null {
  if (value == null || !value.trim()) {
    return null;
  }
  const withHash = value.trim().startsWith("#")
    ? value.trim()
    : `#${value.trim()}`;
  if (!LABEL_COLOR_PATTERN.test(withHash)) {
    throw new Error("Label color must be a 6-digit hex code.");
  }
  return withHash.toUpperCase();
}

export function isImportLabelNameLengthValid(value: string): boolean {
  return stripLabelNamePrefix(value).length <= MAX_LABEL_NAME_LENGTH;
}