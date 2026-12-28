// The kid's hero, as in the app: the frame brightens and gains a mark with each level.
const LOOKS = [
  { ring: "#8a90b8", glow: null, mark: null },
  { ring: "#00e5ff", glow: "#00e5ff", mark: "⚡" },
  { ring: "#b14bff", glow: "#b14bff", mark: "🔥" },
  { ring: "#ffd166", glow: "#ffd166", mark: "🔥" },
  { ring: "#ff7a3d", glow: "#ff5c8a", mark: "👑" },
  { ring: "conic-gradient(#ff5c8a, #ffd166, #3ef0a0, #00e5ff, #b14bff, #ff5c8a)", glow: "#e8ecff", mark: "🏆" },
];

export function HeroAvatar({ level, emoji = "🐺", size = 56 }: { level: number; emoji?: string; size?: number }) {
  const look = LOOKS[Math.max(0, Math.min(level, LOOKS.length - 1))];
  const ring = Math.max(2, Math.round(size / 18));
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center rounded-full transition-all duration-500"
      style={{
        width: size,
        height: size,
        background: look.ring,
        padding: ring,
        boxShadow: look.glow ? `0 0 ${Math.round(size / 4)}px ${look.glow}99` : undefined,
      }}
      aria-hidden="true"
    >
      <span className="flex h-full w-full items-center justify-center rounded-full bg-card-solid" style={{ fontSize: Math.round(size * 0.55) }}>
        {emoji}
      </span>
      {look.mark && (
        <span className="absolute -right-1 -top-1 leading-none" style={{ fontSize: Math.round(size * 0.32) }}>
          {look.mark}
        </span>
      )}
    </span>
  );
}
