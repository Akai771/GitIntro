import type { TemplateField, TemplateSection } from "./types";

/* Pieces every template can share: the GitHub stats block, social links
   that accept either a handle or a full URL, and small markdown helpers. */

export type StatsTheme = { cards: string; graph: string; views: string };

export const STATS_THEMES = {
  dark: { cards: "github_dark", graph: "github-compact", views: "blue" },
  radical: { cards: "radical", graph: "react-dark", views: "ff69b4" },
  tokyo: { cards: "tokyonight", graph: "tokyo-night", views: "7aa2f7" },
  nord: { cards: "nord_dark", graph: "nord", views: "88c0d0" },
} satisfies Record<string, StatsTheme>;

const STAT_OPTIONS: [string, string][] = [
  ["show_profile_views", "Show profile views counter"],
  ["show_activity_graph", "Show activity graph"],
  ["show_profile_details", "Show profile details card"],
  ["show_repos_per_language", "Show repos per language"],
  ["show_most_commit_language", "Show most commit language"],
  ["show_stats_card", "Show stats card"],
  ["show_productive_time", "Show productive time"],
];

/** The username field plus one checkbox per widget, revealed once a username is set. */
export function statsSection(order: number, usernameId = "github_username"): TemplateSection {
  return {
    id: "stats",
    title: "GitHub Stats",
    icon: "📊",
    order,
    fields: [
      {
        id: usernameId,
        label: "GitHub Username",
        type: "text",
        placeholder: "octocat",
        defaultValue: "",
        description: "Used for the stats widgets below",
      },
      ...STAT_OPTIONS.map(
        ([id, label]): TemplateField => ({ id, label, type: "checkbox", placeholder: "", defaultValue: "", showWhen: usernameId }),
      ),
    ],
  };
}

const on = (v?: string) => v === "true";

/** Markdown for whichever widgets are switched on, or "" when none are. */
export function statsMarkdown(data: Record<string, string>, user: string | undefined, theme: StatsTheme, heading: string, align: "left" | "center" = "left"): string {
  if (!user) return "";
  const u = encodeURIComponent(user.trim());
  const cards = `https://github-profile-summary-cards.vercel.app/api/cards`;
  const blocks: string[] = [];

  if (on(data.show_profile_views)) blocks.push(`![Profile views](https://komarev.com/ghpvc/?username=${u}&color=${theme.views}&style=flat-square&label=Profile+views)`);
  if (on(data.show_activity_graph)) blocks.push(`![Activity graph](https://github-readme-activity-graph.vercel.app/graph?username=${u}&theme=${theme.graph}&hide_border=true)`);
  if (on(data.show_profile_details)) blocks.push(`![Profile details](${cards}/profile-details?username=${u}&theme=${theme.cards})`);

  const small: string[] = [];
  if (on(data.show_repos_per_language)) small.push(`![Repos per language](${cards}/repos-per-language?username=${u}&theme=${theme.cards})`);
  if (on(data.show_most_commit_language)) small.push(`![Most commit language](${cards}/most-commit-language?username=${u}&theme=${theme.cards})`);
  if (on(data.show_stats_card)) small.push(`![Stats](${cards}/stats?username=${u}&theme=${theme.cards})`);
  if (on(data.show_productive_time)) small.push(`![Productive time](${cards}/productive-time?username=${u}&theme=${theme.cards}&utcOffset=0)`);
  if (small.length) blocks.push(small.join(" "));

  if (!blocks.length) return "";
  if (align === "center") {
    const html = blocks.map((b) => b.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" />')).join("<br/>\n");
    return `${heading}\n\n<p align="center">\n${html}\n</p>\n\n`;
  }
  return `${heading}\n\n${blocks.join("\n\n")}\n\n`;
}

/** Accept "@name", "name" or a full URL; return a full URL on the given site. */
export function profileUrl(value: string | undefined, base: string, prefix = ""): string {
  const v = (value ?? "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  return `${base}/${prefix}${v.replace(/^@/, "")}`;
}

export type Social = { label: string; url: string; color: string; logo: string };

/** The social networks templates offer, keyed by field id. */
export const SOCIALS: Record<string, { label: string; base: string; prefix?: string; color: string; logo: string }> = {
  linkedin: { label: "LinkedIn", base: "https://linkedin.com/in", color: "0A66C2", logo: "linkedin" },
  twitter: { label: "X", base: "https://x.com", color: "000000", logo: "x" },
  bluesky: { label: "Bluesky", base: "https://bsky.app/profile", color: "0285FF", logo: "bluesky" },
  mastodon: { label: "Mastodon", base: "", color: "6364FF", logo: "mastodon" },
  youtube: { label: "YouTube", base: "https://youtube.com", prefix: "@", color: "FF0000", logo: "youtube" },
  instagram: { label: "Instagram", base: "https://instagram.com", color: "E4405F", logo: "instagram" },
  tiktok: { label: "TikTok", base: "https://tiktok.com", prefix: "@", color: "000000", logo: "tiktok" },
  twitch: { label: "Twitch", base: "https://twitch.tv", color: "9146FF", logo: "twitch" },
  devto: { label: "DEV", base: "https://dev.to", color: "0A0A0A", logo: "devdotto" },
  medium: { label: "Medium", base: "https://medium.com", prefix: "@", color: "000000", logo: "medium" },
  website: { label: "Website", base: "https://", color: "4C566A", logo: "googlechrome" },
};

/** Social links present in data, in the order given. Mastodon needs a full URL. */
export function socials(data: Record<string, string>, ids: string[]): Social[] {
  return ids
    .map((id) => {
      const s = SOCIALS[id];
      const raw = (data[id] ?? "").trim();
      if (!s || !raw) return null;
      const url = id === "website" ? (/^https?:\/\//.test(raw) ? raw : `https://${raw}`) : id === "mastodon" ? (/^https?:\/\//.test(raw) ? raw : "") : profileUrl(raw, s.base, s.prefix ?? "");
      return url ? { label: s.label, url, color: s.color, logo: s.logo } : null;
    })
    .filter((s): s is Social => !!s);
}

export const socialBadge = (s: Social, style = "for-the-badge") =>
  `[![${s.label}](https://img.shields.io/badge/${encodeURIComponent(s.label)}-${s.color}?style=${style}&logo=${s.logo}&logoColor=white)](${s.url})`;

export const emailBadge = (email: string, style = "for-the-badge") =>
  `[![Email](https://img.shields.io/badge/Email-D14836?style=${style}&logo=gmail&logoColor=white)](mailto:${email.trim()})`;

/** Comma-separated text to trimmed items. */
export const items = (v?: string) => (v ?? "").split(",").map((s) => s.trim()).filter(Boolean);

/** Newline-separated text to trimmed lines. */
export const lines = (v?: string) => (v ?? "").split("\n").map((s) => s.trim()).filter(Boolean);

/** A link when there is a URL, plain text when there isn't. */
export const linkOrText = (text: string, url?: string) => (url?.trim() ? `[${text}](${url.trim()})` : text);

/** Field factory to keep template files about content, not boilerplate. */
export const field = (id: string, label: string, type: TemplateField["type"], placeholder: string, description?: string): TemplateField => ({
  id,
  label,
  type,
  placeholder,
  defaultValue: "",
  ...(description ? { description } : {}),
});
