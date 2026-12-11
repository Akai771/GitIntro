import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"
import fs from "fs"
import tailwindcss from "@tailwindcss/vite"
import templates from "./src/data/templateData"
import { SITE as DEFAULT_SITE } from "./src/lib/site"

// SITE_URL on Vercel overrides src/lib/site.ts, e.g. for a preview domain
const SITE = (process.env.SITE_URL ?? DEFAULT_SITE).replace(/\/$/, "")

type Page = { path: string; title: string; description: string }

const PAGES: Page[] = [
  {
    path: "/templates",
    title: "GitHub Profile README Templates (Free) – GitIntro",
    description: `${templates.length} free GitHub profile README templates: minimal, portfolio, terminal, student, open source maintainer and more. Pick one, fill in a form, copy the markdown.`,
  },
  ...templates.map((t) => ({
    path: `/editor/${t.id}`,
    title: `${t.title} – GitHub Profile README Template | GitIntro`,
    description: `${t.description.replace(/\.$/, "")}. Free ${t.title} template for your GitHub profile README, with live preview, badges and stats. No sign-up.`,
  })),
]

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

/** Swap the head tags that differ per page; everything else is the shared index.html. */
function pageHtml(html: string, p: Page) {
  const url = SITE + p.path
  return html
    .replace(/<title>.*?<\/title>/, `<title>${esc(p.title)}</title>`)
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*/g, `$1${esc(p.description)}`)
    .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*/g, `$1${esc(p.title)}`)
    .replace(/(<meta (?:name|property)="(?:og:url|twitter:url)" content=")[^"]*/g, `$1${url}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
}

/**
 * Crawlers and link previews read the HTML before any JavaScript runs, so a single-page app
 * shows the home page's title everywhere. This writes a copy of index.html per route with
 * its own title, description and canonical URL, plus sitemap.xml and robots.txt.
 */
function seo(): Plugin {
  let outDir = "dist"
  return {
    name: "gitintro-seo",
    transformIndexHtml: (html) => html.replaceAll("%SITE%", SITE),
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir)
    },
    closeBundle() {
      const index = path.join(outDir, "index.html")
      if (!fs.existsSync(index)) return
      const html = fs.readFileSync(index, "utf8")
      for (const p of PAGES) {
        // /editor/minimal -> editor/minimal.html; vercel.json's cleanUrls serves it without the extension
        const file = path.join(outDir, `${p.path}.html`)
        fs.mkdirSync(path.dirname(file), { recursive: true })
        fs.writeFileSync(file, pageHtml(html, p))
      }
      const today = new Date().toISOString().slice(0, 10)
      const urls = ["/", ...PAGES.map((p) => p.path)]
      fs.writeFileSync(
        path.join(outDir, "sitemap.xml"),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `  <url><loc>${SITE}${u === "/" ? "/" : u}</loc><lastmod>${today}</lastmod><priority>${u === "/" ? "1.0" : u === "/templates" ? "0.9" : "0.7"}</priority></url>`)
          .join("\n")}\n</urlset>\n`,
      )
      fs.writeFileSync(path.join(outDir, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), seo()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
