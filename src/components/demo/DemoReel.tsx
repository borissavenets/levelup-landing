"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HeroAvatar } from "@/components/preview/HeroAvatar";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { en } from "@/messages/en";
import { DEMO_SCENES, type DemoSceneId } from "@/domain/demo-timeline";

// A scripted 30-second walk through the product loop, recorded to video for the landing and for ads.
// Design size 360×640 (9:16); the page scales it up to the recording viewport.

const t = en.demo;

const SCENES = DEMO_SCENES;
type SceneId = DemoSceneId;

/** Elapsed ms within the current scene, ticking every 100ms. */
function useClock(running: boolean) {
  const [ms, setMs] = useState(0);
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const id = setInterval(() => setMs(performance.now() - start), 100);
    return () => clearInterval(id);
  }, [running]);
  return ms;
}

export function DemoReel({ loop = true }: { loop?: boolean }) {
  const [i, setI] = useState(0);
  // Wall-clock start of the reel, read by the recording script to trim the video exactly at scene 1.
  useEffect(() => {
    (window as unknown as { __reelStart?: number }).__reelStart ??= Date.now();
  }, []);
  useEffect(() => {
    const id = setTimeout(() => setI((n) => (n + 1 < SCENES.length ? n + 1 : loop ? 0 : n)), SCENES[i].ms);
    return () => clearTimeout(id);
  }, [i, loop]);
  const scene = SCENES[i].id;
  return (
    <div
      className="relative flex h-[640px] w-[360px] flex-col overflow-hidden font-body text-ink"
      style={{ backgroundImage: "radial-gradient(circle at 30% 0%, #241255, #07081a 65%)" }}
      data-scene={scene}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={scene}
          className="absolute inset-0 flex flex-col"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.35 }}
        >
          <Scene id={scene} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Scene({ id }: { id: SceneId }) {
  switch (id) {
    case "intro": return <Intro />;
    case "wish": return <Wish />;
    case "challenge": return <ChallengeReady />;
    case "missions": return <Missions />;
    case "confirm": return <Confirm />;
    case "levelup": return <LevelUp />;
    case "reward": return <Reward />;
    case "outro": return <Outro />;
  }
}

function Caption({ step, text }: { step?: number; text: string }) {
  return (
    <div className="px-6 pt-10">
      {step && (
        <div className="font-display text-xs font-extrabold uppercase tracking-widest text-accent-2">
          Step {step} · {en.landing.how[step - 1].title.replace(/\.$/, "")}
        </div>
      )}
      <div className="mt-1 font-display text-[26px] font-extrabold leading-tight">{text}</div>
    </div>
  );
}

function Phone({ children, who }: { children: ReactNode; who: string }) {
  return (
    <div className="mx-5 mt-5 flex flex-1 flex-col gap-3 rounded-[28px] border border-edge bg-app/80 p-4 pb-5 shadow-[0_0_40px_color-mix(in_srgb,var(--color-accent-2)_30%,transparent)]">
      <div className="flex items-center justify-between">
        <span className="font-display text-sm font-extrabold text-accent drop-shadow-[0_0_8px_var(--color-accent)]">LEVEL UP</span>
        <span className="rounded-full border border-edge px-2 py-0.5 text-[10px] font-semibold text-ink/70">{who}</span>
      </div>
      {children}
    </div>
  );
}

function Tap({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          className="pointer-events-none absolute right-3 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full border-2 border-white/80 bg-white/25"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.4, 1.1, 1], opacity: [0, 1, 0.9] }}
          exit={{ opacity: 0, scale: 1.4 }}
          transition={{ duration: 0.4 }}
        />
      )}
    </AnimatePresence>
  );
}

function Intro() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
      <div className="font-display text-4xl font-extrabold text-accent drop-shadow-[0_0_14px_var(--color-accent)]">LEVEL UP</div>
      <div className="font-display text-[28px] font-extrabold leading-tight">{t.introTitle}</div>
      <div className="text-sm text-ink/70">{t.introText}</div>
    </div>
  );
}

