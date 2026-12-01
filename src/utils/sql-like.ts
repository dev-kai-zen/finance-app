export function escapeSqlLikeTerm(raw: string): string {
  return `%${raw
    .trim()
    .toLowerCase()
    .replace(/\\/g, "\\\\")
    .replace(/%/g, "\\%")
    .replace(/_/g, "\\_")}%`;
}
