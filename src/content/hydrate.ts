import type { AccentHeadline, SiteContent } from './site';
import { createFounderRow } from '../components/team/FounderRow';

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

  // Audience split (Start here — two equal side-by-side panels)
  renderAccentHeadline(
    document.querySelector('[data-mount="audience-headline"]'),
    content.audience.headline,
  );
  const audiencePanels = document.querySelector(
    '[data-mount="audience-panels"]',
  );
  if (audiencePanels) {
    audiencePanels.textContent = '';
    for (const panel of content.audience.panels) {
      const col = document.createElement('div');
      col.className = 'audience-panel';
      col.dataset.intentPanel = panel.id;

      const label = document.createElement('p');
      label.className = 'audience-panel__label';
      label.textContent = panel.label;

      const heading = document.createElement('h3');
      heading.className = 'audience-panel__title';
      heading.textContent = panel.title;

      const desc = document.createElement('p');
      desc.className = 'muted audience-panel__desc';
      desc.textContent = panel.description;

      const list = document.createElement('ul');
      list.className = 'audience-panel__bullets';
      for (const bullet of panel.bullets) {
        const li = document.createElement('li');
        li.className = 'audience-panel__bullet';

        const tick = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'svg',
        );
        tick.setAttribute('viewBox', '0 0 16 16');
        tick.setAttribute('width', '14');
        tick.setAttribute('height', '14');
        tick.setAttribute('fill', 'none');
        tick.setAttribute('stroke', 'currentColor');
        tick.setAttribute('stroke-width', '2');
        tick.setAttribute('stroke-linecap', 'round');
        tick.setAttribute('stroke-linejoin', 'round');
        tick.setAttribute('class', 'audience-panel__tick');
        tick.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'path',
        );
        path.setAttribute('d', 'M3.2 8.5 6.4 11.6 12.8 4.8');
        tick.append(path);

        const text = document.createElement('span');
        text.textContent = bullet;
        li.append(tick, text);
        list.append(li);
      }

      const foot = document.createElement('div');
      foot.className = 'audience-panel__foot';

      const cta = document.createElement('a');
      cta.className =
        panel.variant === 'primary'
          ? 'btn btn--primary audience-panel__cta'
          : 'btn btn--ghost audience-panel__cta';
      cta.href = panel.cta.href;
      cta.dataset.magnetic = '';
      renderButtonLabel(cta, panel.cta.label);

      const micro = document.createElement('p');
      micro.className = 'muted audience-panel__micro';
      micro.textContent = panel.micro;

      foot.append(cta, micro);
      col.append(label, heading, desc, list, foot);
      audiencePanels.append(col);
    }
  }
  const audienceOther = document.querySelector<HTMLAnchorElement>(
    '[data-mount="audience-other"]',
  );
  if (audienceOther) {
    audienceOther.href = content.audience.otherCta.href;
    renderButtonLabel(audienceOther, content.audience.otherCta.label);
  }

  // Services (hover/focus/tap rows with semantic inner trigger + live founder projects panel)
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

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'service-row__trigger';
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', `service-panel-${service.id}`);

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
      trigger.append(main);

      const demoSlot = document.createElement('div');
      demoSlot.id = `service-panel-${service.id}`;
      demoSlot.className = 'service-row__demo';
      demoSlot.dataset.mount = 'service-demo';
      demoSlot.hidden = true;

      li.append(trigger, demoSlot);
      servicesList.append(li);
    }
  }

  // Process Explorer (5 accessible step tabs + dynamic detail panel)
  renderAccentHeadline(
    document.querySelector('[data-mount="process-headline"]'),
    content.process.headline,
  );
  const processSteps = document.querySelector('[data-mount="process-steps"]');
  if (processSteps) {
    processSteps.textContent = '';
    content.process.steps.forEach((step, idx) => {
      const item = document.createElement('div');
      item.className =
        idx === 0 ? 'process-step-item is-active' : 'process-step-item';
      item.dataset.processItem = step.id;

      const tab = document.createElement('button');
      tab.type = 'button';
      tab.id = `process-tab-${step.id}`;
      tab.className = 'process-tab';
      tab.dataset.processTab = step.id;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      tab.setAttribute('aria-controls', 'process-panel-desktop');
      tab.tabIndex = idx === 0 ? 0 : -1;

      const num = document.createElement('span');
      num.className = 'process-step__num';
      num.textContent = step.num;

      const body = document.createElement('span');
      body.className = 'process-tab__body';

      const title = document.createElement('span');
      title.className = 'process-step__title';
      title.textContent = step.title;

      const desc = document.createElement('span');
      desc.className = 'muted process-step__desc';
      desc.textContent = step.description;

      body.append(title, desc);
      tab.append(num, body);

      const mobileSlot = document.createElement('div');
      mobileSlot.id = `process-mobile-${step.id}`;
      mobileSlot.className = 'process-mobile-panel';
      mobileSlot.dataset.processMobilePanel = '';
      mobileSlot.setAttribute('role', 'region');
      mobileSlot.setAttribute('aria-labelledby', tab.id);
      mobileSlot.hidden = true;

      item.append(tab, mobileSlot);
      processSteps.append(item);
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
  const workCta = document.querySelector<HTMLAnchorElement>(
    '[data-mount="work-cta"]',
  );
  if (workCta) {
    workCta.href = content.work.cta.href;
    renderButtonLabel(workCta, content.work.cta.label);
  }
  const workList = document.querySelector('[data-mount="work-list"]');
  if (workList) {
    workList.textContent = '';
    for (const item of content.work.items) {
      const li = document.createElement('li');
      li.className = 'row-item work-row';
      li.dataset.workId = item.id;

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

      li.append(title, desc, meta);
      workList.append(li);
    }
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

  const teamList = document.querySelector('[data-mount="team-list"]');
  if (teamList) {
    teamList.textContent = '';
    content.team.members.forEach((member, idx) => {
      teamList.append(
        createFounderRow(member, idx, content.team.collapsedArrow),
      );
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
