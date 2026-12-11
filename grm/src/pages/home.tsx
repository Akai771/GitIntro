import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ReactLenis } from "lenis/react";
import { useTheme } from "next-themes";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useMediaQuery } from "@uidotdev/usehooks";
import HeroDemo from "@/components/home/HeroDemo";
import Grainient from "@/components/Grainient";
import { DotColumns, DotGlyph, DotRing, IsoSkyline, type GlyphName } from "@/components/home/dots";
import templates from "@/data/templateData";
import { languagesData } from "@/data/languagesData";
import { useTitle } from "@/lib/useTitle";
import { frameworkToolsData } from "@/data/frameworkToolsData";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ---------- small pieces ---------- */

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
      {children}
    </p>
  );
}

function Words({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.08em]">
          <motion.span
            className="inline-block"
            initial={{ y: "105%" }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE, delay: delay + i * 0.06 }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* ---------- hero ---------- */

function Hero() {
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section ref={ref} className="relative pt-32 md:pt-40">
      <div className="hero-grid pointer-events-none absolute inset-0 -z-10" />
      <motion.div style={{ y: copyY, opacity: copyOpacity }} className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="flex items-center justify-between border-b border-border pb-4 mb-10 md:mb-14"
        >
          <Eyebrow>GitHub profile README generator</Eyebrow>
          <Eyebrow>
            <span className="hidden sm:inline">Free · Open source · </span>No sign-up
          </Eyebrow>
        </motion.div>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <h1 className="lg:col-span-12 text-[clamp(2.6rem,7.4vw,7rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
            <Words text="Your GitHub profile," />
            <br />
            <Words text="written in" delay={0.2} />
            <span className="inline-block overflow-hidden align-bottom pb-[0.08em]">
              <motion.span
                className="inline-block text-primary-ink pr-2"
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
              >
                minutes.
              </motion.span>
            </span>
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
            className="lg:col-span-12 flex flex-col gap-7 md:flex-row md:items-end md:justify-between"
          >
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-md">
              Fill in a form, watch the README write itself, copy the markdown. No syntax to remember.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate("/templates")}
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-foreground pl-5 pr-2 text-sm font-medium text-background transition-transform active:scale-[0.98]"
              >
                Start building
                <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-rotate-45">
                  <ArrowRight className="size-3.5" />
                </span>
              </button>
              <a
                href="#templates"
                className="inline-flex h-11 items-center rounded-full px-5 text-sm font-medium text-foreground/80 ring-1 ring-border transition-colors hover:bg-muted/60"
              >
                See templates
              </a>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        style={{ y }}
        className="relative mx-auto mt-14 md:mt-20 max-w-[1080px] px-4 md:px-0"
      >
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.6 }}
        >
          <HeroDemo theme={resolvedTheme === "dark" ? "dark" : "light"} />
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ---------- proof: three ruled panels, drawn as dots ---------- */

const CATEGORY_NAMES: Record<string, string> = {
  backend: "Backend", testing: "Testing", frontend: "Frontend", devops: "DevOps", "ui-library": "UI libraries",
  api: "APIs", "build-tool": "Build tools", collaboration: "Collaboration", "package-manager": "Package managers",
  monitoring: "Monitoring", documentation: "Docs", "state-management": "State", css: "CSS", design: "Design",
  mobile: "Mobile", "code-quality": "Code quality",
};

const BY_KIND = Object.entries(
  frameworkToolsData.reduce<Record<string, number>>((m, t) => ((m[t.category] = (m[t.category] ?? 0) + 1), m), {}),
)
  .sort((x, y) => y[1] - x[1])
  .slice(0, 8)
  .map(([k, v]) => ({ label: CATEGORY_NAMES[k] ?? k, value: v }));

const WIDGETS = ["Profile views", "Activity graph", "Stats card", "Repos per language", "Productive time"];

