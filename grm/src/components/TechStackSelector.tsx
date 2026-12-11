import { useMemo, useRef, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { languagesData } from "@/data/languagesData";
import { frameworkToolsData } from "@/data/frameworkToolsData";

interface TechStackSelectorProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "languages" | "frameworks" | "all";
}

type Tech = { name: string; color: string; shield?: string; description?: string };

const badgeSrc = (t: Tech) =>
  `https://img.shields.io/badge/${encodeURIComponent(t.name.replace(/-/g, "--"))}-${t.color.replace("#", "")}?style=flat&logo=${t.shield || t.name.toLowerCase().replace(/\s+/g, "")}&logoColor=white`;

/** A controlled picker: the comma-separated value is the only state, so clearing it clears the chips. */
export default function TechStackSelector({ id, label, value, onChange, placeholder = "Search technologies", type = "all" }: TechStackSelectorProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const selected = useMemo(() => value.split(",").map((t) => t.trim()).filter(Boolean), [value]);
  const data: Tech[] = useMemo(
    () => {
      const all: Tech[] = type === "languages" ? languagesData : type === "frameworks" ? frameworkToolsData : [...languagesData, ...frameworkToolsData];
      // Some names are in both lists; keep the first
      return all.filter((t, i) => all.findIndex((o) => o.name === t.name) === i);
    },
    [type],
  );
  const find = (name: string) => data.find((t) => t.name.toLowerCase() === name.toLowerCase());

  const q = query.trim().toLowerCase();
  const matches = q
    ? data
        .filter((t) => t.name.toLowerCase().includes(q) && !selected.some((s) => s.toLowerCase() === t.name.toLowerCase()))
        .sort((a, b) => Number(!a.name.toLowerCase().startsWith(q)) - Number(!b.name.toLowerCase().startsWith(q)))
        .slice(0, 8)
    : [];

  const set = (list: string[]) => onChange(list.join(", "));
  const add = (name: string) => {
    const n = name.trim();
    if (!n || selected.some((s) => s.toLowerCase() === n.toLowerCase())) return;
    set([...selected, find(n)?.name ?? n]);
    setQuery("");
    setHi(0);
    input.current?.focus();
  };
  const remove = (name: string) => set(selected.filter((s) => s !== name));

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHi((h) => Math.min(h + 1, Math.max(0, matches.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHi((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      // The highlighted match, or what was typed when nothing matches
      add(matches[hi]?.name ?? query);
    } else if (e.key === "Backspace" && !query && selected.length) {
      remove(selected[selected.length - 1]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[13px] font-medium">
        {label}
      </label>
      <div
        className="relative rounded-lg bg-background ring-1 ring-border transition-shadow focus-within:ring-2 focus-within:ring-primary"
        onClick={() => input.current?.focus()}
      >
        <div className="flex flex-wrap items-center gap-1.5 p-2">
          {selected.map((name) => {
            const t = find(name);
            return (
              <span key={name} className="group/chip inline-flex items-center gap-1 rounded-md bg-muted/60 py-0.5 pl-1 pr-1.5">
                {t ? <img src={badgeSrc(t)} alt={name} className="h-5" /> : <span className="px-1 text-xs font-medium">{name}</span>}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    remove(name);
                  }}
                  aria-label={`Remove ${name}`}
                  className="grid size-4 place-items-center rounded text-muted-foreground hover:bg-background hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              </span>
            );
          })}
          <div className="flex min-w-[10rem] flex-1 items-center gap-2 px-1">
            {!selected.length && <Search className="size-4 shrink-0 text-muted-foreground" />}
            <input
              ref={input}
              id={id}
              value={query}
              placeholder={selected.length ? "Add more" : placeholder}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
                setHi(0);
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 120)}
              onKeyDown={onKey}
              role="combobox"
              aria-expanded={open && !!q}
              aria-controls={`${id}-list`}
              className="h-7 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {open && q && (
          <div id={`${id}-list`} role="listbox" className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl bg-popover p-1 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.35)] ring-1 ring-border">
            {matches.map((t, i) => (
              <button
                key={t.name}
                type="button"
                role="option"
                aria-selected={i === hi}
                onMouseEnter={() => setHi(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => add(t.name)}
                className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left ${i === hi ? "bg-muted" : ""}`}
              >
                <img src={badgeSrc(t)} alt="" className="h-5" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{t.name}</span>
                  {t.description && <span className="block truncate text-xs text-muted-foreground">{t.description}</span>}
                </span>
                <Plus className="size-4 text-muted-foreground" />
              </button>
            ))}
            {!matches.length && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => add(query)}
                className="flex w-full items-center gap-2 rounded-lg bg-muted px-2.5 py-2 text-left text-sm"
              >
                <Plus className="size-4" /> Add “{query.trim()}” as a custom badge
              </button>
            )}
          </div>
        )}
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">Type to search · Enter to add · Backspace removes the last one</p>
    </div>
  );
}
