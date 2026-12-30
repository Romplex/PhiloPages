"use client";

// Handgezeichnete Gold-Verzierungen fuer das Bücherregal-Kabinett: reines
// Inline-SVG statt Bild-Assets (lizenzfrei, static-export-tauglich).

import { cloneElement, useId } from "react";
import { cn } from "@/lib/utils";

function GoldDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f8ecc0" />
        <stop offset="35%" stopColor="#d9b24c" />
        <stop offset="65%" stopColor="#a9781f" />
        <stop offset="100%" stopColor="#f3dd94" />
      </linearGradient>
    </defs>
  );
}

const ORNAMENT_PATHS = [
  // Rankenschnörkel
  <path
    key="vine"
    d="M12 2c-4 1-6 4-6 7 0 2 1 3.5 3 3.5S12 11 12 9c0-1.5-1-2.5-2-2.5M12 2c4 1 6 4 6 7 0 2-1 3.5-3 3.5S12 11 12 9c0-1.5 1-2.5 2-2.5M12 12.5V22"
    fill="none"
    strokeWidth="1.2"
    strokeLinecap="round"
  />,
  // Stern
  <path
    key="star"
    d="M12 1.5l1.9 5.9H20l-5 3.7 1.9 5.9L12 13.3l-4.9 3.7 1.9-5.9-5-3.7h6.1z"
  />,
  // Schriftrolle
  <path
    key="scroll"
    d="M4 8c0-2.5 2-4 4-4s3 1.3 3 3-1 2.5-2.3 2.5M20 8c0-2.5-2-4-4-4s-3 1.3-3 3 1 2.5 2.3 2.5M8 9.5h8M12 9.5V22"
    fill="none"
    strokeWidth="1.2"
    strokeLinecap="round"
  />,
  // Lorbeerzweig
  <path
    key="laurel"
    d="M12 2v20M12 6c-2.5 0-4.5 1-4.5 2.5S9.5 11 12 10M12 10c2.5 0 4.5 1 4.5 2.5S14.5 15 12 14M12 14c-2.5 0-4.5 1-4.5 2.5S9.5 19 12 18"
    fill="none"
    strokeWidth="1.2"
    strokeLinecap="round"
  />,
];

export function SpineOrnament({ variant, className }: { variant: number; className?: string }) {
  const gradId = useId();
  const index = variant % ORNAMENT_PATHS.length;
  const path = ORNAMENT_PATHS[index];
  const fillOrStroke = index === 1 ? { fill: `url(#${gradId})` } : { stroke: `url(#${gradId})` };

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <GoldDefs id={gradId} />
      {cloneElement(path, fillOrStroke)}
    </svg>
  );
}

