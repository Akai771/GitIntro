import { ArrowRight, Github, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useThemeToggle } from "@/components/ui/skiper-ui/skiper26";

const REPO = "https://github.com/Akai771/GitIntro";

export default function Header() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { setCrazyDarkTheme, setCrazyLightTheme, isDark } = useThemeToggle({
    variant: "circle",
    start: "top-right",
  });

  // Tuck away while reading down, come back the moment the reader scrolls up
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 240);
    setScrolled(y > 12);
  });

  const links = [
    { label: "Templates", to: "/templates" },
    { label: "How it works", to: "/#how" },
  ];

  return (
    <motion.header
      animate={{ y: hidden ? -88 : 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 h-16 px-3 pt-3"
    >
      <div
        className={`mx-auto grid h-full max-w-5xl grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-4 rounded-full pl-4 pr-1.5 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
          scrolled
            ? "bg-background/75 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.25)] ring-1 ring-border backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <Link to="/" className="flex items-center gap-2 justify-self-start" aria-label="GitIntro home">
          <img src={isDark ? "/logo_Dark.png" : "/logo_Light.png"} alt="" className="size-7 rounded-md" />
          <span className="text-[15px] font-semibold tracking-tight">GitIntro</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => {
            const active = pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                  active ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          <a
            href={REPO}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <Github className="size-4" />
            Source
          </a>
        </nav>

        <div className="flex items-center gap-1 justify-self-end">
          <button
            onClick={isDark ? setCrazyLightTheme : setCrazyDarkTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <a
            href={REPO}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitIntro on GitHub"
            className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
          >
            <Github className="size-4" />
          </a>
          <button
            onClick={() => navigate("/templates")}
            className="group ml-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground pl-4 pr-1.5 text-sm font-medium text-background transition-transform active:scale-[0.98]"
          >
            <span className="hidden sm:inline">Start building</span>
            <span className="sm:hidden">Start</span>
            <span className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:-rotate-45">
              <ArrowRight className="size-3.5" />
            </span>
          </button>
        </div>
      </div>
    </motion.header>
  );
}
