import gsap from 'gsap';
import type { Project, ServicesPanelContent } from '../content/site';

export interface ProjectPanelController {
  readonly element: HTMLElement;
  setProjects: (projects: readonly Project[], animate?: boolean) => void;
  destroy: () => void;
}

function getInitials(title: string): string {
  const words = title
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return 'SR';
  if (words.length === 1) {
    const caps = words[0].match(/[A-Z]/g);
    if (caps && caps.length >= 2) {
      return `${caps[0]}${caps[1]}`;
    }
    return words[0].slice(0, 2).toUpperCase();
  }
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function buildMediaBlock(project: Project): HTMLElement {
  const media = document.createElement('div');
  media.className = 'project-media';

  const appendPlaceholder = (): void => {
    media.textContent = '';
    const box = document.createElement('div');
    box.className = 'project-media__placeholder';
    box.setAttribute('aria-hidden', 'true');

    const initials = document.createElement('span');
    initials.className = 'project-media__initials';
    initials.textContent = getInitials(project.title);

    box.append(initials);
    media.append(box);
  };

  if (project.image && project.imageAvailable) {
    const img = document.createElement('img');
    img.className = 'project-media__img';
    img.src = project.image;
    img.alt = project.imageAlt ?? project.title;
    img.width = 1200;
    img.height = 750;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', appendPlaceholder, { once: true });
    media.append(img);
  } else {
    appendPlaceholder();
  }

  return media;
}

function buildLinksRow(
  project: Project,
  defaults: ServicesPanelContent['defaultLinkLabels'],
): HTMLElement | null {
  const entries: Array<{ href: string; label: string; ariaLabel: string }> = [];

  if (project.links.live) {
    entries.push({
      href: project.links.live,
      label: project.linkLabels?.live ?? defaults.live,
      ariaLabel: `${project.title} live website (opens in new tab)`,
    });
  }
  if (project.links.store) {
    entries.push({
      href: project.links.store,
      label: project.linkLabels?.store ?? defaults.store,
      ariaLabel: `${project.title} on Microsoft Store (opens in new tab)`,
    });
  }
  if (project.links.github) {
    entries.push({
      href: project.links.github,
      label: project.linkLabels?.github ?? defaults.github,
      ariaLabel: `${project.title} on GitHub (opens in new tab)`,
    });
  }

  if (entries.length === 0) return null;

  const links = document.createElement('div');
  links.className = 'project-links';

  for (const item of entries) {
    const a = document.createElement('a');
    a.className = 'btn btn--ghost btn--sm project-link';
    a.href = item.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', item.ariaLabel);
    a.textContent = item.label;
    links.append(a);
  }

  return links;
}

function buildProjectBody(
  project: Project,
  copy: ServicesPanelContent,
): HTMLElement {
  const body = document.createElement('div');
  body.className = 'project-panel__body';

  body.append(buildMediaBlock(project));

  const titleRow = document.createElement('div');
  titleRow.className = 'project-panel__title-row';

  const title = document.createElement('h4');
  title.className = 'project-panel__title';
  title.textContent = project.title;
  titleRow.append(title);

  if (project.stat?.verified) {
    const stat = document.createElement('div');
    stat.className = 'project-stat';

    const badge = document.createElement('span');
    badge.className = 'tag project-stat__badge';
    badge.textContent = project.stat.text || copy.statBadgeText;

    const asOf = document.createElement('span');
    asOf.className = 'muted project-stat__asof';
    asOf.textContent = `${copy.statAsOfPrefix} ${project.stat.asOf}`;

    stat.append(badge, asOf);
    titleRow.append(stat);
  }

  body.append(titleRow);

  const summary = document.createElement('p');
  summary.className = 'muted project-panel__summary';
  summary.textContent = project.summary;
  body.append(summary);

  if (project.note) {
    const note = document.createElement('p');
    note.className = 'muted project-panel__note';
    note.textContent = project.note;
    body.append(note);
  }

  if (project.facts && project.facts.length > 0) {
    const facts = document.createElement('ul');
    facts.className = 'project-facts';
    for (const factText of project.facts) {
      const li = document.createElement('li');
      li.className = 'project-facts__item';
      li.textContent = factText;
      facts.append(li);
    }
    body.append(facts);
  }

  if (project.tags.length > 0) {
    const tags = document.createElement('ul');
    tags.className = 'tag-list project-tags';
    for (const tagText of project.tags) {
      const li = document.createElement('li');
      li.className = 'tag';
      li.textContent = tagText;
      tags.append(li);
    }
    body.append(tags);
  }

  const foot = document.createElement('div');
  foot.className = 'project-panel__foot';

  const author = document.createElement('p');
  author.className = 'project-panel__author';
  author.textContent = `${copy.builtByPrefix} ${project.builtBy}`;
  foot.append(author);

  const linksRow = buildLinksRow(project, copy.defaultLinkLabels);
  if (linksRow) {
    foot.append(linksRow);
  }

  body.append(foot);
  return body;
}

export function createProjectPanel(
  copy: ServicesPanelContent,
  reducedMotion: boolean,
  isFixedHeightDesktop: boolean,
): ProjectPanelController {
  const frame = document.createElement('div');
  frame.className = isFixedHeightDesktop
    ? 'demo-frame project-panel project-panel--desktop'
    : 'demo-frame project-panel project-panel--inline';

  const head = document.createElement('div');
  head.className = 'project-panel__head';

  const headText = document.createElement('div');
  headText.className = 'project-panel__head-text';

  const kicker = document.createElement('p');
  kicker.className = 'project-panel__kicker';
  kicker.textContent = copy.label;

  const sublabel = document.createElement('p');
  sublabel.className = 'muted project-panel__sub';
  sublabel.textContent = copy.sublabel;

  headText.append(kicker, sublabel);
  head.append(headText);

  const tabsHost = document.createElement('div');
  tabsHost.className = 'project-tabs';
  tabsHost.setAttribute('role', 'tablist');
  tabsHost.setAttribute('aria-label', copy.label);
  tabsHost.hidden = true;

  const bodySlot = document.createElement('div');
  bodySlot.className = 'project-panel__slot';

  frame.append(head, tabsHost, bodySlot);

  let currentList: readonly Project[] = [];
  let activeIndex = 0;
  let activeProjectId = '';
  let activeTween: gsap.core.Tween | null = null;
  let swapToken = 0;

  const renderTabs = (): void => {
    tabsHost.textContent = '';
    if (currentList.length <= 1) {
      tabsHost.hidden = true;
      return;
    }

    tabsHost.hidden = false;
    currentList.forEach((proj, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'project-tab';
      btn.setAttribute('role', 'tab');
      const selected = idx === activeIndex;
      btn.setAttribute('aria-selected', String(selected));
      btn.tabIndex = selected ? 0 : -1;
      btn.textContent = proj.title;

      btn.addEventListener('click', () => {
        if (idx === activeIndex) return;
        activeIndex = idx;
        renderTabs();
        renderProject(currentList[idx], true);
      });

      btn.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + delta + currentList.length) % currentList.length;
        activeIndex = nextIdx;
        renderTabs();
        const nextBtn =
          tabsHost.querySelectorAll<HTMLButtonElement>('.project-tab')[nextIdx];
        nextBtn?.focus();
        renderProject(currentList[nextIdx], true);
      });

      tabsHost.append(btn);
    });
  };

  const renderProject = (
    project: Project | undefined,
    animate: boolean,
  ): void => {
    if (!project) return;
    if (activeProjectId === project.id && bodySlot.childElementCount > 0) {
      return;
    }

    swapToken += 1;
    const token = swapToken;
    activeProjectId = project.id;
    activeTween?.kill();
    activeTween = null;

    const nextBody = buildProjectBody(project, copy);

    if (reducedMotion || !animate) {
      bodySlot.textContent = '';
      bodySlot.append(nextBody);
      return;
    }

    bodySlot.textContent = '';
    bodySlot.append(nextBody);
    activeTween = gsap.fromTo(
      nextBody,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: 0.3,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
        onComplete: () => {
          if (token === swapToken) activeTween = null;
        },
      },
    );
  };

  const setProjects = (projects: readonly Project[], animate = true): void => {
    if (projects.length === 0) return;
    const isSameList =
      projects.length === currentList.length &&
      projects.every((p, i) => p.id === currentList[i]?.id);
    if (isSameList && bodySlot.childElementCount > 0) return;

    currentList = projects;
    activeIndex = 0;
    renderTabs();
    renderProject(projects[0], animate);
  };

  return {
    element: frame,
    setProjects,
    destroy: () => {
      activeTween?.kill();
      activeTween = null;
    },
  };
}
