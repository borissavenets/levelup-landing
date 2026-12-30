import { ImageResponse } from "next/og";
import { en } from "@/messages/en";

export const alt = en.meta.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Link preview card for messengers and social posts, in the app's neon style. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "radial-gradient(circle at 30% 0%, #2a1460, #07081a 65%)",
          color: "#e8ecff",
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 800, color: "#00e5ff", letterSpacing: 4 }}>LEVEL UP</div>
        <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.1, marginTop: 28, maxWidth: 1000 }}>{en.hero.title}</div>
        <div style={{ fontSize: 30, marginTop: 28, color: "#b9bfe8", maxWidth: 950 }}>{`${en.landing.eyebrow} · ${en.landing.facts.slice(1, 3).join(" · ")}`}</div>
        <div style={{ display: "flex", marginTop: 44, height: 14, width: 520, borderRadius: 7, background: "#1d2140" }}>
          <div style={{ width: "62%", borderRadius: 7, background: "linear-gradient(90deg, #00e5ff, #b14bff)" }} />
        </div>
      </div>
    ),
    size,
  );
}
