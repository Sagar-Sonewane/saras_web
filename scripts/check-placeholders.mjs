import fs from 'node:fs';
import path from 'node:path';

const sitePath = path.resolve(process.cwd(), 'src/content/site.ts');
const source = fs.readFileSync(sitePath, 'utf8');

const warnings = [];

const runtimeSection =
  source.slice(source.indexOf('export const siteContent')) || source;

// Check social links inside siteContent.footer.social: { ... }
const socialBlockMatch = runtimeSection.match(/social:\s*\{([\s\S]*?)\n\s*\},/);
if (socialBlockMatch) {
  const block = socialBlockMatch[1] ?? '';
  const entryRegex =
    /(\w+)\s*:\s*\{\s*label:\s*'([^']*)'\s*,\s*href:\s*'([^']*)'\s*,?\s*\}/g;
  for (const match of block.matchAll(entryRegex)) {
    const [, key, label, href] = match;
    if (!href || !href.trim()) {
      warnings.push(
        `Social link "${label}" (footer.social.${key}) has an empty href placeholder.`,
      );
    }
  }
}

// Check contact email fallback
const hasEnvEmail = Boolean((process.env.VITE_CONTACT_EMAIL || '').trim());
if (!hasEnvEmail && source.includes("'hello@example.com'")) {
  warnings.push(
    'Contact email (global.email) is using placeholder "hello@example.com" (VITE_CONTACT_EMAIL is unset).',
  );
}

if (warnings.length > 0) {
  console.warn('\n[prebuild] Placeholder check warnings:');
  for (const line of warnings) {
    console.warn(`  - ${line}`);
  }
  console.warn('');
} else {
  console.log(
    '[prebuild] Placeholder check: no placeholder social links or email detected.',
  );
}
