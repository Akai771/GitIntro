import { useEffect, useRef, useState } from "react";
import { Check, Copy, Moon, Sun } from "lucide-react";
import MarkdownPreview from "@uiw/react-markdown-preview";
import { useTheme } from "next-themes";
import type { Template, TemplateField, TemplateSection } from "@/templates/types";
import TechStackSelector from "@/components/TechStackSelector";
import { CodeBlock } from "@/components/ui/code-block";
import { DotGlyph } from "@/components/home/dots";

export type MobileTab = "edit" | "preview" | "markdown";

interface Props {
  template: Template;
  data: Record<string, string>;
  onChange: (field: string, value: string) => void;
  markdown: string;
  onCopy: () => void;
  mobileTab: MobileTab;
  /** Rendered under the last section, e.g. page-level options. */
  formFooter?: React.ReactNode;
}

const pad = (n: number) => String(n).padStart(2, "0");

// Same rule the form has always used to turn a field into a tech picker
const techType = (id: string): "languages" | "frameworks" | "all" | null => {
  const s = id.toLowerCase();
  if (!/language|skill|tech|framework|tool/.test(s)) return null;
  if (s.includes("framework") || s.includes("tool")) return "frameworks";
  if (s.includes("language")) return "languages";
  return "all";
};

const visible = (f: TemplateField, data: Record<string, string>) => !f.showWhen || !!data[f.showWhen];
const filled = (f: TemplateField, data: Record<string, string>) => !!data[f.id]?.trim();
/** Fields a person types into; checkboxes are options, not progress. */
const typed = (s: TemplateSection) => s.fields.filter((f) => f.type !== "checkbox");

const inputClass =
  "w-full rounded-lg bg-background px-3 text-sm ring-1 ring-border outline-none transition-shadow placeholder:text-muted-foreground/60 focus:ring-2 focus:ring-primary";

function Field({ f, data, onChange }: { f: TemplateField; data: Record<string, string>; onChange: Props["onChange"] }) {
  const tech = techType(f.id);
  if (tech) return <TechStackSelector id={f.id} label={f.label} value={data[f.id] || ""} onChange={(v) => onChange(f.id, v)} placeholder={f.placeholder} type={tech} />;
  const big = f.id === "markdown";
  return (
    <div>
      <label htmlFor={f.id} className="mb-2 block text-[13px] font-medium">
        {f.label}
        {f.required && <span className="ml-1 text-primary-ink">*</span>}
      </label>
      {f.type === "textarea" ? (
        <textarea
          id={f.id}
          rows={big ? 24 : 4}
          placeholder={f.placeholder}
          value={data[f.id] || ""}
          onChange={(e) => onChange(f.id, e.target.value)}
          className={`${inputClass} resize-y py-2.5 leading-relaxed ${big ? "font-mono text-[13px]" : ""}`}
        />
      ) : (
        <input
          id={f.id}
          type={f.type === "email" || f.type === "url" ? f.type : "text"}
          placeholder={f.placeholder}
          value={data[f.id] || ""}
          onChange={(e) => onChange(f.id, e.target.value)}
          className={`${inputClass} h-10`}
        />
      )}
      {f.description && <p className="mt-1.5 text-xs text-muted-foreground">{f.description}</p>}
    </div>
  );
}

