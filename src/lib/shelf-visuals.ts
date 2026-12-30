// Deterministische, aber "zufaellig" wirkende Optik fuer Buchruecken: Breite
// aus der Seitenzahl, Lederfarbe/Ornament aus einem Hash der Buch-ID. So sieht
// jedes Regal unterschiedlich und organisch aus, bleibt aber bei jedem
// Rendern stabil (kein Flackern beim Neuladen).

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

const MIN_WIDTH = 34;
const MAX_WIDTH = 70;

export function spineWidth(pageCount: number | null): number {
  if (!pageCount || pageCount <= 0) return MIN_WIDTH + 10;
  const scaled = MIN_WIDTH + pageCount / 14;
  return Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, scaled)));
}

const MIN_HEIGHT = 196;
const HEIGHT_RANGE = 40;

export function spineHeight(id: string): number {
  const hash = hashString(id + "-height");
  return MIN_HEIGHT + (hash % HEIGHT_RANGE);
}

// Kuratierte Ledertonpalette statt bunter Zufallsfarben – wirkt wie eine
// alte, edle Bibliothek statt einem bunt gemischten Regal.
const LEATHER_PALETTE = [
  { deep: "#3f131b", base: "#7a2330", sheen: "#9c4452" }, // Oxblood
  { deep: "#16241c", base: "#2f4a3a", sheen: "#4f7260" }, // Tannengrün
  { deep: "#101c30", base: "#263b5c", sheen: "#44608a" }, // Mitternachtsblau
  { deep: "#28142a", base: "#4f2a4a", sheen: "#744569" }, // Pflaume
  { deep: "#2c1a0e", base: "#5c3822", sheen: "#835a38" }, // Kastanienbraun
  { deep: "#0e2424", base: "#1f4a4a", sheen: "#3f7272" }, // Petrol
];

export function spineBackground(id: string): string {
  const hash = hashString(id + "-leather");
  const { deep, base, sheen } = LEATHER_PALETTE[hash % LEATHER_PALETTE.length];
  return `linear-gradient(90deg, ${deep} 0%, ${sheen} 14%, ${base} 34%, ${base} 66%, ${deep} 100%)`;
}

// Goldprägung: vertikal (Text) und horizontal (Bünde/Zierleisten).
export const GOLD_GRADIENT =
  "linear-gradient(180deg, #f8ecc0 0%, #d9b24c 32%, #a9781f 58%, #e2bf5c 78%, #f8ecc0 100%)";

export const GOLD_GRADIENT_HORIZONTAL =
  "linear-gradient(90deg, #a9781f 0%, #e9cd7e 22%, #f8ecc0 50%, #e9cd7e 78%, #a9781f 100%)";

export function spineOrnamentVariant(id: string): number {
  return hashString(id + "-ornament") % 4;
}