function Wish() {
  const ms = useClock(true);
  const picked = ms > 1100;
  const focus = ms > 2200;
  const built = ms > 3300;
  return (
    <>
      <Caption step={1} text={t.wishCaption} />
      <Phone who={t.parent}>
        <div className="text-xs font-semibold text-ink/70">{t.wishQuestion}</div>
        <div className="grid grid-cols-3 gap-2">
          {t.wishes.map((w, n) => {
            const active = picked && n === 0;
            return (
              <div key={w.title} className={`relative flex flex-col items-center gap-1 rounded-[12px] border p-2 text-center text-[11px] transition ${active ? "border-accent bg-accent/10" : "border-edge bg-card"}`}>
                <span className="text-xl">{w.emoji}</span>
                {w.title}
                {n === 0 && <Tap show={ms > 800 && ms < 1400} />}
              </div>
            );
          })}
        </div>
        <div className="text-xs font-semibold text-ink/70">{t.focusQuestion}</div>
        <div className="flex flex-wrap gap-1.5">
          {t.focus.map((f, n) => (
            <span key={f} className={`relative rounded-full border px-2.5 py-1 text-[11px] transition ${focus && n === 1 ? "border-accent bg-accent/10 text-accent" : "border-edge bg-card-solid"}`}>
              {f}
              {n === 1 && <Tap show={ms > 1900 && ms < 2500} />}
            </span>
          ))}
        </div>
        <AnimatePresence>
          {picked && (
            <motion.div className="rounded-[12px] border border-edge bg-card p-3 text-xs" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <div className="text-ink/60">{t.goalLabel}</div>
              <div className="mt-1 font-semibold">🚲 {t.goalText}</div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className={`relative mt-auto flex min-h-10 items-center justify-center rounded-[12px] bg-gradient-to-r from-accent to-accent-2 font-display text-xs font-extrabold text-[#05060d] transition ${built ? "scale-95" : ""}`}>
          {built ? t.built : t.build}
          <Tap show={ms > 3000 && ms < 3600} />
        </div>
      </Phone>
    </>
  );
}

function ChallengeReady() {
  const ms = useClock(true);
  return (
    <>
      <Caption step={2} text={t.challengeCaption} />
      <Phone who={t.parent}>
        <div className="font-display text-base font-extrabold">{t.challengeTitle}</div>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {t.challengeMeta.map((m) => (
            <span key={m} className="rounded-full border border-edge bg-card-solid px-2.5 py-1">{m}</span>
          ))}
        </div>
        <div className="text-[11px] font-semibold tracking-wide text-ink/60">{t.challengeTasks}</div>
        {t.challengeMissions.map((m, n) => (
          <motion.div
            key={m.title}
            className="flex items-center justify-between rounded-[12px] border border-edge bg-card-solid px-3 py-2 text-sm"
            initial={{ opacity: 0, x: -12 }}
            animate={ms > 300 + n * 450 ? { opacity: 1, x: 0 } : {}}
          >
            <span>{m.title}</span>
            <span className="text-[10px] text-ink/60">{m.when}</span>
          </motion.div>
        ))}
        <motion.div
          className="mt-auto rounded-[12px] border border-accent-2 bg-card p-3 text-xs"
          initial={{ opacity: 0 }}
          animate={ms > 1900 ? { opacity: 1 } : {}}
        >
          🚲 {t.rewardName} · <span className="text-ink/70">{t.challengeRule}</span>
        </motion.div>
      </Phone>
    </>
  );
}

function Missions() {
  const ms = useClock(true);
  const done = [ms > 1300, ms > 2700, ms > 4100];
  const xp = done.filter(Boolean).length * 10;
  return (
    <>
      <Caption step={3} text={t.missionsCaption} />
      <Phone who={t.kid}>
        <div className="flex items-center gap-3">
          <HeroAvatar level={0} size={48} />
          <div>
            <div className="text-xs text-ink/70">{en.landing.exampleKid}</div>
            <div className="font-display text-xs font-extrabold">LVL 1 · ROOKIE</div>
          </div>
          <div className="ml-auto font-display text-sm font-extrabold text-accent">{xp} XP</div>
        </div>
        <ProgressBar value={xp / 40} />
        <div className="text-[11px] font-semibold tracking-wide text-ink/60">{en.preview.todayTitle}</div>
        {t.missions.map((m, n) => (
          <div key={m} className={`relative flex min-h-11 items-center gap-3 rounded-[12px] border px-3 text-sm transition ${done[n] ? "border-success bg-success/10 text-success" : "border-edge bg-card-solid"}`}>
            <span className="flex-1">{m}</span>
            <span>{done[n] ? "✓" : "○"}</span>
            <AnimatePresence>
              {done[n] && ms < 1300 + n * 1400 + 900 && (
                <motion.span className="absolute right-10 font-display text-xs font-extrabold text-accent" initial={{ opacity: 0, y: 0 }} animate={{ opacity: 1, y: -16 }} exit={{ opacity: 0 }}>
                  +10 XP
                </motion.span>
              )}
            </AnimatePresence>
            <Tap show={ms > 1000 + n * 1400 && ms < 1600 + n * 1400} />
          </div>
        ))}
        <div className="mt-auto rounded-[12px] border border-edge bg-card p-3 text-xs">
          🚲 {t.rewardName} · <span className={done[2] ? "text-success" : "text-ink/60"}>{done[2] ? t.waitingReview : t.inProgress}</span>
        </div>
      </Phone>
    </>
  );
}

function Confirm() {
  const ms = useClock(true);
  const notified = ms > 500;
  const confirmed = ms > 3000;
  return (
    <>
      <Caption step={3} text={t.confirmCaption} />
      <div className="relative mx-5 mt-5 flex flex-1 flex-col gap-3">
        <AnimatePresence>
          {notified && (
            <motion.div
              className="flex items-center gap-3 rounded-[16px] border border-edge bg-card-solid/95 p-3 shadow-lg"
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-accent to-accent-2 text-sm font-extrabold text-[#05060d]">LU</span>
              <div className="text-xs">
                <div className="font-semibold">{t.notifTitle}</div>
                <div className="text-ink/70">{t.notifText}</div>
              </div>
              <span className="ml-auto text-[10px] text-ink/50">{t.now}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex flex-col gap-3 rounded-[20px] border border-accent-2 bg-card p-4">
          <div className="text-xs text-ink/60">{t.parent}</div>
          <div className="text-sm font-semibold">{t.reviewTitle}</div>
          {t.missions.map((m) => (
            <div key={m} className="rounded-[10px] border border-edge bg-card-solid px-3 py-2 text-xs">✓ {m}</div>
          ))}
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <span className={`relative flex min-h-10 items-center justify-center rounded-[10px] transition ${confirmed ? "bg-success text-[#05060d]" : "bg-gradient-to-r from-accent to-accent-2 text-[#05060d]"}`}>
              {confirmed ? t.confirmed : t.confirm}
              <Tap show={ms > 2700 && ms < 3300} />
            </span>
            <span className="flex min-h-10 items-center justify-center rounded-[10px] border border-edge">{t.redo}</span>
          </div>
        </div>
        <div className="text-center text-xs text-ink/60">{t.confirmNote}</div>
      </div>
    </>
  );
}

function LevelUp() {
  const ms = useClock(true);
  const leveled = ms > 900;
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
      <div className="absolute left-6 top-10 font-display text-xs font-extrabold uppercase tracking-widest text-accent-2">
        Step 4 · {en.landing.how[3].title.replace(/\.$/, "")}
      </div>
      <motion.div animate={leveled ? { scale: [1, 1.25, 1] } : {}} transition={{ duration: 0.6 }}>
        <HeroAvatar level={leveled ? 1 : 0} size={120} />
      </motion.div>
      <AnimatePresence>
        {leveled && (
          <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-2">
            <div className="font-display text-4xl font-extrabold text-accent drop-shadow-[0_0_16px_var(--color-accent)]">LEVEL UP!</div>
            <div className="font-display text-lg font-extrabold">LVL 2 · FIGHTER</div>
            <div className="text-sm text-ink/70">{t.levelText}</div>
          </motion.div>
        )}
      </AnimatePresence>
      {[...Array(12)].map((_, n) => (
        <motion.span
          key={n}
          className="pointer-events-none absolute text-lg"
          style={{ left: `${8 + ((n * 37) % 84)}%`, top: "45%" }}
          initial={{ opacity: 0, y: 0 }}
          animate={leveled ? { opacity: [0, 1, 0], y: -160 - (n % 4) * 40 } : {}}
          transition={{ duration: 1.6, delay: 0.05 * n }}
        >
          {n % 3 === 0 ? "⭐" : n % 3 === 1 ? "✨" : "⚡"}
        </motion.span>
      ))}
    </div>
  );
}

function Reward() {
  const ms = useClock(true);
  const pct = Math.min(1, ms / 2200);
  const unlocked = ms > 2400;
  return (
    <>
      <Caption step={5} text={t.rewardCaption} />
      <div className="mx-5 mt-8 flex flex-col gap-4 rounded-[20px] border border-edge bg-card p-5">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span>🚲 {t.rewardName}</span>
          <span className="text-ink/70">{Math.round(pct * 100)}%</span>
        </div>
        <ProgressBar value={pct} />
        <div className="text-xs text-ink/60">{t.rewardWeeks}</div>
      </div>
      <AnimatePresence>
        {unlocked && (
          <motion.div
            className="mx-5 mt-5 flex flex-col items-center gap-2 rounded-[20px] border border-success bg-success/10 p-5 text-center"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
          >
            <div className="text-4xl">🎉</div>
            <div className="font-display text-xl font-extrabold text-success">{t.unlocked}</div>
            <div className="text-sm text-ink/80">{t.unlockedText}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Outro() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
      <div className="font-display text-4xl font-extrabold text-accent drop-shadow-[0_0_14px_var(--color-accent)]">LEVEL UP</div>
      <div className="font-display text-[26px] font-extrabold leading-tight">{t.outroTitle}</div>
      <div className="flex min-h-12 w-full items-center justify-center rounded-[14px] bg-gradient-to-r from-accent to-accent-2 font-display text-sm font-extrabold text-[#05060d] shadow-[0_0_24px_color-mix(in_srgb,var(--color-accent)_50%,transparent)]">
        {t.outroCta}
      </div>
      <div className="text-xs text-ink/60">{t.outroNote}</div>
    </div>
  );
}
