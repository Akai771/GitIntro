import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useLocalStorage } from "@uidotdev/usehooks";
import { toast } from "sonner";
import { ArrowLeft, Download, HelpCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getTemplate } from "@/templates";
import type { Template } from "@/templates/types";
import EditingComponent, { type MobileTab } from "@/components/editingComponent";
import AiPromptDialog from "@/components/AiPromptDialog";
import { useTitle } from "@/lib/useTitle";
import { SITE } from "@/lib/site";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type Drafts = Record<string, Record<string, string>>;

const defaults = (t: Template) => Object.fromEntries(t.sections.flatMap((s) => s.fields.map((f) => [f.id, f.defaultValue ?? ""])));

// Optional credit line. Off unless the person turns it on; the setting is remembered for every template.
const CREDIT = `\n<p align="right"><sub>Made with <a href="${SITE}/?ref=readme">GitIntro</a></sub></p>\n`;
const withCredit = (md: string, on: boolean) => (on && md.trim() && !md.includes(new URL(SITE).host) ? `${md.trimEnd()}\n${CREDIT}` : md);

function CreditToggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <div className="mt-2 flex items-start justify-between gap-6 rounded-xl bg-muted/40 p-4 ring-1 ring-border">
      <label htmlFor="credit" className="cursor-pointer">
        <span className="block text-[13px] font-medium">Add a “Made with GitIntro” link</span>
        <span className="mt-1 block text-xs text-muted-foreground">A small line at the bottom of your README. It helps other developers find this free tool.</span>
      </label>
      <button
        id="credit"
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => set(!on)}
        className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-primary" : "bg-border"}`}
      >
        <span className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-background shadow transition-transform ${on ? "translate-x-4" : ""}`} />
      </button>
    </div>
  );
}

const STEPS: [string, React.ReactNode][] = [
  ["Create a repository named after your username", <>If you are <code className="rounded bg-muted px-1.5 py-0.5 text-xs">octocat</code>, the repo is <code className="rounded bg-muted px-1.5 py-0.5 text-xs">octocat/octocat</code>.</>],
  ["Make it public", "Profile READMEs only show from public repositories."],
  ["Add a README.md", "Tick “Add a README file” when you create it, or add one afterwards."],
  ["Paste and commit", "Copy the markdown from here into README.md and commit. It appears on your profile right away."],
];

function HowTo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1.5 rounded-full px-3 text-muted-foreground">
          <HelpCircle className="size-4" />
          <span className="hidden md:inline">How to publish</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-left text-lg">Put it on your GitHub profile</DialogTitle>
          <DialogDescription asChild>
            <ol className="mt-4 space-y-5 text-left text-sm text-muted-foreground">
              {STEPS.map(([title, body], i) => (
                <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-x-2">
                  <span className="font-mono text-xs leading-5 text-primary-ink">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <strong className="block font-medium text-foreground">{title}</strong>
                    <span className="mt-1 block">{body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

function Workspace({ template }: { template: Template }) {
  useTitle(`${template.name} – GitHub Profile README Template | GitIntro`);
  const [drafts, setDrafts] = useLocalStorage<Drafts>("readme-drafts", {});
  const [credit, setCredit] = useLocalStorage("gitintro-credit", false);
  // The draft is read once; after that this state is the source and autosave writes it back
  const [data, setData] = useState<Record<string, string>>(() => ({ ...defaults(template), ...drafts[template.id] }));
  const [saved, setSaved] = useState(true);
  const [tab, setTab] = useState<MobileTab>("edit");

  const onChange = useCallback((field: string, value: string) => {
    setData((d) => ({ ...d, [field]: value }));
    setSaved(false);
  }, []);

  useEffect(() => {
    if (saved) return;
    const t = setTimeout(() => {
      setDrafts((all) => ({ ...all, [template.id]: data }));
      setSaved(true);
    }, 600);
    return () => clearTimeout(t);
  }, [data, saved, setDrafts, template.id]);

  const markdown = useMemo(() => withCredit(template.generateMarkdown(data), credit), [template, data, credit]);

  const copy = useCallback(() => {
    navigator.clipboard.writeText(markdown);
    toast.success("Copied to clipboard");
  }, [markdown]);

  const download = () => {
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "README.md" });
    a.click();
    URL.revokeObjectURL(url);
    toast.success("README.md downloaded");
  };

  const reset = () => {
    const prev = data;
    setData(defaults(template));
    setSaved(false);
    toast("Draft cleared", { action: { label: "Undo", onClick: () => (setData(prev), setSaved(false)) } });
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background pt-16 text-foreground">
      <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/templates" aria-label="Back to templates" className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <ArrowLeft className="size-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{template.name}</p>
            <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground" aria-live="polite">
              <span className={`size-1.5 rounded-full transition-colors ${saved ? "bg-primary" : "bg-muted-foreground/50"}`} />
              {saved ? "Draft saved in this browser" : "Saving…"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <AiPromptDialog template={template} data={data} onLoadMarkdown={(md) => onChange("markdown", md)} />
          <HowTo />
          <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5 rounded-full px-3 text-muted-foreground" aria-label="Clear draft">
            <RotateCcw className="size-4" />
            <span className="hidden md:inline">Clear</span>
          </Button>
          <Button size="sm" onClick={download} className="ml-1 gap-1.5 rounded-full px-4">
            <Download className="size-4" />
            <span className="hidden sm:inline">Download</span>
          </Button>
        </div>
      </div>

      <EditingComponent template={template} data={data} onChange={onChange} markdown={markdown} onCopy={copy} mobileTab={tab} formFooter={<CreditToggle on={credit} set={setCredit} />} />

      {/* Phones: one pane at a time */}
      <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center lg:hidden">
        <div className="relative grid grid-cols-3 rounded-full bg-background/85 p-1 text-[13px] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.4)] ring-1 ring-border backdrop-blur-md">
          <span
            className="absolute inset-y-1 left-1 w-[calc((100%-8px)/3)] rounded-full bg-foreground transition-transform duration-300 ease-out"
            style={{ transform: `translateX(${["edit", "preview", "markdown"].indexOf(tab) * 100}%)` }}
          />
          {(["edit", "preview", "markdown"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`relative z-10 px-5 py-2 capitalize transition-colors ${tab === t ? "text-background" : "text-muted-foreground"}`}>
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Editor() {
  const { templateId } = useParams();
  const template = templateId ? getTemplate(templateId) : undefined;
  if (!template) return <Navigate to="/templates" replace />;
  // key: a fresh workspace (and draft read) per template
  return <Workspace key={template.id} template={template} />;
}
