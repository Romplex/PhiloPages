import { useCallback, useRef, useState } from "react";

const GAP = 6;

// Packt Buecher zeilenweise entlang der verfuegbaren Breite (wie Baende, die
// man nebeneinander in ein Regalbrett stellt), damit jede Zeile ein eigenes
// Regalbrett darunter bekommen kann.
export function useShelfRows<T>(
  items: T[],
  widthOf: (item: T) => number,
  maxPerRow: number = Infinity
) {
  const [containerWidth, setContainerWidth] = useState(0);
  const observerRef = useRef<ResizeObserver | null>(null);

  // Callback-Ref statt useEffect(..., []): die Regal-Fläche existiert erst,
  // nachdem Laden/Leer-Zustand durchlaufen sind, ein einmaliger Effekt beim
  // Mount der Komponente würde den Observer daher nie anhängen.
  const containerRef = useCallback((node: HTMLDivElement | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      setContainerWidth(entries[0].contentRect.width);
    });
    observer.observe(node);
    observerRef.current = observer;
  }, []);

  const rows: T[][] = [];
  if (containerWidth > 0) {
    let currentRow: T[] = [];
    let currentWidth = 0;
    for (const item of items) {
      const width = widthOf(item);
      const additional = currentRow.length > 0 ? width + GAP : width;
      const exceedsWidth = currentWidth + additional > containerWidth;
      const exceedsCount = currentRow.length >= maxPerRow;
      if ((exceedsWidth || exceedsCount) && currentRow.length > 0) {
        rows.push(currentRow);
        currentRow = [item];
        currentWidth = width;
      } else {
        currentRow.push(item);
        currentWidth += additional;
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);
  }

  return { containerRef, rows };
}
