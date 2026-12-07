import type { AccentHeadline, SiteContent } from './site';

function getByPath(obj: unknown, path: string): string {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return '';
    }
  }
  return typeof current === 'string' ? current : '';
}

function renderAccentHeadline(
  el: Element | null,
  headline: AccentHeadline,
): void {
  if (!el) return;
  el.textContent = '';
  if (headline.before) {
    el.append(document.createTextNode(headline.before));
  }
  const em = document.createElement('em');
  em.textContent = headline.accent;
  el.append(em);
  if (headline.after) {
    el.append(document.createTextNode(headline.after));
  }
}

function parseStarHeadline(raw: string): AccentHeadline {
  const match = raw.match(/^(.*?)\*([^*]+)\*(.*)$/);
  if (!match) {
    return { before: raw, accent: '', after: '' };
  }
  return {
    before: match[1] ?? '',
    accent: match[2] ?? '',
    after: match[3] ?? '',
  };
}

function renderHeroHeadline(el: Element | null, rawHeadline: string): void {
  if (!el) return;
  el.textContent = '';

  const headline = parseStarHeadline(rawHeadline);

  // Manual 3-line desktop cadence: "We build software" / "that *works*, and" / "developers who can."
  const splitPhrase = 'software ';
  const beforeIdx = headline.before.indexOf(splitPhrase);
  const afterSplit = ', and ';
  const afterIdx = headline.after.indexOf(afterSplit);

  if (beforeIdx !== -1 && afterIdx !== -1) {
    const line1Text = headline.before
      .slice(0, beforeIdx + splitPhrase.length)
      .trimEnd();
    const line2Prefix = headline.before.slice(beforeIdx + splitPhrase.length);
    const line2Suffix = headline.after
      .slice(0, afterIdx + afterSplit.length)
      .trimEnd();
    const line3Text = headline.after
      .slice(afterIdx + afterSplit.length)
      .trimStart();

    const l1 = document.createElement('span');
    l1.className = 'hero-line';
    l1.textContent = line1Text;

    const l2 = document.createElement('span');
    l2.className = 'hero-line';
    l2.append(document.createTextNode(line2Prefix));
    if (headline.accent) {
      const em = document.createElement('em');
      em.textContent = headline.accent;
      l2.append(em);
    }
    l2.append(document.createTextNode(line2Suffix));

    const l3 = document.createElement('span');
    l3.className = 'hero-line';
    l3.textContent = line3Text;

    el.append(
      l1,
      document.createTextNode(' '),
      l2,
      document.createTextNode(' '),
      l3,
    );
    return;
  }

  if (!headline.accent) {
    el.textContent = rawHeadline;
    return;
  }

  renderAccentHeadline(el, headline);
}
function renderButtonLabel(el: Element, label: string): void {
  el.textContent = '';
  const trimmed = label.trimEnd();
  const trailing = trimmed.endsWith('→')
    ? '→'
    : trimmed.endsWith('↗')
      ? '↗'
      : '';
  if (trailing) {
    const textPart = trimmed.slice(0, -1).trimEnd();
    el.append(document.createTextNode(`${textPart} `));
    const arrow = document.createElement('span');
    arrow.className =
      trailing === '↗' ? 'btn__arrow btn__arrow--diag' : 'btn__arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = trailing;
    el.append(arrow);
  } else {
    el.textContent = label;
  }
}

