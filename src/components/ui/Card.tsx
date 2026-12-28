import type { ReactNode } from "react";

export type CardTone = "default" | "warning" | "accent";

const toneClass: Record<CardTone, string> = {
  default: "border-edge",
  warning: "border-warning",
  accent: "border-accent-2",
};

export function Card({
  children,
  className = "",
  tone = "default",
}: {
  children: ReactNode;
  className?: string;
  tone?: CardTone;
}) {
  return (
    <div className={`bg-card rounded-[14px] border p-3 ${toneClass[tone]} ${className}`}>
      {children}
    </div>
  );
}
