import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLocalStorage } from "@uidotdev/usehooks";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BookOpen } from "lucide-react";
import { useTitle } from "@/lib/useTitle";
import templates from "@/data/templateData";

const EASE = [0.22, 1, 0.36, 1] as const;
type T = (typeof templates)[number];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{children}</p>;
}

/** The template as GitHub shows it; hovering scrolls the screenshot to its end. */
function Preview({ t }: { t: T }) {
  return (
    <div className="group/preview overflow-hidden rounded-xl bg-background shadow-[0_30px_60px_-20px_rgba(0,0,0,0.35)] ring-1 ring-border">
      <div className="flex h-10 items-center gap-2 border-b border-border px-4 text-xs font-semibold">
        <BookOpen className="size-3.5 text-muted-foreground" />
        README.md
        <span className="ml-auto font-mono text-[10px] font-normal text-muted-foreground opacity-100 transition-opacity group-hover/preview:opacity-0">
          Hover to scroll
        </span>
      </div>
      <div className="relative h-[420px] overflow-hidden bg-[#0d1117]">
        <img
          src={t.image}
          alt={`${t.title} template preview`}
          className="w-full transition-transform duration-[2400ms] ease-in-out group-hover/preview:translate-y-[calc(-100%+420px)]"
        />
      </div>
    </div>
  );
}

export default function Templates() {
  useTitle("GitHub Profile README Templates (Free) – GitIntro");
  const navigate = useNavigate();
  const [drafts] = useLocalStorage<Record<string, Record<string, string>>>("readme-drafts", {});
  const [active, setActive] = useState(0);
  const hasDraft = (id: string) => !!drafts[id] && Object.keys(drafts[id]).length > 0;
  const draftCount = templates.filter((t) => hasDraft(t.id)).length;
  const open = (id: string) => navigate(`/editor/${id}`);
  const current = templates[active];

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <div className="container mx-auto px-6 pt-32 pb-24 md:pt-40">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="flex items-center justify-between border-b border-border pb-4"
        >
          <Eyebrow>GitHub README templates · {String(templates.length).padStart(2, "0")}</Eyebrow>
          <Eyebrow>{draftCount ? `${draftCount} draft${draftCount > 1 ? "s" : ""} saved` : "Step 1 of 2"}</Eyebrow>
        </motion.div>

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end">
          <h1 className="lg:col-span-8 text-[clamp(2.5rem,6vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
            {["Choose a", "starting shape."].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.08em]">
                <motion.span
                  className="block"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.1 + i * 0.12 }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.35 }}
            className="lg:col-span-4 max-w-sm text-muted-foreground leading-relaxed lg:pb-3"
          >
            Each template is a layout, not a lock-in. Pick the closest one; every section is editable afterwards.
          </motion.p>
        </div>

        {/* Index and preview */}
        <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12">
          <ol className="lg:col-span-5 border-t border-border">
            {templates.map((t, i) => {
              const on = i === active;
              const draft = hasDraft(t.id);
              return (
                <motion.li
                  key={t.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: EASE, delay: 0.4 + i * 0.05 }}
                  className="border-b border-border"
                >
                  <button
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => open(t.id)}
                    className="group relative isolate grid w-full grid-cols-[2.5rem_1fr_auto] items-start gap-x-4 py-6 text-left"
                  >
                    {/* The active row's marker slides between rows */}
                    {on && (
                      <motion.span
                        layoutId="row-marker"
                        transition={{ duration: 0.45, ease: EASE }}
                        className="absolute inset-y-3 -left-3 -right-3 -z-10 hidden rounded-xl bg-muted/60 lg:block"
                      />
                    )}
                    <span className={`pt-1 font-mono text-sm transition-colors ${on ? "text-primary-ink" : "text-muted-foreground"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="flex items-center gap-2.5">
                        <span className="text-xl font-medium tracking-tight md:text-2xl">{t.title}</span>
                        {draft && (
                          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-primary-ink ring-1 ring-primary/40">Draft</span>
                        )}
                      </span>
                      <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">{t.description}</span>
                      <span className="mt-3 flex flex-wrap gap-1.5">
                        {t.tags.map((tag) => (
                          <span key={tag} className="font-mono text-[11px] text-muted-foreground/80">
                            #{tag.toLowerCase()}
                          </span>
                        ))}
                      </span>
                    </span>
                    <span
                      className={`mt-1 grid size-9 place-items-center rounded-full ring-1 transition-all duration-300 ${
                        on ? "bg-foreground text-background ring-foreground" : "text-muted-foreground ring-border"
                      } group-hover:-rotate-45`}
                    >
                      <ArrowRight className="size-4" />
                    </span>
                  </button>
                  {/* Phones: the screenshot sits under its row */}
                  <button onClick={() => open(t.id)} className="mb-6 block w-full lg:hidden" aria-label={`Use ${t.title}`}>
                    <img src={t.image} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover object-top ring-1 ring-border" />
                  </button>
                </motion.li>
              );
            })}
          </ol>

          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-24">
              <div className="dot-field relative rounded-3xl bg-muted/30 p-10 ring-1 ring-border">
                <div className="mx-auto max-w-[440px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0, y: 18, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      <Preview t={current} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{current.title}</p>
                  <p className="text-xs text-muted-foreground">{hasDraft(current.id) ? "Draft saved in this browser" : "Opens in the editor"}</p>
                </div>
                <button
                  onClick={() => open(current.id)}
                  className="group inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-foreground pl-5 pr-2 text-sm font-medium text-background transition-transform active:scale-[0.98]"
                >
                  {hasDraft(current.id) ? "Continue editing" : "Use this template"}
                  <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:-rotate-45">
                    <ArrowRight className="size-3.5" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
