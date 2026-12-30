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
    <svg viewBox="0 0 480 140" className={cn("block", className)} aria-hidden="true">
      <GoldDefs id={gradId} />

      {/* Zwei Berge im Hintergrund (Königstuhl/Gaisberg-Silhouette), hinter
          allem anderen gezeichnet */}
      <path
        d="M66 96 Q190 16 322 88"
        fill="none"
        stroke={gold}
        strokeWidth="1.3"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
      <path
        d="M156 102 Q288 44 424 94"
        fill="none"
        stroke={gold}
        strokeWidth="1.3"
        strokeOpacity="0.75"
        strokeLinecap="round"
      />

      {/* Bäume */}
      <ellipse cx="16" cy="104" rx="10" ry="17" fill={gold} />
      <ellipse cx="466" cy="104" rx="10" ry="17" fill={gold} />

      {/* Kirchturm mit Zwiebelhaube, links */}
      <rect x="31" y="56" width="22" height="56" fill={gold} />
      <path d="M31 56 C31 39 34 29 42 13 C50 29 53 39 53 56 Z" fill={gold} />
      <line x1="42" y1="13" x2="42" y2="4" stroke={gold} strokeWidth="1.4" />
      <circle cx="42" cy="3" r="2" fill={gold} />
      <rect x="38" y="66" width="7" height="10" fill={cut} />
      <rect x="38" y="94" width="7" height="12" fill={cut} />

      {/* Kleines Giebelhaus als Übergang */}
      <polygon points="59,80 78,64 97,80" fill={gold} />
      <rect x="59" y="80" width="38" height="32" fill={gold} />
      <rect x="68" y="92" width="7" height="10" fill={cut} />
      <rect x="81" y="92" width="7" height="10" fill={cut} />

      {/* Altstadt-Giebelhaus */}
      <polygon points="150,70 180,48 210,70" fill={gold} />
      <rect x="150" y="70" width="60" height="42" fill={gold} />
      <rect x="160" y="84" width="7" height="10" fill={cut} />
      <rect x="177" y="84" width="7" height="10" fill={cut} />
      <rect x="194" y="84" width="7" height="10" fill={cut} />
      <rect x="177" y="98" width="7" height="10" fill={cut} />

      {/* Arkaden-Gebäude mit Bogenfenstern */}
      <rect x="214" y="86" width="86" height="26" fill={gold} />
      {[228, 250, 272, 294].map((cx) => (
        <path key={cx} d={`M${cx - 7} 112 L${cx - 7} 100 A 7 7 0 0 1 ${cx + 7} 100 L${cx + 7} 112 Z`} fill={cut} />
      ))}

      {/* Schlossturm mit Fahne und Zinnen */}
      <rect x="111" y="40" width="34" height="72" fill={gold} />
      <rect x="112" y="33" width="7" height="7" fill={gold} />
      <rect x="124" y="33" width="7" height="7" fill={gold} />
      <rect x="136" y="33" width="7" height="7" fill={gold} />
      <line x1="128" y1="33" x2="128" y2="12" stroke={gold} strokeWidth="1.4" />
      <polygon points="128,12 144,18 128,23" fill={gold} />
      <rect x="120" y="54" width="7" height="10" fill={cut} />
      <rect x="133" y="54" width="7" height="10" fill={cut} />
      <rect x="120" y="80" width="7" height="10" fill={cut} />
      <rect x="133" y="80" width="7" height="10" fill={cut} />

      {/* Brückentor mit zwei Türmen */}
      <polygon points="333,34 347,60 319,60" fill={gold} />
      <rect x="319" y="60" width="28" height="52" fill={gold} />
      <circle cx="333" cy="32" r="2.2" fill={gold} />
      <rect x="329" y="72" width="7" height="10" fill={cut} />

      <polygon points="391,34 405,60 377,60" fill={gold} />
      <rect x="377" y="60" width="28" height="52" fill={gold} />
      <circle cx="391" cy="32" r="2.2" fill={gold} />
      <rect x="395" y="72" width="7" height="10" fill={cut} />

      <rect x="347" y="80" width="30" height="32" fill={gold} />
      <path d="M347 96 a15 15 0 0 1 30 0 v16 h-30 Z" fill={cut} />

      {/* Neckar mit den Bögen der Alten Brücke über die volle Breite */}
      <rect x="8" y="112" width="464" height="18" fill={gold} />
      <path
        d="M14 115 Q240 108 466 115"
        fill="none"
        stroke={cut}
        strokeOpacity="0.5"
        strokeWidth="1"
      />
      {[32, 72, 112, 152, 192, 232, 272, 312, 352, 392, 432].map((cx) => (
        <path key={cx} d={`M${cx - 17} 130 A 17 17 0 0 1 ${cx + 17} 130 Z`} fill={cut} />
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
