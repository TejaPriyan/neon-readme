import { strict as assert } from 'assert';
import { describe, it } from 'node:test';
import {
  techBadges,
  projectCard,
  buildReadme,
  escapeHtml,
  isValidHttpUrl,
  sanitizeHttpUrl,
  SNAKE_WORKFLOW,
} from '../bin/templates.js';

describe('escapeHtml', () => {
  it('escapes HTML special characters in strings', () => {
    assert.equal(
      escapeHtml('<script>"alert(\'1\')" & more</script>'),
      '&lt;script&gt;&quot;alert(&#39;1&#39;)&quot; &amp; more&lt;/script&gt;'
    );
  });
});

describe('URL validation helpers', () => {
  it('accepts http and https URLs and rejects unsafe schemes', () => {
    assert.equal(isValidHttpUrl('https://example.com/demo'), true);
    assert.equal(isValidHttpUrl('  http://localhost:3000  '), true);
    assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
    assert.equal(isValidHttpUrl('data:text/html,<script>alert(1)</script>'), false);
    assert.equal(isValidHttpUrl('ftp://example.com'), false);
    assert.equal(isValidHttpUrl('not-a-url'), false);
    assert.equal(isValidHttpUrl(''), false);
    assert.equal(sanitizeHttpUrl('javascript:alert(1)'), '');
    assert.equal(sanitizeHttpUrl('https://example.com/path'), 'https://example.com/path');
  });
});

describe('techBadges', () => {
  it('returns skillicons for known tech and fallback for unknown', () => {
    const out = techBadges(['javascript', 'SOMETHING_UNKNOWN']);
    assert.ok(out.includes('skillicons.dev'));
    assert.ok(out.includes('img.shields.io'));
  });

  it('deduplicates aliases and handles empty tech lists', () => {
    assert.equal(techBadges([]), '');
    assert.equal(techBadges(['', '   ']), '');
    const out = techBadges(['js', 'javascript']);
    assert.equal(out.match(/skillicons\.dev/g)?.length, 1);
    assert.ok(out.includes('i=js&theme=dark'));
  });

  it('escapes HTML attributes in fallback badge alt text', () => {
    const out = techBadges(['C#" onerror="alert(1)']);
    assert.ok(out.includes('alt="C#&quot; onerror=&quot;alert(1)"'));
    assert.ok(!out.includes('alt="C#" onerror='));
  });
});

describe('projectCard', () => {
  it('escapes HTML in project metadata and filters unsafe URLs', () => {
    const out = projectCard({
      name: 'Neon <App>',
      desc: 'Fast & clean',
      tech: 'react, CustomTech',
      live: 'javascript:alert(1)',
      repo: 'https://github.com/testuser/neon-app',
    });
    assert.ok(out.includes('### Neon &lt;App&gt;'));
    assert.ok(out.includes('Fast &amp; clean'));
    assert.ok(!out.includes('javascript:alert(1)'));
    assert.ok(out.includes('https://github.com/testuser/neon-app'));
  });

  it('handles missing tech and empty projects gracefully', () => {
    assert.equal(projectCard({ name: '', desc: '' }), '');
    const out = projectCard({ name: 'Solo App', desc: 'No links or tech' });
    assert.ok(out.includes('### Solo App'));
    assert.ok(out.includes('_add your repo link here_'));
  });
});

describe('buildReadme', () => {
  it('includes the provided username and About Me section', () => {
    const answers = {
      name: 'Test User',
      username: 'testuser',
      tagline: 'tagline',
      bio: 'short bio',
      focus: ['AI', 'Open Source'],
      tech: ['js', 'python'],
      theme: 'dracula',
      linkedin: '',
      portfolio: '',
      projects: [],
    };
    const md = buildReadme(answers);
    assert.ok(md.includes('testuser'));
    assert.ok(md.includes('About Me'));
    assert.ok(!md.includes('Featured Projects'));
    assert.ok(!md.includes('Contribution Snake'));
  });

  it('safely defaults theme if theme is not provided or invalid', () => {
    const base = {
      name: 'Test User',
      username: 'testuser',
      tagline: 'tagline',
      bio: 'short bio',
      focus: ['AI'],
      tech: ['js'],
      linkedin: '',
      portfolio: '',
      projects: [],
    };
    assert.ok(buildReadme(base).includes('dracula'));
    assert.ok(buildReadme({ ...base, theme: 'toString' }).includes('dracula'));
  });

  it('embeds snake picture block only when wantSnake is true', () => {
    const base = {
      name: 'Test User',
      username: 'testuser',
      tagline: 'Builder',
      bio: '',
      focus: [],
      tech: [],
      projects: [],
    };
    const withSnake = buildReadme({ ...base, wantSnake: true });
    assert.ok(withSnake.includes('<picture>'));
    assert.ok(
      withSnake.includes(
        'https://raw.githubusercontent.com/testuser/testuser/output/github-contribution-grid-snake-dark.svg'
      )
    );
    assert.ok(
      withSnake.includes(
        'https://raw.githubusercontent.com/testuser/testuser/output/github-contribution-grid-snake.svg'
      )
    );

    const withoutSnake = buildReadme({ ...base, wantSnake: false });
    assert.ok(!withoutSnake.includes('<picture>'));
    assert.ok(!withoutSnake.includes('About Me'));
    assert.ok(!withoutSnake.includes('Current Focus'));
    assert.ok(!withoutSnake.includes('Tech Stack'));
  });

  it('drops non-http(s) social URLs and escapes valid HTML attributes', () => {
    const md = buildReadme({
      name: 'Test User',
      username: 'testuser',
      linkedin: 'javascript:alert(1)',
      portfolio: 'https://example.com/?a=1&b=2"',
      projects: [],
    });
    assert.ok(!md.includes('javascript:alert(1)'));
    assert.ok(!md.includes('alt="LinkedIn"'));
    assert.ok(md.includes('href="https://example.com/?a=1&amp;b=2%22"'));
  });

  it('exports the snake workflow template', () => {
    assert.ok(SNAKE_WORKFLOW.includes('Platane/snk@v3'));
    assert.ok(SNAKE_WORKFLOW.includes('target_branch: output'));
  });
});
