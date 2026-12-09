import type { FounderProfile } from '../../data/founders';
import { createFounderDetails } from './FounderDetails';
import { createFounderPortrait } from './FounderPortrait';

export function createFounderRow(
  founder: FounderProfile,
  index: number,
  collapsedArrow: string,
): HTMLLIElement {
  const triggerId = `team-trigger-${founder.id}`;
  const panelId = `team-panel-${founder.id}`;
  const orderNumber = Number.isFinite(founder.displayOrder)
    ? founder.displayOrder
    : index + 1;
  const ordinal = String(orderNumber).padStart(2, '0');
  const hasStatement = Boolean(founder.founderStatement?.trim());

  const li = document.createElement('li');
  li.className = hasStatement
    ? 'team-item'
    : 'team-item team-item--no-statement';
  li.dataset.teamItem = '';
  li.dataset.memberId = founder.id;

  const media = createFounderPortrait(founder);

  const caption = document.createElement('p');
  caption.className = 'team-portrait-label';
  caption.setAttribute('aria-hidden', 'true');
  caption.textContent = `FOUNDER / ${ordinal}`;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.id = triggerId;
  trigger.className = 'team-trigger';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', panelId);

  const headerGrid = document.createElement('span');
  headerGrid.className = 'team-trigger__grid';

  // Designation accent label visible in expanded column 2
  const expandedRole = document.createElement('span');
  expandedRole.className = 'team-expanded-kicker';
  expandedRole.textContent = founder.role;

  // Shared-element name node animated seamlessly between collapsed row and expanded editorial header
  const identity = document.createElement('span');
  identity.className = 'team-identity';

  const nameSpan = document.createElement('span');
  nameSpan.className = 'team-name';
  nameSpan.dataset.teamName = '';
  nameSpan.textContent = founder.name;
  identity.append(nameSpan);

  if (founder.badge) {
    const badge = document.createElement('span');
    badge.className = 'tag team-badge';
    badge.textContent = founder.badge;
    identity.append(badge);
  }

  const collapsedMeta = document.createElement('span');
  collapsedMeta.className = 'team-collapsed-meta';

  const collapsedRole = document.createElement('span');
  collapsedRole.className = 'team-collapsed-role';
  collapsedRole.textContent = founder.role;

  const collapsedIntro = document.createElement('span');
  collapsedIntro.className = 'muted team-collapsed-intro';
  collapsedIntro.textContent = founder.shortBio;

  collapsedMeta.append(collapsedRole, collapsedIntro);

  const arrow = document.createElement('span');
  arrow.className = 'team-trigger__arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = collapsedArrow;

  headerGrid.append(expandedRole, identity, collapsedMeta, arrow);
  trigger.append(headerGrid);

  const panel = document.createElement('div');
  panel.id = panelId;
  panel.className = 'team-panel';
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-labelledby', triggerId);
  panel.hidden = true;

  const a11yHeading = document.createElement('h3');
  a11yHeading.className = 'sr-only';
  a11yHeading.textContent = `${founder.name} — ${founder.role}`;

  const details = createFounderDetails(founder);
  panel.append(a11yHeading, details);

  li.append(media, caption, trigger, panel);
  return li;
}
