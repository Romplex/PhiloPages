"use client";

// Handgezeichnete Gold-Verzierungen fuer das Bücherregal-Kabinett: reines
// Inline-SVG statt Bild-Assets (lizenzfrei, static-export-tauglich).

import { cloneElement, useId } from "react";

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
