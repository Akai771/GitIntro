import type { Template } from "./types";

// A skeleton with hints in HTML comments: GitHub hides them, so nothing
// half-finished shows on the profile if a section is left as is.
const STARTER = `# Hi, I'm Your Name 👋

<!-- One line on what you do. -->
Developer who likes building small, useful tools.

## What I'm working on

<!-- Link a repo or two. -->
- [project-name](https://github.com/you/project-name): what it does

## Tech I use

<!-- Badges: https://shields.io -->
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)

## Find me

<!-- Remove what you don't use. -->
[Website](https://example.com) · [LinkedIn](https://linkedin.com/in/you)
`;

export const blankTemplate: Template = {
  id: "blank",
  name: "Blank Canvas",
  description: "Start from scratch and build something unique",
  sections: [
    {
      id: "content",
      title: "Markdown Content",
      icon: "📝",
      order: 1,
      fields: [
        {
          id: "markdown",
          label: "Your Markdown",
          type: "textarea",
          placeholder: "# Your README",
          defaultValue: STARTER,
          description: "Write your own custom markdown from scratch"
        }
      ]
    }
  ],
  generateMarkdown: (data) => {
    return data.markdown ?? STARTER;
  }
};
