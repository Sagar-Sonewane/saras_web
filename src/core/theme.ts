import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { qsa, qs } from '../utils/dom';

gsap.registerPlugin(ScrollTrigger);

let triggers: ScrollTrigger[] = [];

/**
 * Sync the fixed navigation bar theme to whichever [data-theme] section sits under it.
 * Sections own their own background and text tokens via CSS [data-theme].
 */
export function init(): void {
  destroy();

  const header = qs<HTMLElement>('[data-mount="site-header"]');
  const sections = qsa<HTMLElement>('main > section[data-theme]');
  if (!header || sections.length === 0) return;

  const firstTheme = sections[0].dataset.theme;
  if (firstTheme) {
    header.dataset.theme = firstTheme;
  }

  sections.forEach((section) => {
    const theme = section.dataset.theme;
    if (!theme) return;

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 40px',
      end: 'bottom 40px',
      onToggle: (self) => {
        if (self.isActive) {
          header.dataset.theme = theme;
        }
      },
    });
    triggers.push(trigger);
  });
}

export function destroy(): void {
  triggers.forEach((t) => t.kill());
  triggers = [];
}
