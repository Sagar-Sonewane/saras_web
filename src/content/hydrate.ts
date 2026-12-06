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

function renderHeroHeadline(
  el: Element | null,
  headline: AccentHeadline,
): void {
  if (!el) return;
  el.textContent = '';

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
    const em = document.createElement('em');
    em.textContent = headline.accent;
    l2.append(em, document.createTextNode(line2Suffix));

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

  renderAccentHeadline(el, headline);
}
function renderButtonLabel(el: Element, label: string): void {
  el.textContent = '';
  const trimmed = label.trimEnd();
  if (trimmed.endsWith('→')) {
    const textPart = trimmed.slice(0, -1).trimEnd();
    el.append(document.createTextNode(`${textPart} `));
    const arrow = document.createElement('span');
    arrow.className = 'btn__arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    el.append(arrow);
  } else {
    el.textContent = label;
  }
}

function renderMarqueeGroup(
  items: readonly string[],
  isClone: boolean,
): HTMLUListElement {
  const group = document.createElement('ul');
  group.className = isClone
    ? 'marquee__group marquee__group--clone'
    : 'marquee__group';
  group.dataset.mount = isClone ? 'hero-marquee-clone' : 'hero-marquee-group';
  if (isClone) {
    group.setAttribute('aria-hidden', 'true');
  }

  items.forEach((label) => {
    const li = document.createElement('li');
    li.className = 'marquee__item';

    const text = document.createElement('span');
    text.textContent = label;

    const sep = document.createElement('span');
    sep.className = 'marquee__sep';
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '✦';

    li.append(text, sep);
    group.append(li);
  });

  return group;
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
  const heroMarquee = document.querySelector('[data-mount="hero-marquee"]');
  if (heroMarquee) {
    heroMarquee.textContent = '';
    const track = document.createElement('div');
    track.className = 'marquee__track';
    track.dataset.mount = 'hero-marquee-track';
    track.append(
      renderMarqueeGroup(content.hero.marquee, false),
      renderMarqueeGroup(content.hero.marquee, true),
    );
    heroMarquee.append(track);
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
  const teamList = document.querySelector('[data-mount="team-list"]');
  if (teamList) {
    teamList.textContent = '';
    for (const member of content.team.members) {
      const li = document.createElement('li');
      li.className = 'row-item team-row';

      const disc = document.createElement('span');
      disc.className = 'team-row__disc';
      disc.setAttribute('aria-hidden', 'true');
      disc.textContent = member.initials;

      const heading = document.createElement('div');
      heading.className = 'team-row__heading';

      const name = document.createElement('h3');
      name.className = 'team-row__name';
      name.textContent = member.name;

      const badge = document.createElement('span');
      badge.className = 'tag team-row__badge';
      badge.textContent = member.badge;

      heading.append(name, badge);

      const role = document.createElement('p');
      role.className = 'tag team-row__role';
      role.textContent = member.role;

      const note = document.createElement('p');
      note.className = 'muted team-row__note';
      note.textContent = member.note;

      li.append(disc, heading, role, note);
      teamList.append(li);
    }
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

  // Footer
  const footerLinks = document.querySelector('[data-mount="footer-links"]');
  if (footerLinks) {
    footerLinks.textContent = '';
    for (const link of content.footer.links) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = link.href;
      a.textContent = link.label;
      li.append(a);
      footerLinks.append(li);
    }
  }
}
