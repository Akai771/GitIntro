import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLocalStorage } from "@uidotdev/usehooks";
import { toast } from "sonner";
import { Bot, Check, Copy, FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Template } from "@/templates/types";
import { buildPrompt } from "@/templates/prompt";

const MAX_BYTES = 200_000;

interface Props {
  template: Template;
  data: Record<string, string>;
  /** Called when the person is already in Blank Canvas, so the file loads in place. */
  onLoadMarkdown: (md: string) => void;
}

export default function AiPromptDialog({ template, data, onLoadMarkdown }: Props) {
  const [open, setOpen] = useState(false);
  const [withData, setWithData] = useState(true);
  const [copied, setCopied] = useState(false);
  const [drag, setDrag] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const [drafts, setDrafts] = useLocalStorage<Record<string, Record<string, string>>>("readme-drafts", {});

  const prompt = useMemo(() => (open ? buildPrompt(template, data, withData) : ""), [open, template, data, withData]);
  const inBlank = template.id === "blank";
  const blankHasWork = !inBlank && !!drafts.blank?.markdown?.trim();

  const copy = async () => {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const load = async (file?: File) => {
    if (!file) return;
    if (!/\.(md|markdown|txt)$/i.test(file.name)) return toast.error("Choose a .md file");
    if (file.size > MAX_BYTES) return toast.error("That file is over 200 KB");
    // Agents often answer with the README inside a ```markdown fence; unwrap it
    const text = (await file.text()).replace(/^\s*(`{3,})(?:markdown|md)?[ \t]*\n([\s\S]*?)\n\1\s*$/i, "$2");
    if (!text.trim()) return toast.error("That file is empty");
    setOpen(false);
    if (inBlank) {
      onLoadMarkdown(text);
    } else {
      setDrafts((all) => ({ ...all, blank: { markdown: text } }));
      navigate("/editor/blank");
    }
    toast.success(`Loaded ${file.name}`);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1.5 rounded-full px-3 text-muted-foreground">
          <Bot className="size-4" />
          <span className="hidden md:inline">Use with AI</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[88dvh] max-w-2xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-border px-6 py-5 text-left">
          <DialogTitle className="text-lg">Write it with your AI assistant</DialogTitle>
          <DialogDescription>
            A prompt for the {template.name} template. Paste it into ChatGPT, Claude or your coding agent, then bring the README back here.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <section>
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="flex items-baseline gap-2 text-[13px] font-medium">
                <span className="font-mono text-[11px] text-primary-ink">01</span> Copy the prompt
              </p>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" checked={withData} onChange={(e) => setWithData(e.target.checked)} className="accent-primary" />
                Include what I've filled in
              </label>
            </div>
            <div className="relative">
              <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-muted/50 p-4 pr-24 font-mono text-[12px] leading-relaxed text-muted-foreground ring-1 ring-border">
                {prompt}
              </pre>
              <Button size="sm" onClick={copy} className="absolute right-3 top-3 gap-1.5 rounded-full">
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </section>

          <section>
            <p className="mb-2 flex items-baseline gap-2 text-[13px] font-medium">
              <span className="font-mono text-[11px] text-primary-ink">02</span> Upload the result
            </p>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              onDragOver={(e) => (e.preventDefault(), setDrag(true))}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                load(e.dataTransfer.files[0]);
              }}
              className={`flex w-full flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-8 text-center transition-colors ${
                drag ? "border-primary bg-primary/10" : "border-border hover:bg-muted/40"
              }`}
            >
              <FileUp className="size-5 text-muted-foreground" />
              <span className="text-sm font-medium">Drop a README.md here, or click to choose</span>
              <span className="text-xs text-muted-foreground">
                {inBlank ? "Replaces the markdown in this editor." : "Opens in Blank Canvas so you can preview and edit it."}
                {blankHasWork && " This replaces your current Blank Canvas draft."}
              </span>
            </button>
            <input
              ref={fileInput}
              type="file"
              accept=".md,.markdown,.txt,text/markdown,text/plain"
              className="hidden"
              onChange={(e) => {
                load(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
