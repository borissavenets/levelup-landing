// Shared class strings for elements that aren't <NeonButton> (links, inputs).
export const primaryButton =
  "flex min-h-11 w-full items-center justify-center rounded-[13px] bg-gradient-to-r from-accent to-accent-2 px-4 py-3 text-center font-display text-xs font-extrabold tracking-wide text-[#05060d] shadow-[0_0_20px_color-mix(in_srgb,var(--color-accent)_45%,transparent)] transition disabled:cursor-not-allowed disabled:opacity-40";

export const secondaryButton =
  "flex min-h-11 w-full items-center justify-center rounded-[13px] border border-edge bg-card-solid px-4 py-3 text-center text-xs font-semibold tracking-wide text-ink transition disabled:cursor-not-allowed disabled:opacity-40";

// Width-free base so fixed-width fields (emoji, small selects) don't fight `w-full`.
export const inputBase =
  "min-w-0 rounded-[10px] border border-edge bg-card-solid py-2.5 text-base text-ink placeholder:text-ink/40 outline-none focus:border-accent sm:text-sm";

export const input = `${inputBase} w-full px-3`;

export const emojiInput = `${inputBase} w-12 shrink-0 px-1 text-center`;

export const label = "text-[11px] font-semibold uppercase tracking-wide text-ink/70";