export function hydrateSiteContent(content: SiteContent): void {
  document.title = content.meta.title;
  const metaDesc = document.querySelector<HTMLMetaElement>(
    'meta[name="description"]',
  );
  if (metaDesc) {
    metaDesc.content = content.meta.description;
  }

  document.querySelectorAll<HTMLElement>('[data-copy]').forEach((node) => {
    const path = node.dataset.copy;
    if (!path) return;
    const value = getByPath(content, path);
    if (value) {
      node.textContent = value;
    }
  });

  // Aria labels
  document.querySelectorAll('[data-nav-label]').forEach((nav) => {
    nav.setAttribute('aria-label', content.a11y.primaryNavLabel);
  });
  const footerNav = document.querySelector('[data-footer-nav-label]');
  footerNav?.setAttribute('aria-label', content.a11y.footerNavLabel);

  // Desktop + mobile nav links
  const populateNavLinks = (container: Element | null): void => {
    if (!container) return;
    container.textContent = '';
    for (const item of content.nav.links) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = item.href;
      a.textContent = item.label;
      li.append(a);
      container.append(li);
    }
  };
  populateNavLinks(document.querySelector('[data-mount="nav-links"]'));
  populateNavLinks(document.querySelector('[data-mount="mobile-nav-links"]'));
  document
    .querySelectorAll<HTMLAnchorElement>('[data-mount="nav-cta"]')
    .forEach((ctaEl) => {
      ctaEl.href = content.nav.cta.href;
      renderButtonLabel(ctaEl, content.nav.cta.label);
    });

  // Hero
  renderHeroHeadline(
    document.querySelector('[data-mount="hero-headline"]'),
    content.hero.headline,
  );
  const heroPrimary = document.querySelector<HTMLAnchorElement>(
    '[data-mount="hero-primary-cta"]',
  );
  if (heroPrimary) {
    heroPrimary.href = content.hero.primaryCta.href;
    renderButtonLabel(heroPrimary, content.hero.primaryCta.label);
  }
  const heroSecondary = document.querySelector<HTMLAnchorElement>(
    '[data-mount="hero-secondary-cta"]',
  );
  if (heroSecondary) {
    heroSecondary.href = content.hero.secondaryCta.href;
    renderButtonLabel(heroSecondary, content.hero.secondaryCta.label);
  }
  for (const callout of content.hero.callouts) {
    const el = document.querySelector<HTMLAnchorElement>(
      `[data-mount="hero-callout-${callout.id}"]`,
    );
    if (!el) continue;
    el.href = callout.href;
    const labelEl = el.querySelector<HTMLElement>('.hero-callout__label');
    if (labelEl) {
      labelEl.textContent = callout.label;
    }
  }
  const infoLoc = document.querySelector('[data-mount="hero-info-location"]');
  if (infoLoc) infoLoc.textContent = content.hero.infoBar.location;
  const infoDot = document.querySelector(
    '[data-mount="hero-availability-dot"]',
  );
  if (infoDot) {
    infoDot.classList.toggle('is-available', content.availability);
    infoDot.classList.toggle('is-unavailable', !content.availability);
  }
  const infoStatus = document.querySelector(
    '[data-mount="hero-availability-text"]',
  );
  if (infoStatus) {
    infoStatus.textContent = content.availability
      ? content.hero.infoBar.available
      : content.hero.infoBar.unavailable;
  }
  const infoScroll = document.querySelector('[data-mount="hero-info-scroll"]');
  if (infoScroll) infoScroll.textContent = content.hero.infoBar.scrollHint;

  // Audience split (Start here)
  const audienceList = document.querySelector('[data-mount="audience-list"]');
  if (audienceList) {
    audienceList.textContent = '';
    for (const row of content.audience.rows) {
      const li = document.createElement('li');
      li.className = 'audience-row';

      const a = document.createElement('a');
      a.className = 'audience-row__link';
      a.href = row.cta.href;
      a.dataset.intentRow = row.id;

      const label = document.createElement('span');
      label.className = 'audience-row__label';
      label.textContent = row.audience;

      const sentence = document.createElement('span');
      sentence.className = 'audience-row__sentence muted';
      sentence.textContent = row.sentence;

      const cta = document.createElement('span');
      cta.className = 'audience-row__cta';
      renderButtonLabel(cta, row.cta.label);

      a.append(label, sentence, cta);
      li.append(a);
      audienceList.append(li);
    }
  }

  // Services (hover rows with live demo slot)
  renderAccentHeadline(
    document.querySelector('[data-mount="services-headline"]'),
    content.services.headline,
  );
  const servicesList = document.querySelector('[data-mount="services-list"]');
  if (servicesList) {
    servicesList.textContent = '';
    for (const service of content.services.items) {
      const li = document.createElement('li');
      li.className = 'row-item service-row';
      li.dataset.service = service.id;
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      li.setAttribute('aria-expanded', 'false');

      const main = document.createElement('div');
      main.className = 'service-row__main';

      const title = document.createElement('h3');
      title.className = 'service-row__title';
      title.textContent = service.title;

      const desc = document.createElement('p');
      desc.className = 'muted service-row__desc';
      desc.textContent = service.description;

      const tags = document.createElement('ul');
      tags.className = 'tag-list service-row__tags';
      for (const tag of service.tags) {
        const tagItem = document.createElement('li');
        tagItem.className = 'tag';
        tagItem.textContent = tag;
        tags.append(tagItem);
      }

      main.append(title, desc, tags);

      const demoSlot = document.createElement('div');
      demoSlot.className = 'service-row__demo';
      demoSlot.dataset.mount = 'service-demo';

      li.append(main, demoSlot);
      servicesList.append(li);
    }
  }

  // Process
  renderAccentHeadline(
    document.querySelector('[data-mount="process-headline"]'),
    content.process.headline,
  );
  const processSteps = document.querySelector('[data-mount="process-steps"]');
  if (processSteps) {
    processSteps.textContent = '';
    content.process.steps.forEach((step, idx) => {
      const li = document.createElement('li');
      li.className = 'process-step';

      const num = document.createElement('span');
      num.className = 'process-step__num';
      num.textContent = `0${idx + 1}`;

      const title = document.createElement('h3');
      title.className = 'process-step__title';
      title.textContent = step.title;

      const desc = document.createElement('p');
      desc.className = 'muted process-step__desc';
      desc.textContent = step.description;

      li.append(num, title, desc);
      processSteps.append(li);
    });
  }

  // Academy
  renderAccentHeadline(
    document.querySelector('[data-mount="academy-headline"]'),
    content.academy.headline,
  );
  const domainsEl = document.querySelector('[data-mount="academy-domains"]');
  if (domainsEl) {
    domainsEl.textContent = '';
    for (const domain of content.academy.domains) {
      const li = document.createElement('li');
      li.className = 'tag';
      li.textContent = domain;
      domainsEl.append(li);
    }
  }
  const programEl = document.querySelector('[data-mount="academy-program"]');
  if (programEl) {
    programEl.textContent = '';
    content.academy.programSteps.forEach((step, idx) => {
      const li = document.createElement('li');
      li.className = 'program-step';
      const idxSpan = document.createElement('span');
      idxSpan.className = 'program-step__num';
      idxSpan.textContent = String(idx + 1).padStart(2, '0');
      const nameSpan = document.createElement('span');
      nameSpan.textContent = step;
      li.append(idxSpan, nameSpan);
      programEl.append(li);
    });
  }
  const certEl = document.querySelector('[data-mount="academy-certificate"]');
  if (certEl) {
    certEl.textContent = '';
    const rows: Array<[string, string]> = [
      [
        content.academy.certificate.nameLabel,
        content.academy.certificate.nameValue,
      ],
      [
        content.academy.certificate.domainLabel,
        content.academy.certificate.domainValue,
      ],
      [
        content.academy.certificate.durationLabel,
        content.academy.certificate.durationValue,
      ],
      [
        content.academy.certificate.idLabel,
        content.academy.certificate.idValue,
      ],
    ];
    for (const [label, value] of rows) {
      const row = document.createElement('div');
      row.className = 'cert-card__field';
      const dt = document.createElement('dt');
      dt.className = 'field__label';
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      row.append(dt, dd);
      certEl.append(row);
    }
  }
  const academyWhatEl = document.querySelector(
    '[data-mount="academy-what-you-get"]',
  );
  if (academyWhatEl) {
    academyWhatEl.textContent = '';
    for (const item of content.academy.whatYouGet.items) {
      const li = document.createElement('li');
      li.className = 'academy-what-item';
      li.textContent = item;
      academyWhatEl.append(li);
    }
  }
  const academyNextIntake = document.querySelector<HTMLElement>(
    '[data-mount="academy-next-intake"]',
  );
  if (academyNextIntake) {
    const intake = content.academy.nextIntake?.trim();
    if (intake) {
      academyNextIntake.hidden = false;
      academyNextIntake.textContent = `${content.academy.nextIntakeLabel}: ${intake}`;
    } else {
      academyNextIntake.hidden = true;
      academyNextIntake.textContent = '';
    }
  }
  const academyCta = document.querySelector<HTMLAnchorElement>(
    '[data-mount="academy-cta"]',
  );
  if (academyCta) {
    academyCta.href = content.academy.cta.href;
    renderButtonLabel(academyCta, content.academy.cta.label);
  }

  // Work
  renderAccentHeadline(
    document.querySelector('[data-mount="work-headline"]'),
    content.work.headline,
  );
  const workList = document.querySelector('[data-mount="work-list"]');
  if (workList) {
    workList.textContent = '';
    content.work.items.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'row-item work-row';
      li.dataset.variant = String(idx + 1);
      li.tabIndex = 0;

      const title = document.createElement('h3');
      title.className = 'work-row__title';
      title.textContent = item.title;

      const desc = document.createElement('p');
      desc.className = 'muted work-row__desc';
      desc.textContent = item.description;

      const meta = document.createElement('div');
      meta.className = 'work-row__meta';
      const badge = document.createElement('span');
      badge.className = 'tag';
      badge.textContent = item.badge;
      const status = document.createElement('span');
      status.className = 'muted work-row__status';
      status.textContent = item.status;
      meta.append(badge, status);

      const preview = document.createElement('div');
      preview.className = `work-row__preview work-row__preview--${idx + 1}`;
      preview.setAttribute('aria-hidden', 'true');

      li.append(title, desc, meta, preview);
      workList.append(li);
    });
  }

  // Team
  renderAccentHeadline(
    document.querySelector('[data-mount="team-headline"]'),
    content.team.headline,
  );
  const teamNoteEl = document.querySelector<HTMLElement>(
    '[data-mount="team-placeholder-note"]',
  );
  if (teamNoteEl) {
    const note = content.team.placeholderNote?.trim();
    if (note) {
      teamNoteEl.hidden = false;
      teamNoteEl.textContent = note;
    } else {
      teamNoteEl.hidden = true;
      teamNoteEl.textContent = '';
    }
  }

  const teamHintEl = document.querySelector<HTMLElement>(
    '[data-mount="team-hint"]',
  );
  if (teamHintEl) {
    const isFine = window.matchMedia('(pointer: fine)').matches;
    teamHintEl.textContent = isFine
      ? content.team.hintFine
      : content.team.hintTouch;
  }

  const createSocialIconSvg = (
    kind: 'linkedin' | 'github' | 'email',
  ): SVGElement => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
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
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', '3');
      rect.setAttribute('y', '3');
      rect.setAttribute('width', '14');
      rect.setAttribute('height', '14');
      rect.setAttribute('rx', '2.5');
      const p1 = document.createElementNS(ns, 'path');
      p1.setAttribute(
        'd',
        'M6.5 9v4.5M6.5 6.5v.01M10 13.5V9m0 1.5a2 2 0 0 1 4 0v3',
      );
      svg.append(rect, p1);
    } else if (kind === 'github') {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute(
        'd',
        'M8 16.5v-2.2a2.6 2.6 0 0 0-.7-2c2.3-.25 4.7-1.1 4.7-5a3.9 3.9 0 0 0-1-2.7 3.6 3.6 0 0 0-.1-2.6s-.85-.27-2.8 1a9.6 9.6 0 0 0-5 0c-1.95-1.27-2.8-1-2.8-1a3.6 3.6 0 0 0-.1 2.6 3.9 3.9 0 0 0-1 2.7c0 3.9 2.4 4.75 4.7 5a2.6 2.6 0 0 0-.7 2v2.2',
      );
      path.setAttribute('transform', 'translate(4.5 1.5)');
      svg.append(path);
    } else {
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', '2.5');
      rect.setAttribute('y', '4.5');
      rect.setAttribute('width', '15');
      rect.setAttribute('height', '11');
      rect.setAttribute('rx', '2');
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', 'M3.5 5.5 10 10.5l6.5-5');
      svg.append(rect, path);
    }

    return svg;
  };

  const teamList = document.querySelector('[data-mount="team-list"]');
  if (teamList) {
    teamList.textContent = '';
    content.team.members.forEach((member) => {
      const isOpen = false;
      const triggerId = `team-trigger-${member.id}`;
      const panelId = `team-panel-${member.id}`;

      const li = document.createElement('li');
      li.className = 'team-item';
      li.dataset.teamItem = '';
      li.dataset.memberId = member.id;

      // Single shared photo/initials wrapper animated by GSAP Flip
      const media = document.createElement('div');
      media.className = 'team-media';
      media.dataset.teamMedia = '';

      if (member.photo) {
        const img = document.createElement('img');
        img.className = 'team-media__img';
        img.src = member.photo;
        img.alt = member.name;
        img.width = 800;
        img.height = 800;
        img.loading = 'lazy';
        img.decoding = 'async';
        media.append(img);
      } else {
        const disc = document.createElement('span');
        disc.className = 'team-media__disc';
        disc.setAttribute('aria-hidden', 'true');
        disc.textContent = member.initials;
        media.append(disc);
      }

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.id = triggerId;
      trigger.className = 'team-trigger';
      trigger.setAttribute('aria-expanded', String(isOpen));
      trigger.setAttribute('aria-controls', panelId);

      const bar = document.createElement('span');
      bar.className = 'team-trigger__bar';

      const collapsedHead = document.createElement('span');
      collapsedHead.className = 'team-collapsed-head';

      const collapsedTitle = document.createElement('span');
      collapsedTitle.className = 'team-collapsed-title';

      const collapsedName = document.createElement('span');
      collapsedName.className = 'team-collapsed-name';
      collapsedName.textContent = member.name;
      collapsedTitle.append(collapsedName);

      if (member.badge) {
        const badge = document.createElement('span');
        badge.className = 'tag team-badge';
        badge.textContent = member.badge;
        collapsedTitle.append(badge);
      }

      const collapsedRole = document.createElement('span');
      collapsedRole.className = 'muted team-collapsed-role';
      collapsedRole.textContent = member.role;

      collapsedHead.append(collapsedTitle, collapsedRole);

      const expandedKicker = document.createElement('span');
      expandedKicker.className = 'team-expanded-kicker';
      expandedKicker.setAttribute('aria-hidden', 'true');
      expandedKicker.textContent = content.team.expandedLabel;

      const arrow = document.createElement('span');
      arrow.className = 'team-trigger__arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = content.team.collapsedArrow;

      bar.append(collapsedHead, expandedKicker, arrow);
      trigger.append(bar);

      const panel = document.createElement('div');
      panel.id = panelId;
      panel.className = 'team-panel';
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-labelledby', triggerId);
      panel.hidden = !isOpen;

      const expandedHead = document.createElement('div');
      expandedHead.className = 'team-expanded-head';

      const expandedName = document.createElement('h3');
      expandedName.className = 'team-expanded-name';
      expandedName.textContent = member.name;
      if (member.badge) {
        const badge = document.createElement('span');
        badge.className = 'tag team-badge';
        badge.textContent = member.badge;
        expandedName.append(document.createTextNode(' '), badge);
      }

      const expandedRole = document.createElement('p');
      expandedRole.className = 'muted team-expanded-role';
      expandedRole.textContent = member.role;

      expandedHead.append(expandedName, expandedRole);

      const details = document.createElement('div');
      details.className = 'team-details';

      const line = document.createElement('p');
      line.className = 'team-line';
      const em = document.createElement('em');
      em.textContent = member.line;
      line.append(em);
      details.append(line);

      const bio = document.createElement('p');
      bio.className = 'muted team-bio';
      bio.textContent = member.bio;
      details.append(bio);

      if (member.tags.length > 0) {
        const tagsList = document.createElement('ul');
        tagsList.className = 'tag-list team-tags';
        for (const tagText of member.tags) {
          const tagLi = document.createElement('li');
          tagLi.className = 'tag';
          tagLi.textContent = tagText;
          tagsList.append(tagLi);
        }
        details.append(tagsList);
      }

      const linkEntries: Array<{
        kind: 'linkedin' | 'github' | 'email';
        href: string;
        label: string;
      }> = [];
      if (member.links.linkedin) {
        linkEntries.push({
          kind: 'linkedin',
          href: member.links.linkedin,
          label: `${member.name} on LinkedIn`,
        });
      }
      if (member.links.github) {
        linkEntries.push({
          kind: 'github',
          href: member.links.github,
          label: `${member.name} on GitHub`,
        });
      }
      if (member.links.email) {
        linkEntries.push({
          kind: 'email',
          href: member.links.email.startsWith('mailto:')
            ? member.links.email
            : `mailto:${member.links.email}`,
          label: `Email ${member.name}`,
        });
      }

      if (linkEntries.length > 0) {
        const linksList = document.createElement('ul');
        linksList.className = 'team-links';
        for (const item of linkEntries) {
          const linkLi = document.createElement('li');
          const a = document.createElement('a');
          a.className = 'team-link';
          a.href = item.href;
          a.setAttribute('aria-label', item.label);
          if (item.kind !== 'email') {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
          }
          a.append(createSocialIconSvg(item.kind));
          linkLi.append(a);
          linksList.append(linkLi);
        }
        details.append(linksList);
      }

      panel.append(expandedHead, details);
      li.append(media, trigger, panel);
      teamList.append(li);
    });
  }

  // Contact
  renderAccentHeadline(
    document.querySelector('[data-mount="contact-headline"]'),
    content.contact.headline,
  );
  const emailRow = document.querySelector<HTMLElement>(
    '[data-mount="contact-email-row"]',
  );
  const emailLink = document.querySelector<HTMLAnchorElement>(
    '[data-mount="contact-email-link"]',
  );
  const hasRealEmail =
    Boolean(content.global.email) &&
    content.global.email !== 'hello@example.com';

  if (emailRow) {
    emailRow.hidden = !hasRealEmail;
  }
  if (emailLink && hasRealEmail) {
    emailLink.href = `mailto:${content.global.email}`;
    emailLink.textContent = content.global.email;
  }
  const nameInput = document.querySelector<HTMLInputElement>('#contact-name');
  if (nameInput) nameInput.placeholder = content.contact.form.namePlaceholder;
  const emailInput = document.querySelector<HTMLInputElement>('#contact-email');
  if (emailInput)
    emailInput.placeholder = content.contact.form.emailPlaceholder;
  const messageInput =
    document.querySelector<HTMLTextAreaElement>('#contact-message');
  if (messageInput) {
    messageInput.placeholder = content.contact.form.messagePlaceholder;
  }

  const intentsEl = document.querySelector<HTMLSelectElement>(
    '[data-mount="contact-intents"]',
  );
  if (intentsEl) {
    intentsEl.textContent = '';
    for (const optionText of content.contact.form.intentOptions) {
      const option = document.createElement('option');
      option.value = optionText;
      option.textContent = optionText;
      intentsEl.append(option);
    }
  }

  const nextStepsEl = document.querySelector(
    '[data-mount="contact-next-steps"]',
  );
  if (nextStepsEl) {
    nextStepsEl.textContent = '';
    content.contact.nextSteps.items.forEach((step, idx) => {
      const li = document.createElement('li');
      li.className = 'contact-next__item';

      const num = document.createElement('span');
      num.className = 'contact-next__num';
      num.textContent = String(idx + 1).padStart(2, '0');

      const text = document.createElement('span');
      text.className = 'muted';
      text.textContent = step;

      li.append(num, text);
      nextStepsEl.append(li);
    });
  }

  // Footer
  const footerAction = document.querySelector<HTMLAnchorElement>(
    '[data-mount="footer-action"]',
  );
  if (footerAction) {
    footerAction.href = content.footer.actionCta.href;
    footerAction.setAttribute('aria-label', content.footer.actionCta.label);
  }

  const populateFooterList = (
    container: Element | null,
    items: readonly {
      label: string;
      href: string;
      external?: boolean;
      placeholder?: boolean;
    }[],
  ): void => {
    if (!container) return;
    container.textContent = '';
    for (const link of items) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.textContent = link.label;
      if (link.placeholder) {
        a.href = '#';
        a.setAttribute('aria-disabled', 'true');
        a.dataset.placeholder = 'true';
      } else {
        a.href = link.href;
        if (link.external) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
      }
      li.append(a);
      container.append(li);
    }
  };

  populateFooterList(
    document.querySelector('[data-mount="footer-col-site"]'),
    content.footer.columns.site.links,
  );
  populateFooterList(
    document.querySelector('[data-mount="footer-col-legal"]'),
    content.footer.columns.legal.links,
  );
  populateFooterList(
    document.querySelector('[data-mount="footer-links"]'),
    content.footer.links,
  );

  const socialCol = document.querySelector<HTMLElement>(
    '[data-mount="footer-social-col"]',
  );
  const socialList = document.querySelector('[data-mount="footer-col-social"]');
  const socialEntries = [
    content.footer.social.linkedin,
    content.footer.social.github,
    content.footer.social.instagram,
  ].map((entry) => {
    const trimmed = entry.href.trim();
    return {
      label: entry.label,
      href: trimmed || '#',
      external: Boolean(trimmed),
      placeholder: !trimmed,
    };
  });
  if (socialList) {
    populateFooterList(socialList, socialEntries);
  }
  if (socialCol) {
    socialCol.hidden = false;
  }

  const footerTopBtn = document.querySelector<HTMLButtonElement>(
    '[data-action="back-to-top"]',
  );
  if (footerTopBtn) {
    renderButtonLabel(footerTopBtn, content.footer.backToTop);
  }

  const footerWordmarkText = document.querySelector<HTMLElement>(
    '[data-mount="footer-wordmark-text"]',
  );
  if (footerWordmarkText) {
    footerWordmarkText.textContent = content.global.wordmark;
  }
}
