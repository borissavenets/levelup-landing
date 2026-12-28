export function ProgressBar({ value }: { value: number }) {
  const pct = Math.round(Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0)) * 100);
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="h-2 overflow-hidden rounded-md bg-track"
    >
      <i
        className="block h-full bg-gradient-to-r from-accent to-accent-2 shadow-[0_0_10px_var(--color-accent)]"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
