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

// Heidelberger Skyline als solide Gold-Silhouette (Kirchturm, Altstadt,
// Brückenbögen, Brückentor) – eigene Komposition im Stil einer
// Skyline-Silhouette, nicht das Vorbild-Foto nachgezeichnet. Fenster/Bögen
// sind als separate, dunkel gefüllte Formen "ausgestanzt", damit sie wie
// echte Aussparungen wirken statt wie aufgemalte Flecken.
export function HeidelbergSkyline({ className }: { className?: string }) {
  const gradId = useId();
  const gold = `url(#${gradId})`;
  const cut = "#241509";

  return (
    <svg viewBox="0 0 480 130" className={cn("block", className)} aria-hidden="true">
      <GoldDefs id={gradId} />

      {/* Bäume */}
      <ellipse cx="16" cy="104" rx="11" ry="18" fill={gold} />
      <ellipse cx="464" cy="104" rx="11" ry="18" fill={gold} />

      {/* Kirchturm links */}
      <rect x="34" y="52" width="22" height="64" fill={gold} />
      <polygon points="45,8 59,52 31,52" fill={gold} />
      <circle cx="45" cy="6" r="2.2" fill={gold} />
      <rect x="41" y="88" width="4" height="10" fill={cut} />

      {/* Altstadt-Silhouette */}
      <polygon points="60,80 74,62 88,80" fill={gold} />
      <rect x="60" y="80" width="28" height="36" fill={gold} />

      <rect x="92" y="46" width="34" height="70" fill={gold} />
      <rect x="100" y="34" width="6" height="14" fill={gold} />
      <rect x="99" y="58" width="7" height="10" fill={cut} />
      <rect x="112" y="58" width="7" height="10" fill={cut} />
      <rect x="99" y="88" width="7" height="10" fill={cut} />
      <rect x="112" y="88" width="7" height="10" fill={cut} />

      <polygon points="128,64 150,46 172,64" fill={gold} />
      <rect x="128" y="64" width="44" height="52" fill={gold} />
      <rect x="137" y="80" width="8" height="12" fill={cut} />
      <rect x="155" y="80" width="8" height="12" fill={cut} />

      <rect x="176" y="76" width="30" height="40" fill={gold} />
      <rect x="187" y="90" width="7" height="10" fill={cut} />

      {/* geschwungene Linie über der Altstadt, wie im Vorbild */}
      <path
        d="M176 58 Q240 14 304 56"
        fill="none"
        stroke={gold}
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Brückentor */}
      <polygon points="325,32 339,58 311,58" fill={gold} />
      <rect x="311" y="58" width="28" height="58" fill={gold} />
      <circle cx="325" cy="30" r="2.2" fill={gold} />

      <polygon points="383,32 397,58 369,58" fill={gold} />
      <rect x="369" y="58" width="28" height="58" fill={gold} />
      <circle cx="383" cy="30" r="2.2" fill={gold} />

      <rect x="339" y="78" width="30" height="38" fill={gold} />
      <path d="M339 96 a15 15 0 0 1 30 0 v20 h-30 Z" fill={cut} />

      {/* Brückenbögen über die volle Breite */}
      <rect x="8" y="108" width="464" height="16" fill={gold} />
      {[36, 80, 124, 168, 212, 256, 300, 344, 388, 432].map((cx) => (
        <path
          key={cx}
          d={`M${cx - 18} 124 A 18 18 0 0 1 ${cx + 18} 124 Z`}
          fill={cut}
        />
      ))}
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
