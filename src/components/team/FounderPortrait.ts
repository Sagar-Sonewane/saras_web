import type { FounderProfile } from '../../data/founders';

/**
 * Creates the single shared portrait/avatar container animated continuously
 * by GSAP Flip between collapsed circular avatar and expanded editorial portrait.
 * Falls back cleanly to a neutral initials disc if no image is configured or loading fails.
 */
export function createFounderPortrait(founder: FounderProfile): HTMLElement {
  const media = document.createElement('div');
  media.className = 'team-media';
  media.dataset.teamMedia = '';

  const mountFallback = (): void => {
    media.textContent = '';
    const disc = document.createElement('span');
    disc.className = 'team-media__disc';
    disc.setAttribute('aria-hidden', 'true');
    disc.textContent = founder.initials;
    media.append(disc);
  };

  if (founder.image.trim()) {
    const img = document.createElement('img');
    img.className = 'team-media__img';
    img.src = founder.image.trim();
    img.alt = founder.name;
    if (founder.imagePosition?.trim()) {
      img.style.objectPosition = founder.imagePosition.trim();
    }
    img.width = 800;
    img.height = 1000;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', mountFallback, { once: true });
    media.append(img);
  } else {
    mountFallback();
  }

  return media;
}
