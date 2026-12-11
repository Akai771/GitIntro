import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const REPO = "https://github.com/Akai771/GitIntro";

const COLUMNS: { title: string; links: { label: string; to?: string; href?: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Home", to: "/" },
      { label: "Templates", to: "/templates" },
      { label: "How it works", to: "/#how" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Profile README docs", href: "https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme" },
      { label: "Markdown guide", href: "https://www.markdownguide.org/" },
      { label: "Shields.io", href: "https://shields.io/" },
    ],
  },
  {
    title: "Connect",
    links: [
      { label: "GitHub", href: "https://github.com/akai771" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/rishabh-shetty18/" },
      { label: "Email", href: "mailto:rishabh.shetty123@gmail.com" },
    ],
  },
];

const linkClass = "group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-border bg-background">
      <div className="container mx-auto px-6 pt-16 md:pt-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="max-w-xs text-lg leading-snug tracking-tight">
              A small, free tool for writing GitHub profile READMEs without writing markdown.
            </p>
            <a
              href={REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium ring-1 ring-border transition-colors hover:bg-muted"
            >
              Star on GitHub
              <ArrowUpRight className="size-4" />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-7">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground/70">{col.title}</p>
                <ul className="mt-4 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.to ? (
                        <Link to={l.to} className={linkClass}>
                          {l.label}
                        </Link>
                      ) : (
                        <a href={l.href} target={l.href?.startsWith("mailto") ? undefined : "_blank"} rel="noopener noreferrer" className={linkClass}>
                          {l.label}
                          <ArrowUpRight className="size-3 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex items-center justify-between gap-4 border-t border-border py-6 text-sm text-muted-foreground">
          <p>
            © {year} GitIntro · Made by{" "}
            <a href="https://github.com/akai771" target="_blank" rel="noopener noreferrer" className="text-foreground underline-offset-4 hover:underline">
              Akai771
            </a>
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap transition-colors hover:text-foreground"
          >
            <span className="hidden sm:inline">Back to top</span>
            <span className="grid size-8 place-items-center rounded-full ring-1 ring-border transition-transform duration-300 group-hover:-translate-y-0.5">
              <ArrowUp className="size-3.5" />
            </span>
          </button>
        </div>
      </div>

      {/* The wordmark, set large and cropped by the page's last edge */}
      <div aria-hidden className="pointer-events-none select-none px-4">
        <p className="-mb-[0.22em] text-center text-[22vw] font-semibold leading-none tracking-[-0.06em] text-foreground/[0.06]">
          GitIntro
        </p>
      </div>
    </footer>
  );
}
