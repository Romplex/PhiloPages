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

export function ShelfSconce({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  const gradId = useId();
  return (
    <svg viewBox="0 0 20 36" className={className} aria-hidden="true">
      <GoldDefs id={gradId} />
      <path d="M10 36V18M4 18h12l-2-4H6l-2 4Z" fill={`url(#${gradId})`} />
      <path d="M10 18c-1.5-3-1.5-6 0-9" fill="none" stroke={`url(#${gradId})`} strokeWidth="1" />
      <path
        d="M10 9c-2 2-3 4-2 6 0.6 1.3 2 1.8 2 1.8s1.4-0.5 2-1.8c1-2 0-4-2-6Z"
        fill="#ffdf8a"
        className="shelf-flame"
        style={{ animationDelay: `${delay}s` }}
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

// Dekorativer Kaminkamin neben dem Regal: Steinsims per CSS-Gradienten,
// flackerndes Feuer per wiederverwendeter .shelf-flame-Keyframe.
export function Fireplace({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)} aria-hidden="true">
      <div className="absolute inset-0 rounded-t-[45%] bg-[linear-gradient(160deg,#6b5847_0%,#453626_55%,#2b2015_100%)] shadow-[0_14px_26px_rgba(0,0,0,0.55)]" />
      <div className="absolute inset-x-[-10%] top-[20%] h-[7%] rounded-[2px] bg-[linear-gradient(180deg,#7a6552,#3c3025)] shadow-[0_4px_8px_rgba(0,0,0,0.45)]" />
      <div className="absolute inset-x-[16%] top-[30%] bottom-[8%] overflow-hidden rounded-t-[55%] bg-[radial-gradient(ellipse_at_50%_100%,#2a1208_0%,#140a06_75%)]">
        <div
          className="shelf-flame absolute inset-x-[14%] bottom-0 h-[75%] rounded-t-full bg-[radial-gradient(ellipse_at_50%_100%,#ffe29a_0%,#ff9d3c_40%,#d4480f_75%,transparent_100%)]"
          style={{ animationDuration: "2.2s" }}
        />
        <div
          className="shelf-flame absolute inset-x-[40%] bottom-0 h-[55%] rounded-t-full bg-[radial-gradient(ellipse_at_50%_100%,#fff3c4_0%,#ffb347_45%,#c23a0d_80%,transparent_100%)]"
          style={{ animationDelay: "0.6s", animationDuration: "2.6s" }}
        />
        <div className="pointer-events-none absolute inset-0 animate-[shelf-glow-pulse_3.4s_ease-in-out_infinite] bg-[radial-gradient(ellipse_at_50%_100%,rgba(255,170,80,0.55)_0%,transparent_70%)]" />
      </div>
    </div>
  );
}

// Teppich unterm Regal, damit das Kabinett sichtbar "im Raum steht".
export function ShelfRug({ className }: { className?: string }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 300 56"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <radialGradient id={gradId} cx="50%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#7a2330" />
        <stop offset="65%" stopColor="#4a1620" />
        <stop offset="100%" stopColor="#2e0e15" />
      </radialGradient>
      <ellipse cx="150" cy="26" rx="148" ry="22" fill={`url(#${gradId})`} opacity="0.9" />
      <ellipse
        cx="150"
        cy="26"
        rx="148"
        ry="22"
        fill="none"
        stroke="#d9b24c"
        strokeOpacity="0.4"
        strokeWidth="1.5"
      />
      <ellipse
        cx="150"
        cy="26"
        rx="112"
        ry="14"
        fill="none"
        stroke="#d9b24c"
        strokeOpacity="0.25"
        strokeWidth="1"
      />
    </svg>
  );
}
