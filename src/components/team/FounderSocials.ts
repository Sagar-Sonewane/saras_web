import type { FounderSocialLinks } from '../../data/founders';

const SVG_NS = 'http://www.w3.org/2000/svg';

type SocialKind = 'linkedin' | 'github' | 'portfolio' | 'email';

function createSocialIconSvg(kind: SocialKind): SVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.6');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  if (kind === 'linkedin') {
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', '3');
    rect.setAttribute('y', '3');
    rect.setAttribute('width', '14');
    rect.setAttribute('height', '14');
    rect.setAttribute('rx', '2.5');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute(
      'd',
      'M6.5 9v4.5M6.5 6.5v.01M10 13.5V9m0 1.5a2 2 0 0 1 4 0v3',
    );
    svg.append(rect, path);
  } else if (kind === 'github') {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute(
      'd',
      'M8 16.5v-2.2a2.6 2.6 0 0 0-.7-2c2.3-.25 4.7-1.1 4.7-5a3.9 3.9 0 0 0-1-2.7 3.6 3.6 0 0 0-.1-2.6s-.85-.27-2.8 1a9.6 9.6 0 0 0-5 0c-1.95-1.27-2.8-1-2.8-1a3.6 3.6 0 0 0-.1 2.6 3.9 3.9 0 0 0-1 2.7c0 3.9 2.4 4.75 4.7 5a2.6 2.6 0 0 0-.7 2v2.2',
    );
    path.setAttribute('transform', 'translate(4.5 1.5)');
    svg.append(path);
  } else if (kind === 'portfolio') {
    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', '10');
    circle.setAttribute('cy', '10');
    circle.setAttribute('r', '7');
    const ellipse = document.createElementNS(SVG_NS, 'ellipse');
    ellipse.setAttribute('cx', '10');
    ellipse.setAttribute('cy', '10');
    ellipse.setAttribute('rx', '3');
    ellipse.setAttribute('ry', '7');
    const equator = document.createElementNS(SVG_NS, 'path');
    equator.setAttribute('d', 'M3.2 10h13.6');
    svg.append(circle, ellipse, equator);
  } else {
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', '2.5');
    rect.setAttribute('y', '4.5');
    rect.setAttribute('width', '15');
    rect.setAttribute('height', '11');
    rect.setAttribute('rx', '2');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M3.5 5.5 10 10.5l6.5-5');
    svg.append(rect, path);
  }

  return svg;
}

export function createFounderSocials(
  name: string,
  links: FounderSocialLinks,
): HTMLUListElement | null {
  const entries: Array<{
    kind: SocialKind;
    href: string;
    label: string;
    external: boolean;
  }> = [];

  if (links.linkedin?.trim()) {
    entries.push({
      kind: 'linkedin',
      href: links.linkedin.trim(),
      label: `${name} on LinkedIn`,
      external: true,
    });
  }
  if (links.github?.trim()) {
    entries.push({
      kind: 'github',
      href: links.github.trim(),
      label: `${name} on GitHub`,
      external: true,
    });
  }
  const websiteHref = (links.website ?? links.portfolio)?.trim();
  if (websiteHref) {
    entries.push({
      kind: 'portfolio',
      href: websiteHref,
      label: `${name} portfolio website`,
      external: true,
    });
  }
  if (links.email?.trim()) {
    const raw = links.email.trim();
    entries.push({
      kind: 'email',
      href: raw.startsWith('mailto:') ? raw : `mailto:${raw}`,
      label: `Email ${name}`,
      external: false,
    });
  }

  if (entries.length === 0) return null;

  const list = document.createElement('ul');
  list.className = 'team-links';

  for (const item of entries) {
    const li = document.createElement('li');
    li.className = 'team-link-item';

    const a = document.createElement('a');
    a.className = 'team-link';
    a.href = item.href;
    a.setAttribute('aria-label', item.label);
    a.title = item.label;
    if (item.external) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    a.append(createSocialIconSvg(item.kind));
    li.append(a);
    list.append(li);
  }

  return list;
}
