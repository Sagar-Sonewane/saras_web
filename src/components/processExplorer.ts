import gsap from 'gsap';
import type {
  ProcessIllustration,
  ProcessStep,
  SiteContent,
} from '../content/site';

export function renderProcessIllustration(
  illustration: ProcessIllustration,
  labelText: string,
  reducedMotion: boolean,
  checksAnimated: boolean,
): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'demo-frame process-illu';

  const bar = document.createElement('div');
  bar.className = 'demo-frame__bar';
  const dots = document.createElement('span');
  dots.className = 'demo-frame__dots';
  dots.setAttribute('aria-hidden', 'true');
  dots.append(
    document.createElement('span'),
    document.createElement('span'),
    document.createElement('span'),
  );
  const meta = document.createElement('p');
  meta.className = 'demo-frame__meta';
  meta.textContent = labelText;
  bar.append(dots, meta);
  wrap.append(bar);

  if (illustration.kind === 'brief') {
    const card = document.createElement('div');
    card.className = 'illu-brief';

    const list = document.createElement('ul');
    list.className = 'illu-brief__rows';
    for (const label of illustration.items) {
      const li = document.createElement('li');
      li.className = 'illu-brief__row';
      const key = document.createElement('span');
      key.className = 'illu-brief__key';
      key.textContent = label;
      const barLine = document.createElement('span');
      barLine.className = 'illu-brief__line';
      barLine.setAttribute('aria-hidden', 'true');
      li.append(key, barLine);
      list.append(li);
    }

    const stamp = document.createElement('span');
    stamp.className = 'tag illu-badge';
    stamp.textContent = illustration.badge;

    card.append(list, stamp);
    wrap.append(card);
  } else if (illustration.kind === 'milestones') {
    const grid = document.createElement('div');
    grid.className = 'illu-milestones';

    const widths = ['34%', '62%', '86%', '52%'];
    illustration.items.forEach((label, idx) => {
      const row = document.createElement('div');
      row.className = 'illu-milestone';

      const tag = document.createElement('span');
      tag.className = 'illu-milestone__label';
      tag.textContent = label;

      const track = document.createElement('div');
      track.className = 'illu-milestone__track';
      track.setAttribute('aria-hidden', 'true');

      const fill = document.createElement('span');
      fill.className = 'illu-milestone__bar';
      fill.style.width = widths[idx % widths.length];
      track.append(fill);

      row.append(tag, track);
      grid.append(row);
    });

    const badge = document.createElement('span');
    badge.className = 'tag illu-badge';
    badge.textContent = illustration.badge;
    grid.append(badge);
    wrap.append(grid);
  } else if (illustration.kind === 'demos') {
    const list = document.createElement('ul');
    list.className = 'illu-demos';
    for (const label of illustration.items) {
      const li = document.createElement('li');
      li.className = 'illu-demo';

      const name = document.createElement('span');
      name.className = 'illu-demo__name';
      name.textContent = label;

      const chip = document.createElement('span');
      chip.className = 'tag illu-badge';
      chip.textContent = illustration.badge;

      li.append(name, chip);
      list.append(li);
    }
    wrap.append(list);
  } else if (illustration.kind === 'checks') {
    const list = document.createElement('ul');
    list.className = 'illu-checks';
    illustration.items.forEach((label) => {
      const li = document.createElement('li');
      li.className = 'illu-check';
      if (reducedMotion || checksAnimated) {
        li.classList.add('is-filled');
      }

      const dot = document.createElement('span');
      dot.className = 'illu-check__dot';
      dot.setAttribute('aria-hidden', 'true');

      const name = document.createElement('span');
      name.textContent = label;

      li.append(dot, name);
      list.append(li);
    });
    wrap.append(list);
  } else {
    const list = document.createElement('ul');
    list.className = 'illu-handover';
    for (const item of illustration.items) {
      const li = document.createElement('li');
      li.className = 'illu-handover__item';

      const mark = document.createElement('span');
      mark.className = 'illu-handover__mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '→';

      const text = document.createElement('span');
      text.textContent = item;

      li.append(mark, text);
      list.append(li);
    }
    wrap.append(list);
  }

  return wrap;
}

export function buildProcessStepContent(
  step: ProcessStep,
  explorerCopy: SiteContent['process']['explorer'],
  reducedMotion: boolean,
  checksAnimated: boolean,
): HTMLElement {
  const inner = document.createElement('div');
  inner.className = 'process-panel__inner';

  const header = document.createElement('p');
  header.className = 'process-panel__step';
  header.textContent = `Step ${step.num} · ${step.title}`;

  const receiveBlock = document.createElement('div');
  receiveBlock.className = 'process-panel__receive-wrap';

  const receiveLabel = document.createElement('p');
  receiveLabel.className = 'process-panel__sublabel';
  receiveLabel.textContent = explorerCopy.youReceiveLabel;

  const receiveText = document.createElement('p');
  receiveText.className = 'process-panel__receive';
  receiveText.textContent = step.receive;

  receiveBlock.append(receiveLabel, receiveText);

  const cols = document.createElement('div');
  cols.className = 'process-panel__cols';

  const buildListCol = (heading: string, lines: readonly string[]) => {
    const col = document.createElement('div');
    col.className = 'process-panel__col';
    const h = document.createElement('p');
    h.className = 'process-panel__sublabel';
    h.textContent = heading;
    const ul = document.createElement('ul');
    ul.className = 'process-panel__list';
    for (const line of lines) {
      const li = document.createElement('li');
      li.textContent = line;
      ul.append(li);
    }
    col.append(h, ul);
    return col;
  };

  cols.append(
    buildListCol(explorerCopy.weDoLabel, step.weDo),
    buildListCol(explorerCopy.youDoLabel, step.youDo),
  );

  const illu = renderProcessIllustration(
    step.illustration,
    explorerCopy.illustrationLabel,
    reducedMotion,
    checksAnimated,
  );

  inner.append(header, receiveBlock, cols, illu);
  return inner;
}

export function animateTestChecksOnce(
  container: ParentNode,
  reducedMotion: boolean,
): () => void {
  const items = Array.from(
    container.querySelectorAll<HTMLElement>('.illu-check'),
  );
  if (items.length === 0) return () => {};

  if (reducedMotion) {
    items.forEach((el) => el.classList.add('is-filled'));
    return () => {};
  }

  const timers: number[] = [];
  items.forEach((el, idx) => {
    el.classList.remove('is-filled');
    const tid = window.setTimeout(
      () => {
        el.classList.add('is-filled');
      },
      120 + idx * 140,
    );
    timers.push(tid);
  });

  return () => {
    timers.forEach((t) => window.clearTimeout(t));
  };
}

export function createProcessSwapTimeline(
  panelHost: HTMLElement,
  nextContent: HTMLElement,
  reducedMotion: boolean,
  onSwapped?: () => void,
): gsap.core.Timeline | null {
  if (reducedMotion) {
    panelHost.textContent = '';
    panelHost.append(nextContent);
    onSwapped?.();
    return null;
  }

  const existing = panelHost.firstElementChild as HTMLElement | null;
  const tl = gsap.timeline();

  if (existing) {
    tl.to(existing, {
      opacity: 0,
      duration: 0.15,
      ease: 'power2.in',
    });
  }

  tl.add(() => {
    panelHost.textContent = '';
    gsap.set(nextContent, { opacity: 0, y: 12 });
    panelHost.append(nextContent);
    onSwapped?.();
  });

  tl.to(nextContent, {
    opacity: 1,
    y: 0,
    duration: 0.35,
    ease: 'expo.out',
    clearProps: 'opacity,transform',
  });

  return tl;
}