/** Checkbox fields as toggle chips. */
function Options({ fields, data, onChange }: { fields: TemplateField[]; data: Record<string, string>; onChange: Props["onChange"] }) {
  return (
    <div>
      <p className="mb-2 text-[13px] font-medium">Widgets</p>
      <div className="flex flex-wrap gap-2">
        {fields.map((f) => {
          const on = data[f.id] === "true";
          return (
            <button
              key={f.id}
              type="button"
              role="switch"
              aria-checked={on}
              onClick={() => onChange(f.id, on ? "" : "true")}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full pl-2 pr-3 text-[13px] ring-1 transition-colors ${
                on ? "bg-primary/12 text-foreground ring-primary/50" : "text-muted-foreground ring-border hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              <span className={`grid size-4 place-items-center rounded-full transition-colors ${on ? "bg-primary text-primary-foreground" : "ring-1 ring-border"}`}>
                {on && <Check className="size-3" strokeWidth={3} />}
              </span>
              {f.label.replace(/^Show /i, "").replace(/^\w/, (c) => c.toUpperCase())}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SectionBlock({ s, i, data, onChange }: { s: TemplateSection; i: number; data: Record<string, string>; onChange: Props["onChange"] }) {
  const fields = s.fields.filter((f) => visible(f, data));
  const inputs = fields.filter((f) => f.type !== "checkbox");
  const options = fields.filter((f) => f.type === "checkbox");
  const t = typed(s);
  const done = t.filter((f) => filled(f, data)).length;
  return (
    <section id={`sec-${s.id}`} data-section={s.id} className="scroll-mt-4 border-b border-border py-9 last:border-0">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="flex items-baseline gap-3 text-lg font-medium tracking-tight">
          <span className="font-mono text-xs text-muted-foreground">{pad(i + 1)}</span>
          {s.title}
        </h2>
        {t.length > 0 && (
          <span className={`font-mono text-[11px] tabular-nums ${done === t.length ? "text-primary-ink" : "text-muted-foreground"}`}>
            {done}/{t.length}
          </span>
        )}
      </div>
      <div className="space-y-5">
        {inputs.map((f) => (
          <Field key={f.id} f={f} data={data} onChange={onChange} />
        ))}
        {options.length > 0 && <Options fields={options} data={data} onChange={onChange} />}
      </div>
    </section>
  );
}

function Rail({ sections, data, active, onJump }: { sections: TemplateSection[]; data: Record<string, string>; active: string; onJump: (id: string) => void }) {
  const all = sections.flatMap(typed);
  const done = all.filter((f) => filled(f, data)).length;
  return (
    <nav className="flex h-full flex-col justify-between gap-8 p-4" aria-label="Sections">
      <ol className="space-y-0.5">
        {sections.map((s, i) => {
          const on = s.id === active;
          return (
            <li key={s.id}>
              <button onClick={() => onJump(s.id)} className={`group w-full rounded-lg px-3 py-2.5 text-left transition-colors ${on ? "bg-muted/70" : "hover:bg-muted/40"}`}>
                <span className="flex items-baseline gap-2.5">
                  <span className={`font-mono text-[11px] ${on ? "text-primary-ink" : "text-muted-foreground"}`}>{pad(i + 1)}</span>
                  <span className={`truncate text-sm ${on ? "font-medium text-foreground" : "text-muted-foreground group-hover:text-foreground"}`}>{s.title}</span>
                </span>
                {/* One dot per field, lit once it has content: a tiny heatmap of the form */}
                <span className="mt-2 flex flex-wrap gap-[3px] pl-[1.65rem]">
                  {typed(s).map((f) => (
                    <span key={f.id} className={`size-[6px] rounded-[1.5px] transition-colors duration-300 ${filled(f, data) ? "bg-primary" : "bg-border"}`} />
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="px-3">
        <div className="flex items-baseline justify-between text-xs">
          <span className="text-muted-foreground">Filled in</span>
          <span className="font-mono tabular-nums">
            {done}/{all.length}
          </span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-border">
          <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${all.length ? (done / all.length) * 100 : 0}%` }} />
        </div>
      </div>
    </nav>
  );
}

function Preview({ markdown, onCopy, forceView }: { markdown: string; onCopy: () => void; forceView?: "preview" | "markdown" }) {
  const { resolvedTheme } = useTheme();
  const [view, setView] = useState<"preview" | "markdown">("preview");
  // GitHub has both themes: let people check the other one without flipping the site's
  const [mode, setMode] = useState<"light" | "dark" | null>(null);
  const [copied, setCopied] = useState(false);
  const colorMode = mode ?? (resolvedTheme === "dark" ? "dark" : "light");
  const shown = forceView ?? view;
  const dark = colorMode === "dark";

  const copy = () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
        {forceView ? (
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{forceView}</span>
        ) : (
          <div className="relative grid grid-cols-2 rounded-full bg-muted/60 p-1 text-[13px]">
            <span
              className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-background shadow-sm ring-1 ring-border transition-transform duration-300 ease-out"
              style={{ transform: view === "markdown" ? "translateX(100%)" : undefined }}
            />
            {(["preview", "markdown"] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} className={`relative z-10 px-4 py-1 capitalize transition-colors ${view === v ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {v}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-1">
          {shown === "preview" && (
            <button
              onClick={() => setMode(dark ? "light" : "dark")}
              className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={`Preview in GitHub's ${dark ? "light" : "dark"} theme`}
            >
              {dark ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
              <span className="hidden sm:inline">GitHub {colorMode}</span>
            </button>
          )}
          <button onClick={copy} className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto bg-muted/25 p-3 pb-24 sm:p-6 lg:pb-6">
        {!markdown.trim() ? (
          <div className="grid h-full place-items-center text-center">
            <div>
              <DotGlyph name="preview" size={6} gap={3} className="mx-auto" />
              <p className="mt-6 text-sm font-medium">Your README appears here</p>
              <p className="mt-1 text-sm text-muted-foreground">Start with your name.</p>
            </div>
          </div>
        ) : shown === "markdown" ? (
          <CodeBlock language="markdown" filename="README.md" code={markdown} />
        ) : (
          <div
            data-color-mode={colorMode}
            className={`mx-auto max-w-[880px] overflow-hidden rounded-xl ring-1 shadow-[0_24px_48px_-28px_rgba(0,0,0,0.45)] ${dark ? "bg-[#0d1117] ring-[#3d444d]" : "bg-white ring-[#d1d9e0]"}`}
          >
            <div className={`flex h-10 items-center gap-2 border-b px-4 text-xs font-semibold ${dark ? "border-[#3d444d] text-[#f0f6fc]" : "border-[#d1d9e0] text-[#1f2328]"}`}>
              <svg viewBox="0 0 16 16" className="size-3.5 opacity-70" fill="currentColor" aria-hidden>
                <path d="M0 1.75A.75.75 0 0 1 .75 1h4.253c1.227 0 2.317.59 3 1.501A3.743 3.743 0 0 1 11.006 1h4.245a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75h-4.507a2.25 2.25 0 0 0-1.591.659l-.622.621a.75.75 0 0 1-1.06 0l-.622-.621A2.25 2.25 0 0 0 5.258 13H.75a.75.75 0 0 1-.75-.75Zm7.251 10.324.004-5.073-.002-2.253A2.25 2.25 0 0 0 5.003 2.5H1.5v9h3.757a3.75 3.75 0 0 1 1.994.574ZM8.755 4.75l-.004 7.322a3.752 3.752 0 0 1 1.992-.572H14.5v-9h-3.495a2.25 2.25 0 0 0-2.25 2.25Z" />
              </svg>
              README.md
            </div>
            <div className="px-5 py-6 sm:px-8">
              <MarkdownPreview source={markdown} wrapperElement={{ "data-color-mode": colorMode }} style={{ backgroundColor: "transparent" }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function EditingComponent({ template, data, onChange, markdown, onCopy, mobileTab, formFooter }: Props) {
  const sections = [...template.sections].sort((a, b) => a.order - b.order);
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(sections[0]?.id ?? "");
  const rail = sections.length > 1;

  // Scroll-spy: the last section whose top has passed the top of the form
  useEffect(() => {
    const root = scroller.current;
    if (!root || !rail) return;
    const els = [...root.querySelectorAll<HTMLElement>("[data-section]")];
    const onScroll = () => {
      const atEnd = root.scrollTop + root.clientHeight >= root.scrollHeight - 2;
      const cur = atEnd ? els[els.length - 1] : els.filter((el) => el.offsetTop <= root.scrollTop + 48).pop();
      setActive(cur?.dataset.section ?? els[0]?.dataset.section ?? "");
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => root.removeEventListener("scroll", onScroll);
  }, [template.id, rail]);

  // Scroll the form only: scrollIntoView would also scroll the window
  const jump = (id: string) => {
    const el = document.getElementById(`sec-${id}`);
    if (el && scroller.current) scroller.current.scrollTo({ top: el.offsetTop, behavior: "smooth" });
  };

  return (
    <div className={`grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] ${rail ? "xl:grid-cols-[210px_minmax(0,1fr)_minmax(0,1.2fr)]" : ""}`}>
      {rail && (
        <aside className="hidden min-h-0 overflow-y-auto border-r border-border xl:block">
          <Rail sections={sections} data={data} active={active} onJump={jump} />
        </aside>
      )}

      <div ref={scroller} className={`relative min-h-0 overflow-y-auto border-border lg:border-r ${mobileTab === "edit" ? "" : "hidden lg:block"}`}>
        <div className="mx-auto max-w-xl px-5 pb-28 sm:px-8 lg:pb-16">
          {sections.map((s, i) => (
            <SectionBlock key={s.id} s={s} i={i} data={data} onChange={onChange} />
          ))}
          {formFooter}
        </div>
      </div>

      <div className={`min-h-0 ${mobileTab === "edit" ? "hidden lg:block" : ""}`}>
        <div className="hidden h-full lg:block">
          <Preview markdown={markdown} onCopy={onCopy} />
        </div>
        {mobileTab !== "edit" && (
          <div className="h-full lg:hidden">
            <Preview markdown={markdown} onCopy={onCopy} forceView={mobileTab} />
          </div>
        )}
      </div>
    </div>
  );
}