export function ShelfCrest({ className }: { className?: string }) {
  const gradId = useId();
  return (
    <svg viewBox="0 0 120 40" className={className} aria-hidden="true">
      <GoldDefs id={gradId} />
      <path
        d="M60 4c-6 6-16 8-28 7 3 10 12 16 28 20 16-4 25-10 28-20-12 1-22-1-28-7Z"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="1.5"
      />
      <circle cx="60" cy="15" r="3" fill={`url(#${gradId})`} />
      <path
        d="M18 15c-6 1-11 4-14 8M102 15c6 1 11 4 14 8"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ShelfFoot({ className }: { className?: string }) {
  const gradId = useId();
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <GoldDefs id={gradId} />
      <path
        d="M4 4c8-2 16 2 18 10 1 5-1 9-6 10-5 1-9-2-9-6 0-3 2-5 5-5"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Geschwungene Giebel-Silhouette (echter Bogen statt flachem Balken) – wird
// über den rechteckigen Kabinett-Korpus gesetzt und überlappt ihn leicht,
// damit kein sichtbarer Übergang entsteht. preserveAspectRatio="none"
// streckt sie responsiv auf die volle Regalbreite.
export function ShelfPediment({ className }: { className?: string }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 400 70"
      preserveAspectRatio="none"
      className={cn("block w-full", className)}
      aria-hidden="true"
    >
      <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4a2f1b" />
        <stop offset="55%" stopColor="#32200f" />
        <stop offset="100%" stopColor="#20140a" />
      </linearGradient>
      <path d="M0,70 L0,34 Q200,-14 400,34 L400,70 Z" fill={`url(#${gradId})`} />
      <path
        d="M0,34 Q200,-14 400,34"
        fill="none"
        stroke="#caa54a"
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
    </svg>
  );
}

// Kleine geschnitzte Zierkonsole, verbindet Giebel und Pilaster optisch.
export function ShelfBracket({ className }: { className?: string }) {
  const gradId = useId();
  return (
    <svg viewBox="0 0 20 28" className={className} aria-hidden="true">
      <GoldDefs id={gradId} />
      <path
        d="M2 2c7 0 9 5 9 9s3 9 9 11"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="2" cy="2" r="1.4" fill={`url(#${gradId})`} />
    </svg>
  );
}

// Drei Entwürfe der Heidelberger Alten Brücke mit Brückentor, als schlichte
// Goldlinien-Illustration (kein Fotorealismus) – zur Auswahl, welche ins
// Bücherregal kommt. Alle teilen sich die Turm-Zeichnung des Brückentors.

function BridgeTowers({ gradId, x = 0 }: { gradId: string; x?: number }) {
  const url = `url(#${gradId})`;
  return (
    <g transform={`translate(${x},0)`}>
      {/* linker Turm */}
      <rect x="0" y="34" width="18" height="40" fill="none" stroke={url} strokeWidth="1.8" />
      <path d="M-2 34 L9 16 L20 34 Z" fill="none" stroke={url} strokeWidth="1.8" />
      <circle cx="9" cy="12" r="2" fill={url} />
      <rect x="5" y="44" width="8" height="11" fill="none" stroke={url} strokeWidth="1.1" />
      {/* rechter Turm */}
      <rect x="38" y="34" width="18" height="40" fill="none" stroke={url} strokeWidth="1.8" />
      <path d="M36 34 L47 16 L58 34 Z" fill="none" stroke={url} strokeWidth="1.8" />
      <circle cx="47" cy="12" r="2" fill={url} />
      <rect x="43" y="44" width="8" height="11" fill="none" stroke={url} strokeWidth="1.1" />
      {/* Torbogen zwischen den Türmen */}
      <path
        d="M18 74 L18 54 Q28 42 38 54 L38 74"
        fill="none"
        stroke={url}
        strokeWidth="1.8"
      />
    </g>
  );
}

// A – Nur das Brückentor: zentriert, kräftig und einfach.
export function BridgeOrnamentA({ className }: { className?: string }) {
  const gradId = useId();
  return (
    <svg viewBox="0 0 58 80" className={className} aria-hidden="true">
      <GoldDefs id={gradId} />
      <BridgeTowers gradId={gradId} />
    </svg>
  );
}

// B – Brücke mit Bögen über den Neckar, Brückentor am Ufer.
export function BridgeOrnamentB({ className }: { className?: string }) {
  const gradId = useId();
  const url = `url(#${gradId})`;
  const arches = [30, 75, 120, 165, 210];
  return (
    <svg viewBox="0 0 300 90" className={className} aria-hidden="true">
      <GoldDefs id={gradId} />
      <line x1="2" y1="74" x2="240" y2="74" stroke={url} strokeWidth="1.6" />
      {arches.map((cx) => (
        <path key={cx} d={`M${cx - 20} 74 Q${cx} 52 ${cx + 20} 74`} fill="none" stroke={url} strokeWidth="1.3" />
      ))}
      {[2, 47, 92, 137, 182, 230].map((x) => (
        <line key={x} x1={x} y1="74" x2={x} y2="80" stroke={url} strokeWidth="1.3" />
      ))}
      <BridgeTowers gradId={gradId} x={236} />
    </svg>
  );
}

// C – wie B, zusätzlich die Silhouette des Heidelberger Schlosses auf dem
// Hügel im Hintergrund.
export function BridgeOrnamentC({ className }: { className?: string }) {
  const gradId = useId();
  const url = `url(#${gradId})`;
  const arches = [26, 65, 104, 143];
  return (
    <svg viewBox="0 0 260 100" className={className} aria-hidden="true">
      <GoldDefs id={gradId} />
      {/* Hügelandeutung */}
      <path
        d="M165 84 Q195 58 240 66"
        fill="none"
        stroke={url}
        strokeOpacity="0.6"
        strokeWidth="1.1"
      />
      {/* Schloss-Silhouette */}
      <g transform="translate(192,26)">
        <rect x="0" y="16" width="34" height="20" fill="none" stroke={url} strokeWidth="1.2" />
        <path
          d="M0 16 h5 v-5 h5 v5 h5 v-7 h4 v7 h5 v-5 h5 v5 h5 v-7 h5 v7"
          fill="none"
          stroke={url}
          strokeWidth="1"
        />
        <rect x="-8" y="6" width="9" height="30" fill="none" stroke={url} strokeWidth="1.2" />
        <path d="M-8 6 L-3.5 -4 L1 6" fill="none" stroke={url} strokeWidth="1" />
      </g>
      {/* Brücke mit Bögen */}
      <line x1="2" y1="74" x2="204" y2="74" stroke={url} strokeWidth="1.6" />
      {arches.map((cx) => (
        <path key={cx} d={`M${cx - 18} 74 Q${cx} 54 ${cx + 18} 74`} fill="none" stroke={url} strokeWidth="1.2" />
      ))}
      {[2, 39, 78, 117, 156, 196] .map((x) => (
        <line key={x} x1={x} y1="74" x2={x} y2="80" stroke={url} strokeWidth="1.2" />
      ))}
      <BridgeTowers gradId={gradId} x={200} />
    </svg>
  );
}

// Feine Holzmaserung per SVG-Filter (Turbulence), als dezente Overlay-Textur
// statt reiner Flaechen-Gradienten – wirkt deutlich hochwertiger.
export function WoodGrainOverlay({ className }: { className?: string }) {
  const filterId = useId();
  return (
    <svg
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
      aria-hidden="true"
    >
      <filter id={filterId}>
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.9" numOctaves="2" seed="7" />
        <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${filterId})`} opacity="0.1" />
    </svg>
  );
}
