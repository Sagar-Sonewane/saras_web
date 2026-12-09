import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const sitePath = path.join(rootDir, 'src/content/site.ts');
const foundersPath = path.join(rootDir, 'src/data/founders.ts');
const projectsPath = path.join(rootDir, 'src/data/projects.ts');
const docsOutPath = path.join(rootDir, 'docs/PLACEHOLDERS.md');

const siteSource = fs.readFileSync(sitePath, 'utf8');
const foundersSource = fs.existsSync(foundersPath)
  ? fs.readFileSync(foundersPath, 'utf8')
  : '';
const projectsSource = fs.existsSync(projectsPath)
  ? fs.readFileSync(projectsPath, 'utf8')
  : '';

/** @type {Array<{ what: string; where: string; needed: string }>} */
const items = [];

const runtimeSection =
  siteSource.slice(siteSource.indexOf('export const siteContent')) ||
  siteSource;

// 1. Empty social links inside siteContent.footer.social
const socialBlockMatch = runtimeSection.match(
  /social:\s*\{([\s\S]*?)\r?\n\s*\},/,
);
if (socialBlockMatch) {
  const block = socialBlockMatch[1] ?? '';
  const entryRegex =
    /(\w+)\s*:\s*\{\s*label:\s*'([^']*)'\s*,\s*href:\s*'([^']*)'\s*,?\s*\}/g;
  for (const match of block.matchAll(entryRegex)) {
    const [, key, label, href] = match;
    if (!href || !href.trim()) {
      items.push({
        what: `Footer social link "${label}" is empty`,
        where: `src/content/site.ts (footer.social.${key}.href)`,
        needed: `Official SARAS Technologies ${label} profile URL`,
      });
    }
  }
}

// 2. Placeholder contact email
const hasEnvEmail = Boolean((process.env.VITE_CONTACT_EMAIL || '').trim());
if (!hasEnvEmail && siteSource.includes("'hello@example.com'")) {
  items.push({
    what: 'Contact email uses placeholder "hello@example.com"',
    where: 'src/content/site.ts (global.email) / .env (VITE_CONTACT_EMAIL)',
    needed: 'Official studio contact email address',
  });
}

// 3. Missing form endpoint
const hasEnvForm = Boolean((process.env.VITE_FORM_ENDPOINT || '').trim());
const formEndpointMatch = runtimeSection.match(
  /formEndpoint:\s*readEnv\(\s*'VITE_FORM_ENDPOINT',\s*'([^']*)'\s*,?\s*\)/,
);
if (!hasEnvForm && (!formEndpointMatch || !formEndpointMatch[1]?.trim())) {
  items.push({
    what: 'Contact form endpoint is unset (no submission backend)',
    where:
      'src/content/site.ts (global.formEndpoint) / .env (VITE_FORM_ENDPOINT)',
    needed: 'Production Formspree / Web3Forms / API endpoint URL',
  });
}

