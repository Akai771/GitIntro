import type { Template } from "./types";
import { generateTechBadges } from "@/lib/badgeGenerator";
import { STATS_THEMES, emailBadge, field, items, socialBadge, socials, statsMarkdown, statsSection } from "./shared";

const typing = (roles: string[]) => {
  const ls = roles.map((r) => encodeURIComponent(r).replace(/%20/g, "+")).join(";");
  return `https://readme-typing-svg.demolab.com?font=Inter&weight=500&size=22&duration=2800&pause=900&color=8B949E&center=true&vCenter=true&width=520&lines=${ls}`;
};

export const centeredTemplate: Template = {
  id: "centered",
  name: "Centered Card",
  description: "A centered profile with a typing headline, badges and stats",
  sections: [
    {
      id: "header",
      title: "Header",
      icon: "👤",
      order: 1,
      fields: [
        { ...field("name", "Your Name", "text", "Ada Okafor"), required: true },
        field("roles", "Rotating Roles", "text", "Backend engineer, Open source contributor, Coffee snob", "Comma-separated; they type out one after another"),
        field("about", "About", "textarea", "I build APIs that stay up and docs that make sense."),
      ],
    },
    {
      id: "tech",
      title: "Tech Stack",
      icon: "🛠️",
      order: 2,
      fields: [field("tech_stack", "Tech Stack", "list", "TypeScript, Go, PostgreSQL, Kubernetes")],
    },
    statsSection(3),
    {
      id: "contact",
      title: "Links",
      icon: "🔗",
      order: 4,
      fields: [
        field("email", "Email", "email", "you@example.com"),
        field("linkedin", "LinkedIn", "text", "username or full URL"),
        field("twitter", "X / Twitter", "text", "username or full URL"),
        field("youtube", "YouTube", "text", "@handle or full URL"),
        field("website", "Website", "url", "https://example.com"),
      ],
    },
  ],
  generateMarkdown: (data) => {
    let md = `<div align="center">\n\n`;
    let empty = true;

    if (data.name) {
      md += `# ${data.name.trim()}\n\n`;
      empty = false;
    }
    const roles = items(data.roles);
    if (roles.length) {
      md += `<img src="${typing(roles)}" alt="${roles.join(", ")}" />\n\n`;
      empty = false;
    }
    if (data.about) {
      md += `${data.about.trim()}\n\n`;
      empty = false;
    }

    const links = socials(data, ["linkedin", "twitter", "youtube", "website"]).map((s) => socialBadge(s));
    if (data.email) links.unshift(emailBadge(data.email));
    if (links.length) {
      md += `${links.join(" ")}\n\n`;
      empty = false;
    }

    if (data.tech_stack) {
      md += `### Tech stack\n\n${generateTechBadges(data.tech_stack)}\n\n`;
      empty = false;
    }

    md += `</div>\n\n`;
    const stats = statsMarkdown(data, data.github_username, STATS_THEMES.nord, `<h3 align="center">GitHub stats</h3>`, "center");
    if (empty && !stats) return "";
    return md + stats;
  },
};