function Panel({ n, chip, title, sub, children }: { n: string; chip: string; title: string; sub: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, ease: EASE }}
      className="flex flex-col p-6 md:p-8"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-muted-foreground">{n}</span>
        <span className="rounded-full px-2.5 py-0.5 text-xs text-primary-ink ring-1 ring-primary/50">{chip}</span>
      </div>
      <h3 className="mt-6 text-xl font-medium tracking-tight">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{sub}</p>
      <div className="mt-8 flex flex-1 items-end">
        <div className="w-full rounded-2xl bg-muted/30 p-5 ring-1 ring-border dot-field">{children}</div>
      </div>
    </motion.div>
  );
}

function Proof() {
  const total = languagesData.length + frameworkToolsData.length;
  return (
    <section className="container mx-auto px-6 mt-4 md:mt-0">
      <div className="overflow-hidden rounded-3xl ring-1 ring-border bg-background">
        <div className="grid divide-y divide-border lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          <Panel n="01" chip="Searchable" title={`${total}+ tech badges`} sub="Languages and tools, sorted by kind.">
            <DotColumns data={BY_KIND} />
          </Panel>
          <Panel n="02" chip="From your username" title="Your year, in your README" sub="Activity graphs and stats cards, pulled live.">
            <IsoSkyline />
          </Panel>
          <Panel n="03" chip="Open source" title="Free, start to finish" sub="No account, no paywall, no watermark.">
            <DotRing value={100} label="%" chip="Free" />
          </Panel>
        </div>
        <div className="flex flex-col gap-4 border-t border-border px-6 py-5 md:flex-row md:items-center md:justify-between md:px-8">
          <Eyebrow>Widgets you can switch on</Eyebrow>
          <div className="flex flex-wrap gap-2">
            {WIDGETS.map((w) => (
              <span key={w} className="rounded-full px-3 py-1 text-sm ring-1 ring-border transition-colors hover:bg-muted">
                {w}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- badge rows, driven by scroll ---------- */

const shield = (name: string, color: string, logo?: string) =>
  `https://img.shields.io/badge/${encodeURIComponent(name)}-${color.replace("#", "")}?style=for-the-badge${logo ? `&logo=${logo}&logoColor=white` : ""}`;

function BadgeRow({ items, x }: { items: { name: string; color: string; shield?: string }[]; x: MotionValue<string> }) {
  return (
    <motion.div style={{ x }} className="flex gap-2 w-max">
      {items.map((t) => (
        <img
          key={t.name}
          src={shield(t.name, t.color, t.shield)}
          alt={t.name}
          loading="lazy"
          className="h-7 w-auto rounded-[3px] transition-transform duration-300 hover:-translate-y-1"
        />
      ))}
    </motion.div>
  );
}

function Badges() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 25 });
  const x1 = useTransform(p, [0, 1], ["0%", "-35%"]);
  const x2 = useTransform(p, [0, 1], ["-35%", "0%"]);
  const x3 = useTransform(p, [0, 1], ["-5%", "-30%"]);
  const rows = [languagesData.slice(0, 22), frameworkToolsData.slice(0, 22), [...languagesData.slice(22, 34), ...frameworkToolsData.slice(22, 34)]];

  return (
    <section ref={ref} className="pt-28 md:pt-40 pb-8 md:pb-12 overflow-hidden">
      <div className="container mx-auto px-6 mb-14 grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <Eyebrow>Tech stack</Eyebrow>
          <h2 className="mt-4 text-4xl md:text-6xl font-semibold tracking-[-0.035em] leading-[1.02]">
            <Words text="Every stack," />
            <br />
            <Words text="already badged." delay={0.15} />
          </h2>
        </div>
        <p className="md:col-span-4 md:col-start-9 text-muted-foreground leading-relaxed">
          Pick your languages and tools from a searchable list. GitIntro writes the shields.io markup with the right colors and logos.
        </p>
      </div>
      <div className="flex flex-col gap-3 [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]">
        <BadgeRow items={rows[0]} x={x1} />
        <BadgeRow items={rows[1]} x={x2} />
        <BadgeRow items={rows[2]} x={x3} />
      </div>
    </section>
  );
}

/* ---------- how it works: sticky visual, scrolling steps ---------- */

const STEPS = [
  { title: "Pick a template", body: `${templates.length} layouts, from a quiet one-liner to a shell session. Each one is a starting point, not a cage.` },
  { title: "Fill in the blanks", body: "Name, role, stack, socials. Every field maps to a block of the README, and the preview updates as you type." },
  { title: "Copy the markdown", body: "One click puts clean, GitHub-flavored markdown on your clipboard. Paste it into your profile repo and push." },
];

function StepVisual({ step }: { step: number }) {
  return (
    <div className="relative aspect-[4/3.4] w-full overflow-hidden rounded-2xl bg-muted/50 ring-1 ring-border">
      {/* 1: a fanned stack of templates */}
      <motion.div
        className="absolute inset-0 grid place-items-center"
        animate={{ opacity: step === 0 ? 1 : 0, scale: step === 0 ? 1 : 0.96 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {templates.slice(0, 3).map((t, i) => (
          <motion.img
            key={t.id}
            src={t.image}
            alt=""
            className="absolute w-[58%] aspect-[4/3] object-cover object-top rounded-xl shadow-2xl ring-1 ring-black/5 bg-background"
            animate={step === 0 ? { rotate: [-7, 4, -1][i], x: [-56, 48, 0][i], y: [18, 6, -10][i] } : { rotate: 0, x: 0, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: step === 0 ? i * 0.06 : 0 }}
          />
        ))}
      </motion.div>

      {/* 2: fields that map to the README */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center p-8"
        animate={{ opacity: step === 1 ? 1 : 0, y: step === 1 ? 0 : 16 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="w-full max-w-sm space-y-4 rounded-xl bg-background p-6 shadow-xl ring-1 ring-border">
          {[
            ["Name", "Ada Okafor"],
            ["Role", "Systems engineer"],
            ["Currently", "Building a tiny database in Rust"],
          ].map(([l, v], i) => (
            <div key={l}>
              <p className="text-xs font-medium text-muted-foreground">{l}</p>
              <div className={`mt-1.5 flex h-10 items-center rounded-lg px-3 text-sm ring-1 ${i === 2 ? "ring-primary ring-2" : "ring-border"}`}>
                {v}
                {i === 2 && <span className="ml-0.5 h-4 w-px animate-pulse bg-foreground" />}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* 3: the markdown it writes */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center p-8"
        animate={{ opacity: step === 2 ? 1 : 0, y: step === 2 ? 0 : 16 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="w-full max-w-md overflow-hidden rounded-xl bg-[#0d1117] text-[#e6edf3] shadow-xl ring-1 ring-white/10">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-xs text-[#9198a1]">
            <span>README.md</span>
            <span className="text-primary">Copied</span>
          </div>
          <pre className="overflow-hidden p-5 font-mono text-[12.5px] leading-6">
            <span className="text-[#ff7b72]">#</span> Hi, I'm Ada Okafor 👋{"\n"}
            <span className="text-[#9198a1]">Systems engineer</span>
            {"\n\n"}
            <span className="text-[#ff7b72]">##</span> Tech stack{"\n"}
            <span className="text-[#a5d6ff]">![Rust](https://img.shields.io/…)</span>
            {"\n"}
            <span className="text-[#a5d6ff]">![TypeScript](https://img.shields.io/…)</span>
            {"\n\n"}
            <span className="text-[#ff7b72]">##</span> Currently{"\n"}
            Building a tiny database in Rust
          </pre>
        </div>
      </motion.div>
    </div>
  );
}

function Step({ i, active, onActive }: { i: number; active: boolean; onActive: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  // Dimming only means something beside the sticky visual (desktop)
  const lg = useMediaQuery("(min-width: 1024px)");
  useEffect(() => {
    if (inView) onActive(i);
  }, [inView, i, onActive]);
  return (
    <div ref={ref} className="lg:min-h-[70vh] flex flex-col justify-center py-10 lg:py-0">
      <motion.div animate={{ opacity: active || !lg ? 1 : 0.3 }} transition={{ duration: 0.4 }}>
        <span className="font-mono text-sm text-primary-ink">0{i + 1}</span>
        <h3 className="mt-3 text-3xl md:text-4xl font-semibold tracking-[-0.03em]">{STEPS[i].title}</h3>
        <p className="mt-4 max-w-md text-muted-foreground leading-relaxed">{STEPS[i].body}</p>
      </motion.div>
      <div className="mt-8 lg:hidden">
        <StepVisual step={i} />
      </div>
    </div>
  );
}

function HowItWorks() {
  const [active, setActive] = useState(0);
  return (
    <section id="how" className="container mx-auto px-6 py-20 md:py-32 scroll-mt-20">
      <Eyebrow>How it works</Eyebrow>
      <h2 className="mt-4 max-w-3xl text-4xl md:text-6xl font-semibold tracking-[-0.035em] leading-[1.02]">
        <Words text="Three steps. No markdown." />
      </h2>
      <div className="mt-12 lg:mt-0 grid lg:grid-cols-2 gap-16">
        <div>
          {STEPS.map((_, i) => (
            <Step key={i} i={i} active={active === i} onActive={setActive} />
          ))}
        </div>
        <div className="hidden lg:block">
          <div className="sticky top-[15vh] pt-[10vh]">
            <StepVisual step={active} />
            <div className="mt-5 flex gap-1.5">
              {STEPS.map((_, i) => (
                <span key={i} className="h-0.5 flex-1 overflow-hidden rounded-full bg-border">
                  <motion.span
                    className="block h-full bg-foreground"
                    animate={{ width: i <= active ? "100%" : "0%" }}
                    transition={{ duration: 0.5, ease: EASE }}
                  />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- templates: pinned, scrolled sideways ---------- */

function TemplateCard({ t, i }: { t: (typeof templates)[number]; i: number }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(`/editor/${t.id}`)}
      className="group relative w-[78vw] sm:w-[420px] shrink-0 snap-start text-left"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted ring-1 ring-border">
        <img
          src={t.image}
          alt={`${t.title} template`}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-background/90 opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100 ring-1 ring-border">
          <ArrowUpRight className="size-4" />
        </span>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="text-lg font-medium tracking-tight">{t.title}</h3>
        <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
    </button>
  );
}

function Templates() {
  const ref = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const [pad, setPad] = useState(24);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -dist]);
  const [prog, setProg] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", setProg);

  useEffect(() => {
    const measure = () => {
      // Line the first card up with the container's text edge
      const left = head.current ? head.current.getBoundingClientRect().left + 24 : 24;
      setPad(left);
      if (track.current) setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const header = (
    <div ref={head} className="container mx-auto px-6 flex items-end justify-between gap-6">
      <div>
        <Eyebrow>Templates</Eyebrow>
        <h2 className="mt-4 text-4xl md:text-6xl font-semibold tracking-[-0.035em] leading-[1.02]">
          <Words text="Start from a shape" />
          <br />
          <Words text="you like." delay={0.15} />
        </h2>
      </div>
      <span className="hidden md:block font-mono text-xs text-muted-foreground tabular-nums">
        {String(Math.min(templates.length, Math.max(1, Math.ceil(prog * templates.length)))).padStart(2, "0")} / {String(templates.length).padStart(2, "0")}
      </span>
    </div>
  );

  return (
    <section id="templates" className="scroll-mt-16">
      {/* Desktop: vertical scroll drives the row sideways */}
      <div ref={ref} className="relative hidden md:block h-[260vh]">
        <div className="sticky top-0 flex h-screen flex-col justify-center gap-12 overflow-hidden">
          {header}
          <motion.div ref={track} style={{ x, paddingLeft: pad, paddingRight: pad }} className="flex gap-6 w-max">
            {templates.map((t, i) => (
              <TemplateCard key={t.id} t={t} i={i} />
            ))}
          </motion.div>
        </div>
      </div>
      {/* Phones: a plain swipeable row */}
      <div className="md:hidden py-20">
        {header}
        <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4">
          {templates.map((t, i) => (
            <TemplateCard key={t.id} t={t} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- features as dot-matrix cards ---------- */

const FEATURES: { glyph: GlyphName; title: string; body: string }[] = [
  { glyph: "preview", title: "Live preview", body: "GitHub-accurate rendering beside the form, updated on every keystroke." },
  { glyph: "drafts", title: "Drafts that stay", body: "Your work is saved in the browser. Close the tab, come back later." },
  { glyph: "stats", title: "Stats, no URLs", body: "Switch on profile views, an activity graph or a stats card with a checkbox." },
  { glyph: "socials", title: "Socials, linked", body: "Add your handles once; GitIntro writes the badges and the links." },
  { glyph: "search", title: "Find any tool", body: "Search languages and frameworks by name and pick them into your stack." },
  { glyph: "export", title: "Export anywhere", body: "Copy to clipboard or download README.md, ready for your profile repo." },
];

function Features() {
  return (
    <section className="container mx-auto px-6 py-20 md:py-32">
      <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <Eyebrow>Inside the editor</Eyebrow>
          <h2 className="mt-4 text-4xl md:text-6xl font-semibold tracking-[-0.035em] leading-[1.02]">
            <Words text="Small things," />
            <br />
            <Words text="done properly." delay={0.15} />
          </h2>
        </div>
        <p className="max-w-sm text-muted-foreground leading-relaxed">The details that save you a tab of documentation every time you edit your profile.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <motion.article
            key={f.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: EASE, delay: (i % 3) * 0.06 }}
            className="group relative overflow-hidden rounded-2xl bg-muted/30 p-7 ring-1 ring-border transition-colors duration-500 hover:bg-muted/60"
          >
            <div className="dot-field absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <div className="relative">
              <DotGlyph name={f.glyph} size={6} gap={3} />
              <p className="mt-10 font-mono text-xs text-muted-foreground">0{i + 1}</p>
              <h3 className="mt-2 text-lg font-medium tracking-tight">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

/* ---------- closing call to action ---------- */

function Closing() {
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [48, 24]);
  return (
    <section ref={ref} className="container mx-auto px-4 md:px-6 pb-16">
      <motion.div style={{ scale, borderRadius: radius }} className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Grainient color1="#f3d2b3" color2="#e8b58c" color3="#1c1714" timeSpeed={0.15} grainAmount={0.08} contrast={1.25} />
        </div>
        <div className="relative flex min-h-[460px] md:min-h-[540px] flex-col justify-between p-8 md:p-14 text-[#1c1714]">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] opacity-70">Ready when you are</p>
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <h2 className="md:col-span-8 text-5xl md:text-7xl lg:text-8xl font-semibold tracking-[-0.045em] leading-[0.95]">
              Ship your profile tonight.
            </h2>
            <div className="md:col-span-4 md:justify-self-end">
              <button
                onClick={() => navigate("/templates")}
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-[#1c1714] pl-6 pr-2 text-sm font-medium text-[#f6efe8] transition-transform active:scale-[0.98]"
              >
                Open the editor
                <span className="grid size-8 place-items-center rounded-full bg-[#e8b58c] text-[#1c1714] transition-transform duration-300 group-hover:-rotate-45">
                  <ArrowRight className="size-4" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export default function Home() {
  useTitle("GitHub Profile README Generator – Free & Open Source | GitIntro");
  const { hash } = useLocation();
  // Header links like /#how land here from other pages too
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 50);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <>
      <ReactLenis root />
      <div className="relative overflow-x-clip bg-background text-foreground selection:bg-primary/30">
        <Hero />
        <Proof />
        <Badges />
        <HowItWorks />
        <Templates />
        <Features />
        <Closing />
      </div>
    </>
  );
}
