import React from "react";

export function Emblem({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Blason de la Commune de Karang Poste"
    >
      {/* Écu institutionnel */}
      <path
        d="M10 10C10 7.79086 11.7909 6 14 6H50C52.2091 6 54 7.79086 54 10V30C54 44.5 42.5 54.5 32 58C21.5 54.5 10 44.5 10 30V10Z"
        fill="#0B5D3B"
        stroke="#EAB308"
        strokeWidth="3"
      />
      {/* Bande tricolore sénégalaise en chef */}
      <rect x="13" y="9" width="12.6" height="6" rx="1" fill="#0B5D3B" />
      <rect x="25.6" y="9" width="12.8" height="6" fill="#EAB308" />
      <rect x="38.4" y="9" width="12.6" height="6" rx="1" fill="#DC2626" />
      {/* Étoile verte centrale sur la bande jaune */}
      <path
        d="M32 10L32.65 11.6H34.3L33 12.6L33.5 14.2L32 13.2L30.5 14.2L31 12.6L29.7 11.6H31.35L32 10Z"
        fill="#0B5D3B"
      />
      {/* Soleil levant doré (vitalité & carrefour) */}
      <circle cx="32" cy="31" r="8" fill="#EAB308" fillOpacity="0.9" />
      {/* Vagues du Saloum & Route transfrontalière */}
      <path
        d="M16 40C21 37 26 43 32 40C38 37 43 43 48 40"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M19 46C23.5 43.5 27.5 48.5 32 46C36.5 43.5 40.5 48.5 45 46"
        stroke="#EAB308"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
