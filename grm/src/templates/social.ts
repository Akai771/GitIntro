import type { Template } from "./types";
import { field, socials } from "./shared";

const NETWORKS = ["youtube", "twitch", "twitter", "bluesky", "instagram", "tiktok", "linkedin", "medium", "devto"];

export const socialTemplate: Template = {
  id: "social",
  name: "Social Connector",
  description: "Central hub for all your social media and communities",
  sections: [
    {
      id: "header",
      title: "Header",
      icon: "👤",
      order: 1,
      fields: [
        { ...field("name", "Your Name", "text", "Ada Okafor"), required: true },
        field("bio", "Bio", "textarea", "I make videos about building small web apps, and run a community for people learning to code."),
      ],
    },
    {
      id: "socials",
      title: "Social Media",
      icon: "🌐",
      order: 2,
      fields: [
        field("youtube", "YouTube", "text", "@handle or full URL"),
        field("twitch", "Twitch", "text", "username or full URL"),
        field("twitter", "X / Twitter", "text", "username or full URL"),
        field("bluesky", "Bluesky", "text", "you.bsky.social or full URL"),
        field("instagram", "Instagram", "text", "username or full URL"),
        field("tiktok", "TikTok", "text", "@handle or full URL"),
        field("linkedin", "LinkedIn", "text", "username or full URL"),
      ],
    },
    {
      id: "communities",
      title: "Community",
      icon: "💬",
      order: 3,
      fields: [
        field("discord", "Discord Invite", "url", "https://discord.gg/your-invite"),
        field("discord_members", "Member Count", "text", "2,400"),
        field("community_desc", "Community Description", "textarea", "A friendly place to ask questions, share what you're building and find people to pair with."),
      ],
    },
    {
      id: "content",
      title: "Writing",
      icon: "📺",
      order: 4,
      fields: [
        field("medium", "Medium", "text", "@handle or full URL"),
        field("devto", "DEV", "text", "username or full URL"),
      ],
    },
    {
      id: "stats",
      title: "Reach",
      icon: "📊",
      order: 5,
      fields: [
        field("followers", "Followers", "text", "48K", "Across all platforms"),
        field("views", "Views", "text", "1.2M"),
        field("posts", "Videos or Posts", "text", "180"),
      ],
    },
  ],
  generateMarkdown: (data) => {
    let md = "";
    if (data.name) md += `# Hey, I'm ${data.name.trim()} 👋\n\n`;
    if (data.bio) md += `${data.bio.trim()}\n\n`;

    const links = socials(data, NETWORKS);
    if (links.length) {
      md += links
        .map((s) => `<a href="${s.url}"><img src="https://img.shields.io/badge/${encodeURIComponent(s.label)}-${s.color}?style=for-the-badge&logo=${s.logo}&logoColor=white" alt="${s.label}" /></a>`)
        .join("\n");
      md += `\n\n`;
    }

    const reach = [
      ["Followers", data.followers],
      ["Views", data.views],
      ["Posts", data.posts],
    ].filter(([, v]) => v?.trim());
    if (reach.length) {
      md += `| ${reach.map(([k]) => k).join(" | ")} |\n| ${reach.map(() => ":---:").join(" | ")} |\n| ${reach.map(([, v]) => `**${v!.trim()}**`).join(" | ")} |\n\n`;
    }
    if (md) md = `<div align="center">\n\n${md}</div>\n\n`;

    if (data.discord || data.community_desc) {
      md += `## 💬 Join the community\n\n`;
      if (data.community_desc) md += `${data.community_desc.trim()}\n\n`;
      if (data.discord) {
        const label = data.discord_members ? `${data.discord_members.trim()} members` : "Join server";
        md += `[![Discord](https://img.shields.io/badge/Discord-${encodeURIComponent(label.replace(/-/g, "--"))}-5865F2?style=for-the-badge&logo=discord&logoColor=white)](${data.discord.trim()})\n\n`;
      }
    }

    if (data.name) md += `<p align="center"><sub>Thanks for stopping by.</sub></p>\n`;
    return md;
  },
};
