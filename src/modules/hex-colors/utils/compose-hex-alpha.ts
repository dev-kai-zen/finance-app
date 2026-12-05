const HEX_6 = /^#([0-9A-Fa-f]{6})$/;
const HEX_8 = /^#([0-9A-Fa-f]{6})([0-9A-Fa-f]{2})$/;

export function composeHexWithAlpha(color: string, alphaHex: string): string {
  const normalized = color.trim();
  const alpha = alphaHex.trim().replace(/^#/, "").toUpperCase();
  if (!/^[0-9A-F]{2}$/.test(alpha)) {
    return normalized;
  }

  const eightDigitMatch = normalized.match(HEX_8);
  if (eightDigitMatch) {
    return `#${eightDigitMatch[1].toUpperCase()}${alpha}`;
  }

  if (HEX_6.test(normalized)) {
    return `${normalized.toUpperCase()}${alpha}`;
  }

  return `${normalized}${alpha}`;
}