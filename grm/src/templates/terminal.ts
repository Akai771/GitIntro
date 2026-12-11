import type { Template } from "./types";
import { STATS_THEMES, field, items, socials, statsMarkdown, statsSection } from "./shared";

export const terminalTemplate: Template = {
  id: "terminal",
  name: "Terminal",
  description: "Your profile as a shell session, for people who live in the terminal",
  sections: [
    {
      id: "header",
      title: "Whoami",
      icon: "💻",
      order: 1,
      fields: [
        { ...field("name", "Your Name", "text", "Ada Okafor"), required: true },
        field("handle", "Prompt User", "text", "ada", "Shown in the prompt: ada@github:~$"),
        field("role", "Role", "text", "Backend engineer"),
        field("location", "Location", "text", "Lagos"),
      ],
    },
    {
      id: "about",
      title: "About",
      icon: "📄",
      order: 2,
      fields: [
        field("terminal_tech", "Stack", "list", "Go, PostgreSQL, Docker, Linux"),
        field("editor", "Editor", "text", "neovim"),
        field("now", "Working On", "text", "a Postgres-backed job queue"),
        field("interests", "Interests", "text", "distributed systems, synths, bouldering", "Comma-separated"),
      ],
    },
    statsSection(3),
    {
      id: "contact",
      title: "Contact",
      icon: "📫",
      order: 4,
      fields: [
        field("email", "Email", "email", "you@example.com"),
        field("website", "Website", "url", "https://example.com"),
        field("linkedin", "LinkedIn", "text", "username or full URL"),
      ],
    },
  ],
  generateMarkdown: (data) => {
    const user = (data.handle || data.github_username || "dev").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "") || "dev";
    const $ = `${user}@github:~$`;
    const rows: [string, string][] = [
      ["role", data.role],
      ["location", data.location],
      ["stack", items(data.terminal_tech).join(", ")],
      ["editor", data.editor],
      ["now", data.now],
      ["into", items(data.interests).join(", ")],
    ].filter((r): r is [string, string] => !!r[1]?.trim());

    if (!data.name && !rows.length) return "";

    let block = "";
    if (data.name) block += `${$} whoami\n${data.name.trim()}\n\n`;
    if (rows.length) {
      const w = Math.max(...rows.map(([k]) => k.length));
      block += `${$} cat about.txt\n${rows.map(([k, v]) => `${k.padEnd(w)} : ${v.trim()}`).join("\n")}\n\n`;
    }
    const links = socials(data, ["website", "linkedin"]);
    const contact = [data.email ? "email" : "", ...links.map((l) => l.label.toLowerCase())].filter(Boolean);
    if (contact.length) block += `${$} ls ./contact\n${contact.join("  ")}\n\n`;
    block += `${$} _`;

    let md = "```console\n" + block + "\n```\n\n";

    const md_links = [data.email && `[email](mailto:${data.email.trim()})`, ...links.map((l) => `[${l.label.toLowerCase()}](${l.url})`)].filter(Boolean);
    if (md_links.length) md += `<sub>${md_links.join(" · ")}</sub>\n\n`;

    md += statsMarkdown(data, data.github_username, STATS_THEMES.dark, "```console\n" + `${$} gh stats --me` + "\n```");
    return md;
  },
};
