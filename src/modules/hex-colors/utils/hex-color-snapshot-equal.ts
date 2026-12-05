import type { HexColor } from "../types/hex-color.types";

export function areHexColorSnapshotsEqual(
  left: readonly HexColor[],
  right: readonly HexColor[],
): boolean {
  if (left === right) {
    return true;
  }
  if (left.length !== right.length) {
    return false;
  }
  for (let i = 0; i < left.length; i += 1) {
    const a = left[i];
    const b = right[i];
    if (
      a.id !== b.id ||
      a.name !== b.name ||
      a.hex !== b.hex ||
      a.isSystem !== b.isSystem
    ) {
      return false;
    }
  }
  return true;
}