// 4. Missing project images referenced in src/data/projects.ts
const projIdImageRegex = /id:\s*'([^']+)'[\s\S]*?image:\s*'([^']+)'/g;
for (const match of projectsSource.matchAll(projIdImageRegex)) {
  const [, id, imgPath] = match;
  const relPublic = imgPath.replace(/^\/+/, '');
  const diskPath = path.join(rootDir, 'public', relPublic);
  if (!fs.existsSync(diskPath)) {
    items.push({
      what: `Project screenshot missing for "${id}"`,
      where: `public/${relPublic} (referenced in src/data/projects.ts)`,
      needed: '1200x750 WebP screenshot (16:10 crop, under 150 KB)',
    });
  }
}

// 5. Placeholder or incomplete founders in src/data/founders.ts
const founderRegex =
  /id:\s*'([^']+)'[\s\S]*?name:\s*'([^']+)'[\s\S]*?(?=displayOrder:)/g;
for (const match of foundersSource.matchAll(founderRegex)) {
  const [block, id, name] = match;
  const hasPlaceholderBadge = /badge:\s*'Placeholder'/.test(block);
  const hasEmptyImage = /image:\s*''/.test(block);
  if (hasPlaceholderBadge || hasEmptyImage) {
    items.push({
      what: `Third/placeholder founder profile "${name}" (${id})`,
      where: `src/data/founders.ts (entry "${id}")`,
      needed:
        'Confirm whether a third co-founder is joining; supply name, role, bio, expertise, verified links, and 800x1000 WebP photo',
    });
  } else {
    if (/founderStatement:\s*undefined/.test(block)) {
      items.push({
        what: `${name}'s founder statement is unset`,
        where: `src/data/founders.ts (entry "${id}".founderStatement)`,
        needed: `One sentence in ${name.split(' ')[0]}'s own words`,
      });
    }
    if (!/\bemail:\s*['"][^'"]+['"]/.test(block)) {
      items.push({
        what: `${name}'s company email is omitted`,
        where: `src/data/founders.ts (entry "${id}".socialLinks.email)`,
        needed: `Official SARAS company email for ${name}, added with his consent`,
      });
    }
  }
}

// 6. Placeholder client projects in Work section (site.ts)
const workBlockMatch = runtimeSection.match(
  /\r?\n\s*work:\s*\{([\s\S]*?)\r?\n\s*\},\r?\n\s*team:/,
);
if (workBlockMatch) {
  const workBlock = workBlockMatch[1] ?? '';
  const workItemRegex =
    /id:\s*'([^']+)'[\s\S]*?title:\s*'([^']+)'[\s\S]*?badge:\s*'([^']+)'/g;
  for (const match of workItemRegex ? workBlock.matchAll(workItemRegex) : []) {
    const [, id, title, badge] = match;
    if (badge === 'Placeholder' || /placeholder/i.test(title)) {
      items.push({
        what: `Work slot "${title}" is a placeholder`,
        where: `src/content/site.ts (work.items -> "${id}")`,
        needed: 'Real client case study title, summary, metrics, and link',
      });
    }
  }
}

// 7. academy.nextIntake unset
const hasNextIntake = /\bnextIntake\s*:\s*['"][^'"]+['"]/.test(runtimeSection);
if (!hasNextIntake) {
  items.push({
    what: 'academy.nextIntake date is not set (hidden until configured)',
    where: 'src/content/site.ts (academy.nextIntake)',
    needed: 'Confirmed upcoming Academy intake month/cohort date if recruiting',
  });
}

// 8. Any "TODO" string inside src/
function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

const srcFiles = walkFiles(path.join(rootDir, 'src'));
for (const file of srcFiles) {
  const rel = path.relative(rootDir, file).replace(/\\/g, '/');
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (/\bTODO\b/i.test(line)) {
      items.push({
        what: `TODO comment/string: ${line.trim()}`,
        where: `${rel}:${idx + 1}`,
        needed: 'Resolve TODO item before production launch',
      });
    }
  });
}

// Write docs/PLACEHOLDERS.md
const mdLines = [
  '# PLACEHOLDERS.md — Pre-Launch Placeholder Tracker',
  '',
  'Automatically generated by `scripts/check-placeholders.mjs` during `npm run build` (`prebuild`).',
  '',
];

if (items.length === 0) {
  mdLines.push('All tracked placeholders have been resolved.');
} else {
  mdLines.push('| What | Where in the code | What is needed |');
  mdLines.push('|------|-------------------|----------------|');
  for (const item of items) {
    const clean = (s) => s.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    mdLines.push(
      `| ${clean(item.what)} | \`${clean(item.where)}\` | ${clean(item.needed)} |`,
    );
  }
}
mdLines.push('');

fs.mkdirSync(path.dirname(docsOutPath), { recursive: true });
fs.writeFileSync(docsOutPath, mdLines.join('\n'), 'utf8');

if (items.length > 0) {
  console.warn(
    `\n[prebuild] Placeholder tracker (${items.length} items -> docs/PLACEHOLDERS.md):`,
  );
  for (const item of items) {
    console.warn(`  - ${item.what} [${item.where}]`);
  }
  console.warn('');
} else {
  console.log('[prebuild] Placeholder tracker: no placeholders found.');
}
