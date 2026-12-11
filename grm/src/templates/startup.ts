import type { Template, TemplateField } from "./types";
import { generateTechBadges } from "@/lib/badgeGenerator";
import { emailBadge, field, linkOrText, socialBadge, socials } from "./shared";

const product = (n: number): TemplateField[] => [
  field(`product${n}_name`, `Product ${n} name`, "text", n === 1 ? "Quillpad" : "Shipnote"),
  field(`product${n}_desc`, `Product ${n} description`, "textarea", "What it does, for whom, in one sentence"),
  field(`product${n}_url`, `Product ${n} link`, "url", "https://example.com"),
  field(`product${n}_status`, `Product ${n} status`, "text", n === 1 ? "Live" : "Beta", "Live, Beta, Building, Acquired…"),
];

export const startupTemplate: Template = {
  id: "startup",
  name: "Indie Hacker",
  description: "Focus on products, revenue stats, and current focus",
  sections: [
    {
      id: "header",
      title: "Header",
      icon: "👤",
      order: 1,
      fields: [
        { ...field("name", "Your Name", "text", "Ada Okafor"), required: true },
        field("tagline", "Tagline", "text", "Building small, profitable software in public"),
      ],
    },
    {
      id: "current",
      title: "Current Focus",
      icon: "🎯",
      order: 2,
      fields: [field("current_focus", "What are you building?", "textarea", "A writing app for people who hate writing apps.")],
    },
    { id: "products", title: "Products", icon: "🚀", order: 3, fields: [...product(1), ...product(2)] },
    {
      id: "stats",
      title: "Journey Stats",
      icon: "📊",
      order: 4,
      fields: [
        field("users", "Total Users", "text", "12,000"),
        field("mrr", "Monthly Revenue", "text", "$4.2K"),
        field("projects_launched", "Projects Launched", "text", "7"),
      ],
    },
    {
      id: "tech",
      title: "Tech Stack",
      icon: "🛠️",
      order: 5,
      fields: [field("tech_stack", "Tech Stack", "list", "Next.js, Supabase, Stripe")],
    },
    {
      id: "contact",
      title: "Contact",
      icon: "📫",
      order: 6,
      fields: [
        field("twitter", "X / Twitter", "text", "username or full URL"),
        field("email", "Email", "email", "you@example.com"),
        field("website", "Website", "url", "https://example.com"),
      ],
    },
  ],
  generateMarkdown: (data) => {
    let md = "";

    if (data.name) md += `# ${data.name.trim()}\n\n`;
    if (data.tagline) md += `**${data.tagline.trim()}**\n\n`;
    if (data.current_focus) md += `## 🎯 Building now\n\n${data.current_focus.trim()}\n\n`;

    const products = [1, 2].filter((n) => data[`product${n}_name`]);
    if (products.length) {
      md += `## 🚀 Products\n\n| Product | What it is | Status |\n| :-- | :-- | :-- |\n`;
      for (const n of products) {
        const cell = (k: string) => (data[`product${n}_${k}`] ?? "").trim().replace(/\|/g, "\\|").replace(/\n+/g, " ");
        md += `| **${linkOrText(cell("name"), data[`product${n}_url`])}** | ${cell("desc")} | ${cell("status") ? `\`${cell("status")}\`` : ""} |\n`;
      }
      md += `\n`;
    }

    const stats = [
      ["Users", data.users],
      ["MRR", data.mrr],
      ["Launched", data.projects_launched],
    ].filter(([, v]) => v?.trim());
    if (stats.length) {
      md += `## 📈 Journey so far\n\n| ${stats.map(([k]) => k).join(" | ")} |\n| ${stats.map(() => ":---:").join(" | ")} |\n| ${stats.map(([, v]) => `**${v!.trim()}**`).join(" | ")} |\n\n`;
    }

    if (data.tech_stack) md += `## 🛠️ Stack\n\n${generateTechBadges(data.tech_stack)}\n\n`;

    const links = socials(data, ["twitter", "website"]).map((s) => socialBadge(s));
    if (data.email) links.push(emailBadge(data.email));
    if (links.length) md += `## 🔗 Say hi\n\n${links.join(" ")}\n\n`;

    if (data.name) md += `<sub>Building products, sharing the journey.</sub>\n`;
    return md;
  },
};
