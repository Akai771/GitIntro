import type { Template, TemplateField } from "./types";
import { generateTechBadges } from "@/lib/badgeGenerator";
import { emailBadge, field, items, linkOrText, socialBadge, socials } from "./shared";

const article = (n: number): TemplateField[] => [
  field(`article${n}_title`, `Article ${n} title`, "text", ["Designing error messages people read", "A field guide to API changelogs", "Docs as a product"][n - 1]),
  field(`article${n}_url`, `Article ${n} link`, "url", "https://yourblog.com/post"),
];

export const technicalTemplate: Template = {
  id: "technical",
  name: "Technical Writer",
  description: "Optimized for documentation and blog oriented profiles",
  sections: [
    {
      id: "header",
      title: "Header",
      icon: "👤",
      order: 1,
      fields: [
        { ...field("name", "Your Name", "text", "Ada Okafor"), required: true },
        field("tagline", "Tagline", "text", "I write the docs developers actually finish reading"),
      ],
    },
    {
      id: "about",
      title: "About",
      icon: "📝",
      order: 2,
      fields: [field("about", "About", "textarea", "Technical writer for developer tools. I care about clear structure, honest examples and fast search.")],
    },
    {
      id: "writing",
      title: "Writing",
      icon: "📚",
      order: 3,
      fields: [field("blog_url", "Blog URL", "url", "https://yourblog.com"), ...article(1), ...article(2), ...article(3)],
    },
    {
      id: "expertise",
      title: "Expertise",
      icon: "🎯",
      order: 4,
      fields: [field("expertise", "Areas of Expertise", "text", "API references, Tutorials, Docs-as-code", "Comma-separated")],
    },
    {
      id: "tools",
      title: "Tools",
      icon: "🛠️",
      order: 5,
      fields: [field("tools", "Documentation Tools", "list", "Markdown, Docusaurus, Git")],
    },
    {
      id: "contact",
      title: "Contact",
      icon: "📫",
      order: 6,
      fields: [
        field("email", "Email", "email", "you@example.com"),
        field("linkedin", "LinkedIn", "text", "username or full URL"),
        field("mastodon", "Mastodon", "url", "https://mastodon.social/@you"),
      ],
    },
  ],
  generateMarkdown: (data) => {
    let md = "";

    if (data.name) md += `# ${data.name.trim()} ✍️\n\n`;
    if (data.tagline) md += `> ${data.tagline.trim()}\n\n`;
    if (data.about) md += `${data.about.trim()}\n\n`;

    const areas = items(data.expertise);
    if (areas.length) md += `**Focus:** ${areas.map((a) => `\`${a}\``).join(" · ")}\n\n`;

    const articles = [1, 2, 3].filter((n) => data[`article${n}_title`]);
    if (articles.length || data.blog_url) {
      md += `## 📚 Recent writing\n\n`;
      for (const n of articles) md += `- ${linkOrText(data[`article${n}_title`].trim(), data[`article${n}_url`])}\n`;
      if (articles.length) md += `\n`;
      if (data.blog_url) md += `[Read everything on the blog →](${data.blog_url.trim()})\n\n`;
    }

    if (data.tools) md += `## 🛠️ Tools\n\n${generateTechBadges(data.tools, "flat-square")}\n\n`;

    const links = socials(data, ["linkedin", "mastodon"]).map((s) => socialBadge(s, "flat-square"));
    if (data.email) links.unshift(emailBadge(data.email, "flat-square"));
    if (links.length) md += `## 📬 Get in touch\n\n${links.join(" ")}\n`;

    return md;
  },
};
