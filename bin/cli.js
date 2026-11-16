#!/usr/bin/env node
import prompts from 'prompts';
import pc from 'picocolors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import {
  techBadges,
  projectCard,
  buildReadme,
  isValidHttpUrl,
  SKILLICON_MAP,
  THEME_TABLE,
  SNAKE_WORKFLOW,
} from './templates.js';

export { techBadges, projectCard, buildReadme, SKILLICON_MAP, THEME_TABLE, SNAKE_WORKFLOW };

const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

function validateRequired(value) {
  return value && value.trim() ? true : 'Required';
}

function validateUsername(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Required';
  if (!GITHUB_USERNAME_RE.test(trimmed)) {
    return 'Enter a valid GitHub username (letters, numbers, single hyphens, max 39 chars)';
  }
  return true;
}

function validateOptionalUrl(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return true;
  return isValidHttpUrl(trimmed)
    ? true
    : 'Enter a valid http:// or https:// URL (or press Enter to skip)';
}

function createPromptOptions() {
  return {
    onCancel: () => {
      console.log(pc.yellow('\n  Cancelled. No files were written.'));
      process.exit(1);
    },
  };
}

async function main() {
  const promptOptions = createPromptOptions();

  console.log('');
  console.log(
    pc.bold(pc.cyan('  ▲ neon-readme')) + pc.dim('  — premium GitHub profile README generator')
  );
  console.log(
    pc.dim('  Generates dark-neon widgets, badge fallbacks, and an optional snake workflow.\n')
  );

  const answers = await prompts(
    [
      { type: 'text', name: 'name', message: 'Your name', validate: validateRequired },
      { type: 'text', name: 'username', message: 'GitHub username', validate: validateUsername },
      {
        type: 'text',
        name: 'tagline',
        message: 'One-line tagline (e.g. AI Engineer • Full-Stack Developer)',
      },
      { type: 'text', name: 'bio', message: 'Short bio (1-3 sentences)' },
      {
        type: 'list',
        name: 'focus',
        message: 'Current focus areas (comma-separated, e.g. AI, Full-Stack, Next.js)',
        separator: ',',
      },
      {
        type: 'list',
        name: 'tech',
        message: 'Your tech stack (comma-separated)',
        separator: ',',
      },
      {
        type: 'select',
        name: 'theme',
        message: 'Pick a theme',
        choices: [
          { title: 'Tokyo Night (cyan / purple)', value: 'tokyonight' },
          { title: 'Radical (pink / gold)', value: 'radical' },
          { title: 'Dracula (purple / cyan)', value: 'dracula' },
        ],
        initial: 2,
      },
      {
        type: 'text',
        name: 'linkedin',
        message: 'LinkedIn URL (optional, press Enter to skip)',
        validate: validateOptionalUrl,
      },
      {
        type: 'text',
        name: 'portfolio',
        message: 'Portfolio URL (optional, press Enter to skip)',
        validate: validateOptionalUrl,
      },
    ],
    promptOptions
  );

  if (!answers.name || !answers.username) {
    process.exit(1);
  }

  answers.projects = [];
  const { addProjects } = await prompts(
    {
      type: 'confirm',
      name: 'addProjects',
      message: 'Add featured projects?',
      initial: false,
    },
    promptOptions
  );

  let addMore = Boolean(addProjects);
  while (addMore) {
    console.log(pc.dim(`\n  — Project ${answers.projects.length + 1} —`));
    const project = await prompts(
      [
        { type: 'text', name: 'name', message: 'Project name', validate: validateRequired },
        { type: 'text', name: 'desc', message: 'One-line description', validate: validateRequired },
        { type: 'text', name: 'tech', message: 'Tech used (comma-separated, optional)' },
        {
          type: 'text',
          name: 'live',
          message: 'Live demo URL (optional)',
          validate: validateOptionalUrl,
        },
        {
          type: 'text',
          name: 'repo',
          message: 'Repo URL (optional)',
          validate: validateOptionalUrl,
        },
      ],
      promptOptions
    );
    answers.projects.push(project);

    const { more } = await prompts(
      {
        type: 'confirm',
        name: 'more',
        message: 'Add another project?',
        initial: false,
      },
      promptOptions
    );
    addMore = Boolean(more);
  }

  const { wantSnake } = await prompts(
    {
      type: 'confirm',
      name: 'wantSnake',
      message: 'Also generate the contribution-snake GitHub Actions workflow?',
      initial: true,
    },
    promptOptions
  );

  const username = answers.username.trim();
  const readme = buildReadme({ ...answers, username, wantSnake: Boolean(wantSnake) });
  const outDir = process.cwd();
  fs.writeFileSync(path.join(outDir, 'README.md'), readme);
  console.log(pc.green(`\n  ✓ README.md written to ${outDir}`));

  if (wantSnake) {
    const workflowDir = path.join(outDir, '.github', 'workflows');
    fs.mkdirSync(workflowDir, { recursive: true });
    fs.writeFileSync(path.join(workflowDir, 'snake.yml'), SNAKE_WORKFLOW);
    console.log(pc.green('  ✓ .github/workflows/snake.yml written'));
  }

  const steps = [
    `Commit and push ${wantSnake ? 'README.md and .github/workflows/snake.yml' : 'README.md'} to ${username}/${username}`,
    ...(wantSnake ? ["Run the 'Generate Snake Animation' workflow once from the Actions tab"] : []),
    'Make sure the repo is public — profile READMEs only render on public repos',
  ];
  console.log(pc.dim('\n  Next steps:'));
  steps.forEach((step, index) => {
    console.log(pc.dim(`  ${index + 1}. ${step}`));
  });
  console.log('');
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    const resolvedArgv = pathToFileURL(fs.realpathSync(process.argv[1])).href;
    const resolvedMeta = pathToFileURL(fs.realpathSync(fileURLToPath(import.meta.url))).href;
    return process.platform === 'win32'
      ? resolvedArgv.toLowerCase() === resolvedMeta.toLowerCase()
      : resolvedArgv === resolvedMeta;
  } catch {
    return false;
  }
}

if (isMainModule()) {
  main().catch((err) => {
    console.error(pc.red(`\n  Error: ${err.message}`));
    process.exit(1);
  });
}
