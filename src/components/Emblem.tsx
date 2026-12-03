import React from "react";
import Image from "next/image";

export function Emblem({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <Image
      src="/logo-karang.png"
      alt="Logo officiel de la Commune de Karang Poste"
      width={80}
      height={80}
      className={`${className} rounded-full object-contain`}
      priority
    />
  );
}
