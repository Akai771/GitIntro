import { Stage } from "@/components/stageshow/kit/stage";
import { Window, Bar } from "@/components/stageshow/kit/window";
import { Field } from "@/components/stageshow/kit/controls/Field";
import { Button } from "@/components/stageshow/kit/controls/Button";
import { States } from "@/components/stageshow/kit/motion/States";
import { BookOpen, Check, ChevronRight, Copy } from "lucide-react";
import type { Act } from "@/components/stageshow/kit/act";
import type { Theme } from "@/components/stageshow/kit/looks";
import "./hero-demo.css";

// The editor's one promise: type into the form, the README writes itself.
// Beats: the pointer focuses Name and types it (the preview heading follows
// key by key), adds Rust to the stack (its badge opens a slot in the
// preview), then copies the markdown (the button rolls to Copied).
// Real strings: URL, field labels and values, the tech tags, the preview
// heading, role and badges, the two buttons. Everything else is filler.

type S = { focus: boolean; name: string; rust: boolean; copied: boolean };

const NAME = "Ada Okafor";
const initial: S = { focus: false, name: "", rust: false, copied: false };
const POSTER: S = { focus: false, name: NAME, rust: true, copied: true };

const TAGS = ["TypeScript", "React", "Rust", "Go", "Python", "Docker"];
const ON = new Set(["TypeScript", "React"]);

const badge = (name: string, color: string, logo: string) =>
  `https://img.shields.io/badge/${encodeURIComponent(name)}-${color}?style=for-the-badge&logo=${logo}&logoColor=white`;

const BADGES = {
  ts: badge("TypeScript", "3178C6", "typescript"),
  react: badge("React", "20232A", "react"),
  rust: badge("Rust", "000000", "rust"),
};

// A believable year of commits: deterministic, denser toward recent weeks
const LEVELS = Array.from({ length: 26 * 5 }, (_, i) => {
  const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  const v = r * (0.6 + (i / 130) * 0.9);
  return v < 0.25 ? 0 : v < 0.5 ? 1 : v < 0.75 ? 2 : v < 1 ? 3 : 4;
});

async function script(a: Act<S>) {
  // Let the page's entrance finish before the pointer moves
  await a.wait(1800);
  a.mark("name");
  await a.move({ at: "name", x: 0.3, y: 0.5 });
  await a.click();
  await a.set({ focus: true });
  await a.wait(250);
  await a.type("name", NAME, { interval: 85 });
  await a.wait(500);

  a.mark("stack");
  await a.move({ at: "tag-rust", x: 0.5, y: 0.55 });
  await a.wait(150);
  await a.click();
  await a.set({ focus: false, rust: true });
  await a.wait(1100);

  a.mark("copy");
  await a.move({ at: "copy", x: 0.2, y: 0.6 });
  await a.wait(200);
  await a.click();
  await a.set({ copied: true });
  await a.move({ at: "rest", x: 0.5, y: 0.5 });
  await a.wait(1800);
}

export default function HeroDemo({ theme }: { theme: Theme }) {
  return (
    <Stage<S>
      width={1080}
      height={600}
      compact={{ below: 720, width: 358, height: 340 }}
      initial={initial}
      poster={POSTER}
      script={script}
      play="once"
      theme={theme}
      accent="#e8b58c"
      cursor={{ at: { wide: { x: 980, y: 560 }, compact: { x: 330, y: 320 } } }}
      className="gi-demo"
    >
      {(s, _rect, layout) => {
        const compact = layout === "compact";
        return (
          <>
            <div className="gi-mask">
            <Window url="gitintro-alt.vercel.app/editor/minimal" urlShape="pill" className="gi-win">
              <div className="gi-app">
                <div className="gi-bar">
                  <div className="gi-crumb">
                    {!compact && <span className="gi-crumb__dim">Templates</span>}
                    {!compact && <ChevronRight size={14} strokeWidth={1.75} />}
                    <span>Minimalist Dev</span>
                  </div>
                  <div className="gi-actions">
                    {!compact && <Button variant="secondary">Download</Button>}
                    <Button
                      variant="primary"
                      data-target="copy"
                      icon={<States value={s.copied ? "check" : "copy"} states={{ copy: <Copy size={14} strokeWidth={1.75} />, check: <Check size={14} strokeWidth={2} /> }} />}
                    >
                      {s.copied ? "Copied" : compact ? "Copy" : "Copy markdown"}
                    </Button>
                  </div>
                </div>

                <div className="gi-split">
                  <div className="gi-form">
                    {!compact && <div className="gi-section">Profile</div>}
                    <Field label={compact ? undefined : "Name"} value={s.name} placeholder="Your name" focused={s.focus} box={{ "data-target": "name", "data-cursor": "ibeam" }} />
                    {!compact && <Field label="Role" value="Systems engineer" />}
                    {!compact && <div className="gi-label">Tech stack</div>}
                    <div className="gi-tags">
                      {(compact ? TAGS.slice(0, 4) : TAGS).map((t) => {
                        const on = ON.has(t) || (t === "Rust" && s.rust);
                        return (
                          <span key={t} className="gi-tag" data-on={on || undefined} data-target={t === "Rust" ? "tag-rust" : undefined} data-cursor="pointer">
                            {t}
                          </span>
                        );
                      })}
                    </div>
                    {!compact && (
                      <>
                        <div className="gi-label">About</div>
                        <div className="gi-area">
                          <Bar w={220} h={6} tone={3} />
                          <Bar w={250} h={6} tone={3} />
                          <Bar w={160} h={6} tone={3} />
                        </div>
                      </>
                    )}
                  </div>

                  <div className="gi-preview">
                    <div className="gi-readme">
                      {!compact && <div className="gi-readme__head">
                        <BookOpen size={14} strokeWidth={1.75} />
                        <span>README.md</span>
                      </div>}
                      <div className="gi-readme__body">
                        <div className="gi-h1">
                          Hi, I'm {s.name ? <span>{s.name}</span> : <Bar w={140} h={10} tone={3} />}
                          {s.name.length === NAME.length && <span className="gi-wave"> 👋</span>}
                        </div>
                        {!compact && <div className="gi-sub">Systems engineer</div>}
                        {!compact && <div className="gi-h2">Tech stack</div>}
                        <div className="gi-badges">
                          <img src={BADGES.ts} alt="TypeScript" />
                          <img src={BADGES.react} alt="React" />
                          <span className="gi-slot" data-show={s.rust || undefined}>
                            <img src={BADGES.rust} alt="Rust" />
                          </span>
                        </div>
                        {!compact && (
                          <>
                            <div className="gi-h2">About me</div>
                            <div className="gi-lines">
                              <Bar w={380} h={6} tone={3} />
                              <Bar w={320} h={6} tone={3} />
                            </div>
                          </>
                        )}
                        {!compact && (
                          <div className="gi-graph" aria-hidden>
                            {Array.from({ length: 26 * 5 }, (_, i) => (
                              <i key={i} data-l={LEVELS[i]} />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Window>
            </div>
            <span data-target="rest" className="gi-rest" />
          </>
        );
      }}
    </Stage>
  );
}
