import type { ReactNode } from "react";

export type NeonButtonVariant = "primary" | "secondary" | "danger";

const variantClass: Record<NeonButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-accent to-accent-2 text-[#05060d] shadow-[0_0_20px_color-mix(in_srgb,var(--color-accent)_45%,transparent)] font-display font-extrabold",
  secondary: "border border-edge bg-card-solid text-ink font-semibold",
  danger: "border border-danger bg-card-solid text-danger font-semibold",
};

export function NeonButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  variant?: NeonButtonVariant;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`min-h-11 w-full rounded-[13px] px-4 py-3 text-center text-xs tracking-wide transition disabled:cursor-not-allowed disabled:opacity-40 ${variantClass[variant]}`}
    >
      {children}
    </button>
  );
}
