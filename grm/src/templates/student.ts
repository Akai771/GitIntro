import type { Template, TemplateField } from "./types";
import { generateTechBadges } from "@/lib/badgeGenerator";
import { STATS_THEMES, emailBadge, field, lines, linkOrText, socialBadge, socials, statsMarkdown, statsSection } from "./shared";

const project = (n: number): TemplateField[] => [
  field(`project${n}_name`, `Project ${n} name`, "text", n === 1 ? "Campus bus tracker" : "Flashcards CLI"),
  field(`project${n}_desc`, `Project ${n} description`, "text", n === 1 ? "Live bus positions for my university, used by 300 students" : "Spaced repetition in the terminal"),
  field(`project${n}_url`, `Project ${n} link`, "url", "https://github.com/you/project"),
];

export const studentTemplate: Template = {
  id: "student",
  name: "Student",
  description: "What you're learning, your goals for the year and what you're open to",
  sections: [
    {
      id: "header",
      title: "Header",
      icon: "👤",
      order: 1,
      fields: [
        { ...field("name", "Your Name", "text", "Ada Okafor"), required: true },
        field("program", "Studying", "text", "Computer Science, University of Lagos · Class of 2027"),
        field("open_to", "Open To", "text", "Summer 2026 internships in backend or infra", "Optional, shown as a callout"),
      ],
    },
    {
      id: "learning",
      title: "Learning",
      icon: "📖",
      order: 2,
      fields: [
        field("learning_tech", "Currently Learning", "list", "Rust, PostgreSQL, Docker"),
        field("goals", "Goals This Year", "textarea", "[x] Ship my first open source PR\n[ ] Finish a systems programming course\n[ ] Build something people use daily", "One per line; start with [x] when done"),
      ],
    },
    { id: "projects", title: "Projects", icon: "🧪", order: 3, fields: [...project(1), ...project(2)] },
    {
      id: "extra",
      title: "Fun Fact",
      icon: "✨",
      order: 4,
      fields: [field("fun_fact", "Fun Fact", "text", "I've solved a Rubik's cube one-handed in under a minute")],
    },
    statsSection(5),
    {
      id: "contact",
      title: "Contact",
      icon: "📫",
      order: 6,
      fields: [field("email", "Email", "email", "you@university.edu"), field("linkedin", "LinkedIn", "text", "username or full URL")],
    },
  ],
  generateMarkdown: (data) => {
    let md = "";

    if (data.name) md += `# Hi, I'm ${data.name.trim()} 🎓\n\n`;
    if (data.program) md += `${data.program.trim()}\n\n`;
    if (data.open_to) md += `> [!TIP]\n> **Open to:** ${data.open_to.trim()}\n\n`;

    if (data.learning_tech) md += `## 📖 Currently learning\n\n${generateTechBadges(data.learning_tech, "flat-square")}\n\n`;

    const goals = lines(data.goals);
    if (goals.length) {
      md += `## 🎯 This year\n\n`;
      md += goals.map((g) => (/^\[x\]/i.test(g) ? `- [x] ${g.replace(/^\[x\]\s*/i, "")}` : `- [ ] ${g.replace(/^\[ ?\]\s*/, "")}`)).join("\n");
      md += `\n\n`;
    }

    const projects = [1, 2].filter((n) => data[`project${n}_name`]);
    if (projects.length) {
      md += `## 🧪 Projects\n\n`;
      for (const n of projects) {
        const desc = (data[`project${n}_desc`] ?? "").trim();
        md += `- **${linkOrText(data[`project${n}_name`].trim(), data[`project${n}_url`])}**${desc ? `: ${desc}` : ""}\n`;
      }
      md += `\n`;
    }

    if (data.fun_fact) md += `<sub>✨ Fun fact: ${data.fun_fact.trim()}</sub>\n\n`;

    md += statsMarkdown(data, data.github_username, STATS_THEMES.dark, "## 📊 Stats");

    const links = socials(data, ["linkedin"]).map((s) => socialBadge(s, "flat-square"));
    if (data.email) links.unshift(emailBadge(data.email, "flat-square"));
    if (links.length) md += `## 📫 Reach me\n\n${links.join(" ")}\n`;

    return md;
  },
};
