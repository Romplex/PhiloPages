"use client";

// Handgezeichnete Gold-Verzierungen fuer das Bücherregal-Kabinett: reines
// Inline-SVG statt Bild-Assets (lizenzfrei, static-export-tauglich).

import { cloneElement, useId, type CSSProperties } from "react";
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

// Heidelberger Skyline als solide Gold-Silhouette – Komposition angelehnt an
// die vom Nutzer gezeigte Referenz-Silhouette (Kirchturm mit spitzem Turm,
// Altstadt-Giebelhäuser, Schlossturm mit Fahne, zwei schwingende
// Bogenlinien im Hintergrund, Brückentor mit zwei Rundtürmen, durchgehende
// Brücke mit großen Bögen) – eigene Zeichnung, nicht das Vorbild-Foto
// nachgezeichnet. Fenster/Türen/Bögen sind als separate, dunkel gefüllte
// Formen "ausgestanzt", damit sie wie echte Aussparungen wirken.
export function HeidelbergSkyline({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  const gradId = useId();
  const gold = `url(#${gradId})`;
  const cut = "#241509";

  const arches = [46, 118, 190, 262, 334, 406, 478, 550];

  return (
    <svg viewBox="0 0 600 170" className={cn("block", className)} style={style} aria-hidden="true">
      <GoldDefs id={gradId} />

      {/* Zwei schwingende Linien im Hintergrund, wie in der Vorlage – lang
          gezogen, überkreuzen sich leicht über der ganzen Komposition */}
      <path
        d="M70 92 Q300 8 530 86"
        fill="none"
        stroke={gold}
        strokeWidth="1.4"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
      <path
        d="M110 102 Q320 42 500 96"
        fill="none"
        stroke={gold}
        strokeWidth="1.4"
        strokeOpacity="0.8"
        strokeLinecap="round"
      />

      {/* Büsche an beiden Enden */}
      <ellipse cx="17" cy="120" rx="11" ry="16" fill={gold} />
      <ellipse cx="583" cy="120" rx="11" ry="16" fill={gold} />

      {/* Kirchturm mit spitzem Turmhelm, links (wie Heiliggeistkirche) */}
      <rect x="42" y="62" width="28" height="66" fill={gold} />
      <polygon points="42,62 56,14 70,62" fill={gold} />
      <line x1="56" y1="14" x2="56" y2="5" stroke={gold} strokeWidth="1.4" />
      <circle cx="56" cy="4" r="2.1" fill={gold} />
      <rect x="52" y="72" width="8" height="8" fill={cut} />
      <rect x="52" y="88" width="8" height="8" fill={cut} />
      <rect x="52" y="104" width="8" height="8" fill={cut} />
      <path d="M49 128 v-10 a7 7 0 0 1 14 0 v10 Z" fill={cut} />

      {/* Kleines Übergangshaus */}
      <polygon points="74,98 92,82 110,98" fill={gold} />
      <rect x="74" y="98" width="36" height="30" fill={gold} />
      <rect x="82" y="110" width="7" height="9" fill={cut} />
      <rect x="95" y="110" width="7" height="9" fill={cut} />

      {/* Altstadt-Giebelhaus A */}
      <polygon points="112,90 131,72 150,90" fill={gold} />
      <rect x="112" y="90" width="38" height="38" fill={gold} />
      <rect x="120" y="102" width="7" height="9" fill={cut} />
      <rect x="135" y="102" width="7" height="9" fill={cut} />

      {/* Schlossturm mit Zinnen und Fahne */}
      <rect x="150" y="40" width="34" height="88" fill={gold} />
      <rect x="151" y="33" width="7" height="7" fill={gold} />
      <rect x="163" y="33" width="7" height="7" fill={gold} />
      <rect x="175" y="33" width="7" height="7" fill={gold} />
      <line x1="167" y1="33" x2="167" y2="13" stroke={gold} strokeWidth="1.4" />
      <polygon points="167,13 186,19 167,25" fill={gold} />
      <rect x="159" y="54" width="7" height="9" fill={cut} />
      <rect x="172" y="54" width="7" height="9" fill={cut} />
      <rect x="159" y="70" width="7" height="9" fill={cut} />
      <rect x="172" y="70" width="7" height="9" fill={cut} />
      <rect x="159" y="86" width="7" height="9" fill={cut} />
      <rect x="172" y="86" width="7" height="9" fill={cut} />
      <rect x="159" y="102" width="7" height="9" fill={cut} />
      <rect x="172" y="102" width="7" height="9" fill={cut} />

      {/* Altstadt-Giebelhaus B */}
      <polygon points="184,96 207,76 230,96" fill={gold} />
      <rect x="184" y="96" width="46" height="32" fill={gold} />
      <rect x="193" y="108" width="7" height="9" fill={cut} />
      <rect x="208" y="108" width="7" height="9" fill={cut} />

      {/* Flaches Altstadthaus mit Fensterreihe */}
      <rect x="230" y="84" width="50" height="44" fill={gold} />
      <line x1="230" y1="84" x2="280" y2="84" stroke={cut} strokeOpacity="0.5" strokeWidth="1.5" />
      <rect x="237" y="96" width="7" height="9" fill={cut} />
      <rect x="251" y="96" width="7" height="9" fill={cut} />
      <rect x="265" y="96" width="7" height="9" fill={cut} />
      <rect x="237" y="111" width="7" height="9" fill={cut} />
      <rect x="251" y="111" width="7" height="9" fill={cut} />
      <rect x="265" y="111" width="7" height="9" fill={cut} />

      {/* Altstadt-Giebelhaus C */}
      <polygon points="280,92 305,70 332,92" fill={gold} />
      <rect x="280" y="92" width="52" height="36" fill={gold} />
      <rect x="289" y="104" width="7" height="9" fill={cut} />
      <rect x="304" y="104" width="7" height="9" fill={cut} />
      <rect x="319" y="104" width="7" height="9" fill={cut} />

      {/* Brückentor mit zwei Rundtürmen, rechts */}
      <rect x="430" y="70" width="30" height="58" fill={gold} />
      <polygon points="430,70 445,42 460,70" fill={gold} />
      <circle cx="445" cy="40" r="2.2" fill={gold} />
      <rect x="439" y="88" width="7" height="9" fill={cut} />

      <rect x="540" y="70" width="30" height="58" fill={gold} />
      <polygon points="540,70 555,42 570,70" fill={gold} />
      <circle cx="555" cy="40" r="2.2" fill={gold} />
      <rect x="549" y="88" width="7" height="9" fill={cut} />

      <rect x="460" y="92" width="80" height="36" fill={gold} />
      <path d="M482 128 v-14 a18 18 0 0 1 36 0 v14 Z" fill={cut} />
      <line x1="466" y1="104" x2="534" y2="104" stroke={cut} strokeOpacity="0.5" strokeWidth="1.3" />

      {/* Alte Brücke mit großen Bögen über die volle Breite */}
      <rect x="10" y="128" width="580" height="18" fill={gold} />
      <path
        d="M16 123 Q150 114 300 123 T584 123"
        fill="none"
        stroke={gold}
        strokeOpacity="0.6"
        strokeWidth="1.3"
      />
      {arches.map((cx) => (
        <path key={cx} d={`M${cx - 34} 170 A 34 34 0 0 1 ${cx + 34} 170 Z`} fill={cut} />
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
