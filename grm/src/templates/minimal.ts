import type { Template } from "./types";
import { generateTechBadges } from "@/lib/badgeGenerator";
import { STATS_THEMES, emailBadge, field, socialBadge, socials, statsMarkdown, statsSection } from "./shared";

export const minimalTemplate: Template = {
  id: "minimal",
  name: "Minimalist Dev",
  description: "Clean, text-focused layout perfect for backend developers",
  sections: [
    {
      id: "header",
      title: "Header",
      icon: "👤",
      order: 1,
      fields: [
        { ...field("name", "Your Name", "text", "Ada Okafor"), required: true },
        field("tagline", "Tagline", "text", "Backend engineer · APIs and distributed systems", "One line about what you do"),
        field("location", "Location", "text", "Lagos, Nigeria", "Optional"),
      ],
    },
    {
      id: "about",
      title: "About Me",
      icon: "💭",
      order: 2,
      fields: [
        field("about", "About", "textarea", "I build reliable backends and like boring, well-tested code.", "Two or three sentences is plenty"),
        field("now", "Currently", "text", "Working on a Postgres-backed job queue", "What you're working on right now"),
      ],
    },
    {
      id: "tech",
      title: "Tech Stack",
      icon: "🛠️",
      order: 3,
      fields: [
        field("languages", "Languages", "list", "Python, Go, TypeScript"),
        field("frameworks", "Frameworks & Tools", "list", "Django, PostgreSQL, Docker"),
      ],
    },
    statsSection(4),
    {
      id: "contact",
      title: "Contact",
      icon: "📫",
      order: 5,
      fields: [
        field("email", "Email", "email", "you@example.com"),
        field("linkedin", "LinkedIn", "text", "username or full URL"),
        field("twitter", "X / Twitter", "text", "username or full URL"),
        field("website", "Website", "url", "https://example.com"),
      ],
    },
  ],
  generateMarkdown: (data) => {
    let md = "";

    if (data.name) md += `# Hi, I'm ${data.name.trim()} 👋\n\n`;
    const sub = [data.tagline, data.location && `📍 ${data.location}`].filter(Boolean).join(" · ");
    if (sub) md += `**${sub}**\n\n`;

    if (data.about) md += `${data.about.trim()}\n\n`;
    if (data.now) md += `> Currently: ${data.now.trim()}\n\n`;

    if (data.languages || data.frameworks) {
      md += `### Tech stack\n\n`;
      if (data.languages) md += `${generateTechBadges(data.languages, "flat-square")}\n\n`;
      if (data.frameworks) md += `${generateTechBadges(data.frameworks, "flat-square")}\n\n`;
    }

    md += statsMarkdown(data, data.github_username, STATS_THEMES.dark, "### GitHub stats");

    const links = socials(data, ["linkedin", "twitter", "website"]).map((s) => socialBadge(s, "flat-square"));
    if (data.email) links.unshift(emailBadge(data.email, "flat-square"));
    if (links.length) md += `### Connect\n\n${links.join(" ")}\n`;

    return md;
  },
};
