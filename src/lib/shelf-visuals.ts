// Deterministische, aber "zufaellig" wirkende Optik fuer Buchruecken: Breite
// aus der Seitenzahl, Hoehe/Farbe aus einem Hash der Buch-ID. So sieht jedes
// Regal unterschiedlich und organisch aus, bleibt aber bei jedem Rendern
// stabil (kein Flackern beim Neuladen).

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

const MIN_WIDTH = 30;
const MAX_WIDTH = 68;

export function spineWidth(pageCount: number | null): number {
  if (!pageCount || pageCount <= 0) return MIN_WIDTH + 10;
  const scaled = MIN_WIDTH + pageCount / 14;
  return Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, scaled)));
}

const MIN_HEIGHT = 188;
const HEIGHT_RANGE = 34;

export function spineHeight(id: string): number {
  const hash = hashString(id + "-height");
  return MIN_HEIGHT + (hash % HEIGHT_RANGE);
}

// Warme, aber abwechslungsreiche Hardcover-Palette (Hue-Werte), damit das
// Regal nicht eintönig wirkt, aber zum gemütlichen Gesamtbild passt.
const SPINE_HUES = [18, 28, 10, 40, 200, 160, 345, 250, 95];

export function spineColor(id: string): string {
  const hash = hashString(id + "-color");
  const hue = SPINE_HUES[hash % SPINE_HUES.length];
  const saturation = 35 + (hash % 20);
  const lightness = 32 + (hash % 12);
  return `oklch(${lightness / 100 + 0.2} ${saturation / 300} ${hue})`;
}

export function spineTextColor(id: string): string {
  const hash = hashString(id + "-color");
  const lightness = 32 + (hash % 12);
  return lightness > 40 ? "oklch(0.98 0.01 85)" : "oklch(0.95 0.02 85)";
}
