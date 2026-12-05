import type { HexColor } from "../types/hex-color.types";

export type HexColorLookupIndex = Map<string, string>;

export function buildHexColorLookupIndex(
  colors: readonly HexColor[],
): HexColorLookupIndex {
  const index: HexColorLookupIndex = new Map();
  for (const entry of colors) {
    index.set(entry.id, entry.hex);
    if (entry.id.startsWith("color_")) {
      index.set(entry.id.slice("color_".length), entry.hex);
    } else {
      index.set(`color_${entry.id}`, entry.hex);
    }
    index.set(entry.hex, entry.hex);
    index.set(entry.hex.toUpperCase(), entry.hex);
  }
  return index;
}

const indexBySnapshot = new WeakMap<readonly HexColor[], HexColorLookupIndex>();

export function getHexColorLookupIndex(
  colors: readonly HexColor[] | undefined,
): HexColorLookupIndex | undefined {
  if (!colors?.length) {
    return undefined;
  }
  let index = indexBySnapshot.get(colors);
  if (!index) {
    index = buildHexColorLookupIndex(colors);
    indexBySnapshot.set(colors, index);
  }
  return index;
}

export function lookupHexColorInIndex(
  index: HexColorLookupIndex | undefined,
  normalized: string,
): string | null {
  if (!index) {
    return null;
  }
  return (
    index.get(normalized) ??
    index.get(normalized.toUpperCase()) ??
    null
  );
}