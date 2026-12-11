import type { Template, TemplateField } from "./types";
import { generateTechBadges } from "@/lib/badgeGenerator";
import { STATS_THEMES, emailBadge, field, linkOrText, socialBadge, socials, statsMarkdown, statsSection } from "./shared";

const project = (n: number): TemplateField[] => [
  field(`project${n}_name`, `Project ${n} name`, "text", n === 1 ? "Lumen" : n === 2 ? "Tidepool" : "Kite"),
  field(`project${n}_desc`, `Project ${n} description`, "textarea", "What it does and who it's for, in a sentence or two"),
  field(`project${n}_url`, `Project ${n} link`, "url", "https://github.com/you/project"),
  field(`project${n}_built`, `Project ${n} built with`, "text", "React, Supabase", "Short, comma-separated"),
];

export const portfolioTemplate: Template = {
  id: "portfolio",
  name: "Portfolio Showcase",
  description: "Visual-heavy design to show off your best projects",
  sections: [
    {
      id: "header",
      title: "Header",
      icon: "👤",
      order: 1,
      fields: [
        { ...field("name", "Your Name", "text", "Ada Okafor"), required: true },
        field("title", "Title", "text", "Full-stack developer & designer"),
        field("banner_url", "Banner Image URL", "url", "https://example.com/banner.png", "Optional wide image at the top"),
      ],
    },
    {
      id: "intro",
      title: "Introduction",
      icon: "💭",
      order: 2,
      fields: [field("intro", "Introduction", "textarea", "I design and build products end to end, from the first sketch to the deploy.")],
    },
    { id: "projects", title: "Featured Projects", icon: "🚀", order: 3, fields: [...project(1), ...project(2), ...project(3)] },
    {
      id: "skills",
      title: "Skills",
      icon: "💼",
      order: 4,
      fields: [field("skills", "Skills", "list", "TypeScript, React, Figma, Node.js")],
    },
    statsSection(5, "github"),
    {
      id: "contact",
      title: "Contact",
      icon: "📫",
      order: 6,
      fields: [
        field("email", "Email", "email", "you@example.com"),
        field("website", "Portfolio Website", "url", "https://yourportfolio.com"),
        field("linkedin", "LinkedIn", "text", "username or full URL"),
      ],
    },
  ],
  generateMarkdown: (data) => {
    let md = "";

    if (data.banner_url) md += `<p align="center"><img src="${data.banner_url.trim()}" alt="Banner" width="100%" /></p>\n\n`;
    if (data.name) md += `# ${data.name.trim()}\n\n`;
    if (data.title) md += `### ${data.title.trim()}\n\n`;
    if (data.intro) md += `${data.intro.trim()}\n\n`;

    const projects = [1, 2, 3].filter((n) => data[`project${n}_name`]);
    if (projects.length) {
      md += `## 🚀 Featured projects\n\n`;
      for (const n of projects) {
        md += `### ${linkOrText(data[`project${n}_name`].trim(), data[`project${n}_url`])}\n\n`;
        if (data[`project${n}_desc`]) md += `${data[`project${n}_desc`].trim()}\n\n`;
        if (data[`project${n}_built`]) md += `<sub>Built with ${data[`project${n}_built`].trim()}</sub>\n\n`;
      }
    }

    if (data.skills) md += `## 💼 Skills\n\n${generateTechBadges(data.skills)}\n\n`;

    md += statsMarkdown(data, data.github, STATS_THEMES.radical, "## 📊 GitHub stats");

    const links = socials(data, ["website", "linkedin"]).map((s) => socialBadge(s));
    if (data.github) links.push(`[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/${data.github.trim()})`);
    if (data.email) links.unshift(emailBadge(data.email));
    if (links.length) md += `## 📬 Get in touch\n\n${links.join(" ")}\n`;

    return md;
  },
};
