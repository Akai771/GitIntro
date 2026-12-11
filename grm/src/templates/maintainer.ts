import type { Template, TemplateField } from "./types";
import { STATS_THEMES, field, socialBadge, socials, statsMarkdown, statsSection } from "./shared";

const repo = (n: number): TemplateField[] => [
  field(`repo${n}`, `Repository ${n}`, "text", ["ada/quickqueue", "ada/tinyhttp", "ada/dotfiles"][n - 1], "owner/name, exactly as on GitHub"),
  field(`repo${n}_desc`, `Repository ${n} description`, "text", ["A Postgres-backed job queue", "A 2 KB HTTP router", "My editor and shell setup"][n - 1]),
];

const slug = (v?: string) => (v ?? "").trim().replace(/^https?:\/\/github\.com\//i, "").replace(/\/+$/, "");

export const maintainerTemplate: Template = {
  id: "maintainer",
  name: "Open Source Maintainer",
  description: "Your projects with live star counts, how to help, and sponsorship",
  sections: [
    {
      id: "header",
      title: "Header",
      icon: "👤",
      order: 1,
      fields: [
        { ...field("name", "Your Name", "text", "Ada Okafor"), required: true },
        field("tagline", "Tagline", "text", "I maintain small, dependable open source libraries"),
        field("sponsor", "GitHub Sponsors Username", "text", "ada", "Adds a Sponsor button"),
      ],
    },
    { id: "repos", title: "Projects I Maintain", icon: "📦", order: 2, fields: [...repo(1), ...repo(2), ...repo(3)] },
    {
      id: "help",
      title: "How to Help",
      icon: "🤝",
      order: 3,
      fields: [
        field("help", "Ways to Contribute", "textarea", "Issues labelled good-first-issue are a great start.\nDocs fixes are always welcome.\nReviews on open PRs help more than you think.", "One per line"),
      ],
    },
    statsSection(4),
    {
      id: "contact",
      title: "Elsewhere",
      icon: "🌐",
      order: 5,
      fields: [
        field("website", "Website", "url", "https://example.com"),
        field("mastodon", "Mastodon", "url", "https://mastodon.social/@you"),
        field("bluesky", "Bluesky", "text", "you.bsky.social"),
      ],
    },
  ],
  generateMarkdown: (data) => {
    let md = "";

    if (data.name) md += `# ${data.name.trim()}\n\n`;
    if (data.tagline) md += `${data.tagline.trim()}\n\n`;
    if (data.sponsor) md += `[![Sponsor](https://img.shields.io/badge/Sponsor-EA4AAA?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/${data.sponsor.trim().replace(/^@/, "")})\n\n`;

    const repos = [1, 2, 3].map((n) => ({ s: slug(data[`repo${n}`]), d: (data[`repo${n}_desc`] ?? "").trim() })).filter((r) => r.s.includes("/"));
    if (repos.length) {
      md += `## 📦 Maintaining\n\n| Project | About | Stars |\n| :-- | :-- | :-- |\n`;
      for (const r of repos) {
        md += `| [**${r.s.split("/")[1]}**](https://github.com/${r.s}) | ${r.d.replace(/\|/g, "\\|")} | ![Stars](https://img.shields.io/github/stars/${r.s}?style=flat-square&label=%E2%98%85&color=f0b429) |\n`;
      }
      md += `\n`;
    }

    const help = (data.help ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
    if (help.length) md += `## 🤝 How to help\n\n${help.map((h) => `- ${h}`).join("\n")}\n\n`;

    md += statsMarkdown(data, data.github_username, STATS_THEMES.tokyo, "## 📊 Activity");

    const links = socials(data, ["website", "mastodon", "bluesky"]).map((s) => socialBadge(s, "flat-square"));
    if (links.length) md += `${links.join(" ")}\n`;

    return md;
  },
};
