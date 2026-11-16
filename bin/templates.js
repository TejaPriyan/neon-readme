// ---------------------------------------------------------------------------
// Known-good tech -> skillicons.dev slug map.
// Anything NOT in here falls back to a plain shields.io badge instead of a
// broken icon — this is the whole point of this generator.
// ---------------------------------------------------------------------------
const SKILLICON_MAP = {
  java: 'java',
  cpp: 'cpp',
  'c++': 'cpp',
  c: 'c',
  python: 'py',
  py: 'py',
  javascript: 'js',
  js: 'js',
  typescript: 'ts',
  ts: 'ts',
  html: 'html',
  css: 'css',
  react: 'react',
  nextjs: 'nextjs',
  'next.js': 'nextjs',
  vue: 'vue',
  angular: 'angular',
  svelte: 'svelte',
  nodejs: 'nodejs',
  'node.js': 'nodejs',
  node: 'nodejs',
  express: 'express',
  tailwind: 'tailwind',
  tailwindcss: 'tailwind',
  threejs: 'threejs',
  'three.js': 'threejs',
  opencv: 'opencv',
  tensorflow: 'tensorflow',
  pytorch: 'pytorch',
  mysql: 'mysql',
  postgres: 'postgres',
  postgresql: 'postgres',
  mongodb: 'mongodb',
  redis: 'redis',
  docker: 'docker',
  kubernetes: 'kubernetes',
  git: 'git',
  github: 'github',
  vscode: 'vscode',
  figma: 'figma',
  php: 'php',
  laravel: 'laravel',
  django: 'django',
  flask: 'flask',
  rust: 'rust',
  go: 'go',
  golang: 'go',
  kotlin: 'kotlin',
  swift: 'swift',
  dart: 'dart',
  flutter: 'flutter',
  graphql: 'graphql',
  firebase: 'firebase',
  aws: 'aws',
  gcp: 'gcp',
  azure: 'azure',
  linux: 'linux',
  bash: 'bash',
  sass: 'sass',
  bootstrap: 'bootstrap',
  npm: 'npm',
  yarn: 'yarn',
  vite: 'vite',
  webpack: 'webpack',
  jest: 'jest',
  postman: 'postman',
  blender: 'blender',
  unity: 'unity',
  r: 'r',
  scala: 'scala',
  ruby: 'ruby',
  rails: 'rails',
};

// Widgets don't all spell theme names the same way — this table hides that.
const THEME_TABLE = {
  tokyonight: {
    stats: 'tokyonight',
    streak: 'tokyonight',
    activity: 'tokyo-night',
    accent: '0:0f172a,50:7c3aed,100:06b6d4',
  },
  radical: {
    stats: 'radical',
    streak: 'radical',
    activity: 'radical',
    accent: '0:141321,50:fe428e,100:f8d866',
  },
  dracula: {
    stats: 'dracula',
    streak: 'dracula',
    activity: 'dracula',
    accent: '0:282a36,50:ff79c6,100:8be9fd',
  },
};

const SNAKE_WORKFLOW = `name: Generate Snake Animation

on:
  schedule:
    - cron: "0 0 * * *"
  workflow_dispatch:
  push:
    branches:
      - main

jobs:
  generate:
    permissions:
      contents: write
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Generate snake animation
        uses: Platane/snk@v3
        with:
          github_user_name: \${{ github.repository_owner }}
          outputs: |
            dist/github-contribution-grid-snake.svg
            dist/github-contribution-grid-snake-dark.svg?palette=github-dark

      - name: Push snake animation to the output branch
        uses: crazy-max/ghaction-github-pages@v4
        with:
          target_branch: output
          build_dir: dist
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
`;

/**
 * Escape HTML special characters for safe interpolation inside HTML attributes and text.
 * @param {unknown} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Validate and normalize an http:// or https:// URL; returns '' if invalid or disallowed.
 * @param {unknown} value
 * @returns {string}
 */
function sanitizeHttpUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.href;
  } catch {
    return '';
  }
}

/**
 * Return true when value is a valid http:// or https:// URL.
 * @param {unknown} value
 * @returns {boolean}
 */
function isValidHttpUrl(value) {
  return sanitizeHttpUrl(value) !== '';
}

function normalizeList(value) {
  const items = Array.isArray(value) ? value : typeof value === 'string' ? value.split(',') : [];
  return items.map((item) => String(item ?? '').trim()).filter(Boolean);
}

