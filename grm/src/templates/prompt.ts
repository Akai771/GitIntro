import type { Template, TemplateField } from "./types";

// Placeholders that describe the input ("@handle or full URL") instead of showing an example of it
const instructional = (p: string) => / or |^https?:\/\/(www\.)?example|you@|^#/.test(p);

/** Example values for every field, used to render a reference README in the template's own style. */
function exampleData(t: Template): Record<string, string> {
  const d: Record<string, string> = {};
  for (const s of t.sections)
    for (const f of s.fields) {
      if (f.type === "checkbox") d[f.id] = /stats_card|most_commit/.test(f.id) ? "true" : "";
      else if (f.defaultValue) d[f.id] = f.defaultValue;
      else if (f.placeholder && !instructional(f.placeholder)) d[f.id] = f.placeholder;
    }
  return d;
}

/** A code fence longer than any backtick run inside, so READMEs with code blocks nest safely. */
const fence = (body: string) => "`".repeat(Math.max(3, ...(body.match(/`+/g) ?? []).map((r) => r.length + 1)));

const describe = (f: TemplateField) => `${f.label}${f.description ? ` (${f.description.replace(/\.$/, "")})` : ""}`;

/**
 * A self-contained prompt that asks an AI assistant to write a profile README in this template's style.
 * `data` is what the person has already filled in; it is included as facts when `withData` is set.
 */
export function buildPrompt(t: Template, data: Record<string, string>, withData: boolean): string {
  const sections = [...t.sections].sort((a, b) => a.order - b.order);
  const reference = t.generateMarkdown(exampleData(t)).trim();
  const f = fence(reference);

  const outline = sections
    .map((s, i) => {
      const inputs = s.fields.filter((f) => f.type !== "checkbox").map((f) => `   - ${describe(f)}`);
      const widgets = s.fields.filter((f) => f.type === "checkbox").map((f) => f.label.replace(/^Show /i, ""));
      if (widgets.length) inputs.push(`   - Optional widgets: ${widgets.join(", ")}`);
      return `${i + 1}. ${s.title}\n${inputs.join("\n")}`;
    })
    .join("\n");

  const known = withData
    ? sections
        .flatMap((s) => s.fields)
        .filter((f) => f.id !== "markdown" && data[f.id]?.trim() && !(f.type === "checkbox" && data[f.id] !== "true"))
        .map((f) => `- ${f.label}: ${f.type === "checkbox" ? "yes" : data[f.id].trim().replace(/\n+/g, " / ")}`)
    : [];

  return `You are helping me write my GitHub profile README (the README.md in the repository named after my username).

Write it in the "${t.name}" style: ${t.description.replace(/\.$/, "")}.

## Structure
Follow these sections, in this order. Leave out any section I have no information for.
${outline}

## Reference
This is the same template filled with example data. Match its layout, headings, emoji, badge style and stats theme, but use my details, not the example's.

${f}markdown
${reference}
${f}

## About me
${known.length ? known.join("\n") : "(Nothing yet.)"}
${known.length ? "\nIf something important is missing, ask me before writing; don't invent facts, links or numbers." : "\nAsk me for my details first (name, what I do, links), then write it. Don't invent facts, links or numbers."}

## Rules
- GitHub Flavored Markdown. Only HTML that GitHub renders: div/p/h1-h3 with align, img, a, sub, br, picture.
- Badges from https://img.shields.io with a logo, links on every badge. Images over https only.
- Stats cards: same service and theme as the reference, with my GitHub username, only if I give one.
- No placeholder text, no "lorem ipsum", no sections that say "coming soon".
- Keep it scannable: short lines, at most about 80 lines.
- Reply with the finished README in a single markdown code block, nothing else. If the README has code blocks, fence it with four backticks.`;
}