function escapeMarkdownTableCell(value) {
  return escapeHtml(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function escapeMarkdownLinkText(value) {
  return escapeHtml(value).replace(/\[/g, '\\[').replace(/\]/g, '\\]');
}

function escapeMarkdownHref(url) {
  return url.replace(/\(/g, '%28').replace(/\)/g, '%29');
}

function techBadges(techList = []) {
  const items = normalizeList(techList);
  const known = [];
  const fallback = [];

  for (const item of items) {
    const key = item.toLowerCase();
    if (Object.hasOwn(SKILLICON_MAP, key)) {
      const slug = SKILLICON_MAP[key];
      if (!known.includes(slug)) {
        known.push(slug);
      }
    } else {
      fallback.push(item);
    }
  }

  let out = '';
  if (known.length) {
    out += `<img src="https://skillicons.dev/icons?i=${known.join(',')}&theme=dark" alt="Tech stack"/>\n\n`;
  }
  if (fallback.length) {
    out +=
      fallback
        .map(
          (t) =>
            `<img src="https://img.shields.io/badge/${encodeURIComponent(
              t
            )}-111111?style=flat-square" alt="${escapeHtml(t)}"/>`
        )
        .join(' ') + '\n';
  }
  return out;
}

function projectCard(p) {
  if (!p || typeof p !== 'object') return '';
  const projectName = String(p.name ?? '').trim();
  const projectDesc = String(p.desc ?? '').trim();
  if (!projectName && !projectDesc) return '';

  const safeLive = sanitizeHttpUrl(p.live);
  const safeRepo = sanitizeHttpUrl(p.repo);
  const links = [];
  if (safeLive) {
    const display = safeLive.replace(/^https?:\/\//, '').replace(/\/$/, '');
    links.push(
      `**🔗 Live Demo:** [${escapeMarkdownLinkText(display)}](${escapeMarkdownHref(safeLive)})`
    );
  }
  if (safeRepo) {
    links.push(`**Repository:** [View on GitHub](${escapeMarkdownHref(safeRepo)})`);
  }
  const linkLine = links.length ? links.join('  \n') : '**Repository:** _add your repo link here_';
  const badges = techBadges(p.tech);
  const heading = projectName ? `### ${escapeHtml(projectName)}\n` : '';
  const descLine = projectDesc ? `${escapeHtml(projectDesc)}\n\n` : '\n';

  return `<table>
<tr>
<td width="65%" valign="top">

${heading}${descLine}${linkLine}

</td>
<td width="35%" valign="top">

${badges}
</td>
</tr>
</table>
`;
}

function buildReadme(answers = {}) {
  const name = String(answers.name ?? '').trim();
  const username = String(answers.username ?? '').trim();
  const tagline = String(answers.tagline ?? '').trim();
  const bio = String(answers.bio ?? '').trim();
  const focus = normalizeList(answers.focus);
  const tech = normalizeList(answers.tech);
  const projects = (Array.isArray(answers.projects) ? answers.projects : [])
    .map(projectCard)
    .filter(Boolean);
  const wantSnake = Boolean(answers.wantSnake);

  const themeKey =
    answers.theme && Object.hasOwn(THEME_TABLE, answers.theme) ? answers.theme : 'dracula';
  const t = THEME_TABLE[themeKey];
  const encodedUser = encodeURIComponent(username);
  const typingLines = focus.length ? focus : [tagline || name].filter(Boolean);

  const headerLines = [
    `<img src="https://capsule-render.vercel.app/api?type=waving&color=${t.accent}&height=220&section=header&text=${encodeURIComponent(
      name
    )}&fontSize=54&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=${encodeURIComponent(
      tagline
    )}&descAlignY=58&descSize=18" width="100%"/>`,
  ];

  if (typingLines.length) {
    headerLines.push(
      `<br>\n\n<img src="https://readme-typing-svg.demolab.com/?font=Fira+Code&weight=600&size=24&duration=3000&pause=1000&color=A78BFA&center=true&vCenter=true&width=650&lines=${typingLines
        .map((f) => encodeURIComponent(f))
        .join(';')}" alt="Typing SVG"/>`
    );
  }

  if (username) {
    headerLines.push(
      `<br><br>\n\n<img src="https://komarev.com/ghpvc/?username=${encodedUser}&label=PROFILE%20VIEWS&color=06b6d4&style=for-the-badge&labelColor=0d1117" alt="Profile Views"/>`
    );
  }

  const sections = [`<div align="center">\n\n${headerLines.join('\n\n')}\n\n</div>`];

  if (bio) {
    sections.push(`<h2 align="center">👨‍💻 About Me</h2>\n\n${escapeHtml(bio)}`);
  }

  if (focus.length) {
    const focusRows = [];
    for (let i = 0; i < focus.length; i += 2) {
      const a = escapeMarkdownTableCell(focus[i]);
      const b = focus[i + 1] ? escapeMarkdownTableCell(focus[i + 1]) : '';
      focusRows.push(`| ${a ? `**${a}**` : ''} | ${b ? `**${b}**` : ''} |`);
    }
    sections.push(`<h2 align="center">🎯 Current Focus</h2>

<div align="center">

| | |
|:---:|:---:|
${focusRows.join('\n')}

</div>`);
  }

  const techOutput = techBadges(tech);
  if (techOutput) {
    sections.push(`<h2 align="center">🛠️ Tech Stack</h2>

<div align="center">

${techOutput}
</div>`);
  }

  if (projects.length) {
    sections.push(`<h2 align="center">🚀 Featured Projects</h2>

${projects.join('\n')}`);
  }

  if (username) {
    sections.push(`<h2 align="center">📊 GitHub Statistics</h2>

<div align="center">

<table>
<tr>
<td width="50%">
<img src="https://github-stats-extended.vercel.app/api?username=${encodedUser}&show_icons=true&theme=${t.stats}&hide_border=true" width="100%" alt="GitHub Stats"/>
</td>
<td width="50%">
<img src="https://github-stats-extended.vercel.app/api/top-langs/?username=${encodedUser}&layout=compact&theme=${t.stats}&hide_border=true" width="100%" alt="Top Languages"/>
</td>
</tr>
</table>

<img src="https://streak-stats.demolab.com/?user=${encodedUser}&theme=${t.streak}&hide_border=true" alt="GitHub Streak Stats"/>

<img src="https://github-readme-activity-graph.vercel.app/graph?username=${encodedUser}&theme=${t.activity}&hide_border=true" width="95%" alt="Contribution Activity Graph"/>

</div>`);
  }

  if (wantSnake && username) {
    const snakeDark = `https://raw.githubusercontent.com/${encodedUser}/${encodedUser}/output/github-contribution-grid-snake-dark.svg`;
    const snakeLight = `https://raw.githubusercontent.com/${encodedUser}/${encodedUser}/output/github-contribution-grid-snake.svg`;
    sections.push(`<h2 align="center">🐍 Contribution Snake</h2>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${snakeDark}"/>
  <source media="(prefers-color-scheme: light)" srcset="${snakeLight}"/>
  <img alt="Contribution Snake Animation" src="${snakeLight}"/>
</picture>

</div>`);
  }

  const socialBadges = [];
  if (username) {
    socialBadges.push(
      `<a href="https://github.com/${encodedUser}" target="_blank"><img src="https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white&labelColor=0d1117" alt="GitHub"/></a>`
    );
  }
  const safeLinkedin = sanitizeHttpUrl(answers.linkedin);
  if (safeLinkedin) {
    socialBadges.push(
      `<a href="${escapeHtml(safeLinkedin)}" target="_blank"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white&labelColor=0d1117" alt="LinkedIn"/></a>`
    );
  }
  const safePortfolio = sanitizeHttpUrl(answers.portfolio);
  if (safePortfolio) {
    socialBadges.push(
      `<a href="${escapeHtml(safePortfolio)}" target="_blank"><img src="https://img.shields.io/badge/Portfolio-06b6d4?style=for-the-badge&logoColor=white&labelColor=0d1117" alt="Portfolio"/></a>`
    );
  }

  if (socialBadges.length) {
    sections.push(`<h2 align="center">🤝 Connect With Me</h2>

<div align="center">

${socialBadges.join('\n')}

</div>`);
  }

  sections.push(`<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=${t.accent}&height=120&section=footer&text=Thanks%20for%20visiting!%20%F0%9F%9A%80&fontSize=20&fontColor=ffffff&animation=fadeIn&fontAlignY=75" width="100%"/>

</div>`);

  return sections.join('\n\n---\n\n') + '\n';
}

export {
  SKILLICON_MAP,
  THEME_TABLE,
  SNAKE_WORKFLOW,
  escapeHtml,
  isValidHttpUrl,
  sanitizeHttpUrl,
  techBadges,
  projectCard,
  buildReadme,
};
