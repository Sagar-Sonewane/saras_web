import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { DeviceInfo } from '../core/device';
import { qsa } from '../utils/dom';
import {
  MASK_RISE,
  MAX_CONCURRENT_EFFECT_TYPES,
  ODOMETER,
  RESIZE_DEBOUNCE_MS,
  ROLL_SWAP,
  SCRAMBLE,
  SCROLL_TRIGGER_START,
  SQUIGGLE,
  TRIGGER_VIEWPORT_RATIO,
  TYPEWRITER,
  WORD_REVEAL,
  scaleDistance,
  scaleDuration,
} from './motionConfig';

gsap.registerPlugin(ScrollTrigger, SplitText);

const SVG_NS = 'http://www.w3.org/2000/svg';
const playedElements = new WeakSet<HTMLElement>();

export type TextFxKind =
  'mask' | 'scramble' | 'type' | 'reveal' | 'odo' | 'squiggle' | 'roll';

export interface TextFxHandle {
  play: () => void;
  destroy: () => void;
  snapToFinal?: () => void;
  timeline?: gsap.core.Timeline;
}

export interface MaskRiseOptions {
  reducedMotion?: boolean;
  paused?: boolean;
  italicLast?: boolean;
  start?: string;
  onComplete?: () => void;
}

export interface ScrambleOptions {
  reducedMotion?: boolean;
  paused?: boolean;
  start?: string;
  onComplete?: () => void;
}

export interface TypewriterOptions {
  reducedMotion?: boolean;
  paused?: boolean;
  threshold?: number;
  container?: HTMLElement | null;
  onComplete?: () => void;
}

export interface ScrollRevealOptions {
  reducedMotion?: boolean;
  paused?: boolean;
  start?: string;
  onComplete?: () => void;
}

export interface OdometerOptions {
  reducedMotion?: boolean;
  paused?: boolean;
  start?: string;
  onComplete?: () => void;
}

export interface RollSwapOptions {
  reducedMotion?: boolean;
  altLabel?: string;
}

export interface RollSwapHandle extends TextFxHandle {
  triggerSwap: () => void;
  refreshWidth: () => void;
}

export interface SquiggleOptions {
  reducedMotion?: boolean;
  paused?: boolean;
  delay?: number;
  start?: string;
  onComplete?: () => void;
}

export interface InitTextMotionOptions {
  device: DeviceInfo;
  skipRoot?: HTMLElement | null;
}

function isReduced(flag?: boolean): boolean {
  return (
    Boolean(flag) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function hasPlayed(el: HTMLElement): boolean {
  return playedElements.has(el) || el.dataset.fxPlayed === 'true';
}

function markPlayed(el: HTMLElement): void {
  playedElements.add(el);
  el.dataset.fxPlayed = 'true';
}

function isAboveViewport(el: Element): boolean {
  const rect = el.getBoundingClientRect();
  return rect.bottom <= 0;
}

function isInTriggerZone(el: Element, ratio = TRIGGER_VIEWPORT_RATIO): boolean {
  const rect = el.getBoundingClientRect();
  return rect.top <= window.innerHeight * ratio && rect.bottom > 0;
}

export function maskRise(
  el: HTMLElement,
  options: MaskRiseOptions = {},
): TextFxHandle {
  const originalHtml = el.innerHTML;
  const reduced = isReduced(options.reducedMotion);

  if (reduced || hasPlayed(el) || (!options.paused && isAboveViewport(el))) {
    markPlayed(el);
    options.onComplete?.();
    return {
      play: () => options.onComplete?.(),
      snapToFinal: () => undefined,
      destroy: () => undefined,
    };
  }

  let split: SplitText | null = SplitText.create(el, {
    type: 'words',
    mask: 'words',
    wordsClass: 'tm-word',
    aria: 'auto',
  });
  let trigger: ScrollTrigger | null = null;
  let played = false;
  let completed = false;
  let destroyed = false;

  split.masks.forEach((mask) => {
    mask.classList.add('tm-mask');
  });

  const words = split.words as HTMLElement[];
  if (words.length === 0) {
    split.revert();
    split = null;
    markPlayed(el);
    options.onComplete?.();
    return {
      play: () => undefined,
      snapToFinal: () => undefined,
      destroy: () => undefined,
    };
  }

  const wordStagger = scaleDuration(MASK_RISE.wordStagger);
  const italicDelay = scaleDuration(MASK_RISE.italicDelay);
  const duration = scaleDuration(MASK_RISE.duration);
  const startYPercent = scaleDistance(MASK_RISE.startYPercent);
  const startRotation = scaleDistance(MASK_RISE.startRotation);

  const starts: number[] = [];
  if (options.italicLast) {
    const regularIdxs: number[] = [];
    const italicIdxs: number[] = [];

    words.forEach((word, i) => {
      const inEm = Boolean(word.closest('em'));
      const prevInEm = i > 0 && Boolean(words[i - 1]?.closest('em'));
      const purePunct = /^[.,;:!?]+$/.test((word.textContent ?? '').trim());
      if (inEm || (purePunct && prevInEm)) {
        italicIdxs.push(i);
      } else {
        regularIdxs.push(i);
      }
    });

    let lastRegularStart = -wordStagger;
    regularIdxs.forEach((idx, order) => {
      const t = order * wordStagger;
      starts[idx] = t;
      lastRegularStart = t;
    });

    italicIdxs.forEach((idx, order) => {
      starts[idx] =
        order === 0
          ? Math.max(0, lastRegularStart) + italicDelay
          : (starts[italicIdxs[order - 1] ?? idx] ?? 0) + wordStagger;
    });
  } else {
    let cursor = 0;
    words.forEach((word, i) => {
      if (i === 0) {
        starts[i] = 0;
        return;
      }
      const prev = words[i - 1];
      const inEm = Boolean(word.closest('em'));
      const prevInEm = Boolean(prev?.closest('em'));
      const purePunct = /^[.,;:!?]+$/.test((word.textContent ?? '').trim());

      if (prevInEm && purePunct) {
        starts[i] = cursor;
        return;
      }
      if (inEm && !prevInEm) {
        cursor += italicDelay;
      } else {
        cursor += wordStagger;
      }
      starts[i] = cursor;
    });
  }

  gsap.set(words, {
    yPercent: startYPercent,
    rotation: startRotation,
    transformOrigin: '0% 100%',
    willChange: 'transform',
  });

  const finishCleanly = (): void => {
    if (destroyed || completed) return;
    completed = true;
    markPlayed(el);
    split?.masks.forEach((mask) => {
      mask.classList.add('is-open');
      if (mask instanceof HTMLElement) {
        mask.style.overflow = 'visible';
      }
    });
    gsap.set(words, { clearProps: 'transform,willChange' });
    split?.revert();
    split = null;
    el.removeAttribute('aria-label');
    options.onComplete?.();
  };

  const tl = gsap.timeline({
    paused: true,
    onComplete: finishCleanly,
  });

  words.forEach((word, i) => {
    tl.to(
      word,
      {
        yPercent: 0,
        rotation: 0,
        duration,
        ease: MASK_RISE.ease,
      },
      starts[i] ?? i * wordStagger,
    );
  });

  const snapToFinal = (): void => {
    if (destroyed || completed) return;
    played = true;
    trigger?.kill();
    trigger = null;
    tl.kill();
    finishCleanly();
  };

  const play = (): void => {
    if (destroyed || played || completed) return;
    if (!options.paused && isAboveViewport(el)) {
      snapToFinal();
      return;
    }
    played = true;
    tl.play();
  };

  if (!options.paused) {
    if (isAboveViewport(el)) {
      snapToFinal();
    } else if (isInTriggerZone(el, TRIGGER_VIEWPORT_RATIO)) {
      play();
    } else {
      trigger = ScrollTrigger.create({
        trigger: el,
        start: options.start ?? SCROLL_TRIGGER_START,
        once: true,
        onEnter: () => {
          if (isAboveViewport(el)) {
            snapToFinal();
          } else {
            play();
          }
        },
      });
    }
  }

  return {
    timeline: tl,
    play,
    snapToFinal,
    destroy: () => {
      destroyed = true;
      trigger?.kill();
      trigger = null;
      tl.kill();
      if (!completed && split) {
        split.revert();
        split = null;
      } else if (!completed) {
        el.innerHTML = originalHtml;
      }
      el.removeAttribute('aria-label');
    },
  };
}

export function scramble(
  el: HTMLElement,
  options: ScrambleOptions = {},
): TextFxHandle {
  const originalText = el.textContent ?? '';
  const reduced = isReduced(options.reducedMotion);

  if (
    reduced ||
    originalText.length === 0 ||
    hasPlayed(el) ||
    (!options.paused && isAboveViewport(el))
  ) {
    markPlayed(el);
    options.onComplete?.();
    return {
      play: () => options.onComplete?.(),
      snapToFinal: () => undefined,
      destroy: () => undefined,
    };
  }

  const chars = Array.from(originalText);
  const len = chars.length;

  const lockStartSec = scaleDuration(SCRAMBLE.lockStart);
  const maxLockWindow = scaleDuration(SCRAMBLE.maxLockWindow);
  const rawAppearStep = scaleDuration(SCRAMBLE.appearStep);
  const rawLockStep = scaleDuration(SCRAMBLE.lockStep);
  const maxTotal = scaleDuration(SCRAMBLE.totalDuration);
  const swapInterval = Math.max(0.016, scaleDuration(SCRAMBLE.swapInterval));
  const stepCount = Math.max(1, len - 1);

  const lockStepSec = Math.min(rawLockStep, maxLockWindow / stepCount);
  const appearStepSec = Math.min(rawAppearStep, (maxTotal * 0.38) / stepCount);
  const totalDurationSec = Math.min(
    maxTotal,
    lockStartSec + stepCount * lockStepSec + 0.02,
  );

  let trigger: ScrollTrigger | null = null;
  let played = false;
  let completed = false;
  let destroyed = false;
  let lastSwapBucket = -1;

  el.setAttribute('aria-label', originalText);
  const charSpans: Array<HTMLSpanElement | null> = [];
  const randomGlyphs: string[] = [];

  el.textContent = '';
  const frag = document.createDocumentFragment();
  chars.forEach((ch, idx) => {
    if (ch === ' ') {
      const spaceSpan = document.createElement('span');
      spaceSpan.setAttribute('aria-hidden', 'true');
      spaceSpan.textContent = ' ';
      frag.append(spaceSpan);
      charSpans.push(null);
      randomGlyphs.push(' ');
      return;
    }

    const span = document.createElement('span');
    span.className = 'tm-scram-char';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = ch;
    span.style.opacity = '0';
    frag.append(span);
    charSpans.push(span);
    randomGlyphs.push(
      SCRAMBLE.glyphSet[idx % SCRAMBLE.glyphSet.length] ??
        SCRAMBLE.glyphSet[0] ??
        '0',
    );
  });
  el.append(frag);

  const proxy = { t: 0 };

  const renderAt = (elapsedSec: number): void => {
    const swapBucket = Math.floor(elapsedSec / swapInterval);
    const shouldReshuffle = swapBucket !== lastSwapBucket;
    if (shouldReshuffle) {
      lastSwapBucket = swapBucket;
    }

    for (let i = 0; i < len; i += 1) {
      const span = charSpans[i];
      if (!span) continue;

      const appearAt = i * appearStepSec;
      const lockAt = lockStartSec + i * lockStepSec;

      if (elapsedSec < appearAt) {
        if (span.style.opacity !== '0') span.style.opacity = '0';
      } else if (elapsedSec < lockAt) {
        if (shouldReshuffle) {
          const randChar =
            SCRAMBLE.glyphSet[
              Math.floor(Math.random() * SCRAMBLE.glyphSet.length)
            ] ?? '0';
          randomGlyphs[i] = randChar;
        }
        const glyph = randomGlyphs[i] ?? '0';
        if (span.textContent !== glyph) span.textContent = glyph;
        const unlockedOp = String(SCRAMBLE.unlockedOpacity);
        if (span.style.opacity !== unlockedOp) span.style.opacity = unlockedOp;
      } else {
        const real = chars[i] ?? '';
        if (span.textContent !== real) span.textContent = real;
        if (span.style.opacity !== '1') span.style.opacity = '1';
      }
    }
  };

  const finishCleanly = (): void => {
    if (destroyed || completed) return;
    completed = true;
    markPlayed(el);
    el.textContent = originalText;
    el.removeAttribute('aria-label');
    options.onComplete?.();
  };

  const tl = gsap.timeline({
    paused: true,
    onComplete: finishCleanly,
  });

  tl.to(proxy, {
    t: totalDurationSec,
    duration: totalDurationSec,
    ease: 'none',
    onUpdate: () => {
      if (!destroyed) renderAt(proxy.t);
    },
  });

  const snapToFinal = (): void => {
    if (destroyed || completed) return;
    played = true;
    trigger?.kill();
    trigger = null;
    tl.kill();
    finishCleanly();
  };

  const play = (): void => {
    if (destroyed || played || completed) return;
    if (!options.paused && isAboveViewport(el)) {
      snapToFinal();
      return;
    }
    played = true;
    tl.play();
  };

  if (!options.paused) {
    if (isAboveViewport(el)) {
      snapToFinal();
    } else if (isInTriggerZone(el, TRIGGER_VIEWPORT_RATIO)) {
      play();
    } else {
      trigger = ScrollTrigger.create({
        trigger: el,
        start: options.start ?? SCROLL_TRIGGER_START,
        once: true,
        onEnter: () => {
          if (isAboveViewport(el)) {
            snapToFinal();
          } else {
            play();
          }
        },
      });
    }
  }

  return {
    timeline: tl,
    play,
    snapToFinal,
    destroy: () => {
      destroyed = true;
      trigger?.kill();
      trigger = null;
      tl.kill();
      el.textContent = originalText;
      el.removeAttribute('aria-label');
    },
  };
}

export function scrollReveal(
  el: HTMLElement,
  options: ScrollRevealOptions = {},
): TextFxHandle {
  const originalText = el.textContent ?? '';
  const reduced = isReduced(options.reducedMotion);

  if (
    reduced ||
    !originalText.trim() ||
    hasPlayed(el) ||
    (!options.paused && isAboveViewport(el))
  ) {
    markPlayed(el);
    options.onComplete?.();
    return {
      play: () => options.onComplete?.(),
      snapToFinal: () => undefined,
      destroy: () => undefined,
    };
  }

  let split: SplitText | null = SplitText.create(el, {
    type: 'words',
    wordsClass: 'tm-reveal-word',
    aria: 'auto',
  });
  let trigger: ScrollTrigger | null = null;
  let played = false;
  let completed = false;
  let destroyed = false;

  const words = split.words as HTMLElement[];
  if (words.length === 0) {
    split.revert();
    split = null;
    markPlayed(el);
    options.onComplete?.();
    return {
      play: () => undefined,
      snapToFinal: () => undefined,
      destroy: () => undefined,
    };
  }

  gsap.set(words, {
    opacity: WORD_REVEAL.wordOpacityStart,
    willChange: 'opacity',
  });

  const finishCleanly = (): void => {
    if (destroyed || completed) return;
    completed = true;
    markPlayed(el);
    gsap.set(words, { clearProps: 'opacity,willChange' });
    split?.revert();
    split = null;
    el.removeAttribute('aria-label');
    options.onComplete?.();
  };

  const tl = gsap.timeline({
    paused: true,
    onComplete: finishCleanly,
  });

  tl.to(words, {
    opacity: 1,
    duration: scaleDuration(WORD_REVEAL.wordDuration),
    stagger: scaleDuration(WORD_REVEAL.wordStagger),
    ease: WORD_REVEAL.ease,
  });

  const snapToFinal = (): void => {
    if (destroyed || completed) return;
    played = true;
    trigger?.kill();
    trigger = null;
    tl.kill();
    finishCleanly();
  };

  const play = (): void => {
    if (destroyed || played || completed) return;
    if (!options.paused && isAboveViewport(el)) {
      snapToFinal();
      return;
    }
    played = true;
    tl.play();
  };

  if (!options.paused) {
    if (isAboveViewport(el)) {
      snapToFinal();
    } else if (isInTriggerZone(el, TRIGGER_VIEWPORT_RATIO)) {
      play();
    } else {
      trigger = ScrollTrigger.create({
        trigger: el,
        start: options.start ?? SCROLL_TRIGGER_START,
        once: true,
        onEnter: () => {
          if (isAboveViewport(el)) {
            snapToFinal();
          } else {
            play();
          }
        },
      });
    }
  }

  return {
    timeline: tl,
    play,
    snapToFinal,
    destroy: () => {
      destroyed = true;
      trigger?.kill();
      trigger = null;
      tl.kill();
      if (!completed && split) {
        split.revert();
        split = null;
      } else if (!completed) {
        el.textContent = originalText;
      }
      el.removeAttribute('aria-label');
    },
  };
}

export function typewriter(
  el: HTMLElement,
  options: TypewriterOptions = {},
): TextFxHandle {
  const originalText = el.textContent ?? '';
  const reduced = isReduced(options.reducedMotion);

  if (
    reduced ||
    originalText.length === 0 ||
    hasPlayed(el) ||
    (!options.paused && isAboveViewport(el))
  ) {
    markPlayed(el);
    options.onComplete?.();
    return {
      play: () => options.onComplete?.(),
      snapToFinal: () => undefined,
      destroy: () => undefined,
    };
  }

  let observer: IntersectionObserver | null = null;
  let tl: gsap.core.Timeline | null = null;
  let caret: HTMLSpanElement | null = null;
  let played = false;
  let completed = false;
  let destroyed = false;

  el.setAttribute('aria-label', originalText);
  el.classList.add('tm-type-host');
  el.textContent = '';

  const charSpans: HTMLSpanElement[] = [];
  const charMeta: string[] = [];

  const tokens = originalText.split(/(\s+)/);
  const frag = document.createDocumentFragment();
  for (const token of tokens) {
    if (!token) continue;
    if (/^\s+$/.test(token)) {
      const sp = document.createElement('span');
      sp.setAttribute('aria-hidden', 'true');
      sp.textContent = token;
      frag.append(sp);
      continue;
    }

    const wordWrap = document.createElement('span');
    wordWrap.className = 'tm-type-word';
    wordWrap.setAttribute('aria-hidden', 'true');

    for (const ch of Array.from(token)) {
      const charEl = document.createElement('span');
      charEl.className = 'tm-type-char';
      charEl.textContent = ch;
      wordWrap.append(charEl);
      charSpans.push(charEl);
      charMeta.push(ch);
    }

    frag.append(wordWrap);
  }
  el.append(frag);

  caret = document.createElement('span');
  caret.className = 'tm-type-caret';
  caret.setAttribute('aria-hidden', 'true');
  el.append(caret);

  gsap.set(charSpans, {
    opacity: 0,
    y: scaleDistance(TYPEWRITER.charStartY),
    willChange: 'transform,opacity',
  });
  gsap.set(caret, { opacity: 0 });

  const placeCaret = (charEl: HTMLSpanElement | undefined): void => {
    if (!caret || !charEl || destroyed) return;
    const x = charEl.offsetLeft + charEl.offsetWidth + 1;
    const y = charEl.offsetTop;
    caret.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const finishCleanly = (): void => {
    if (destroyed || completed) return;
    completed = true;
    markPlayed(el);
    caret?.remove();
    caret = null;
    el.classList.remove('tm-type-host');
    el.textContent = originalText;
    el.removeAttribute('aria-label');
    options.onComplete?.();
  };

  tl = gsap.timeline({
    paused: true,
    onComplete: finishCleanly,
  });

  if (charSpans[0]) {
    tl.call(() => {
      if (!caret || !charSpans[0]) return;
      caret.style.transform = `translate3d(${charSpans[0].offsetLeft}px, ${charSpans[0].offsetTop}px, 0)`;
      caret.style.opacity = '1';
    });
  }

  const charInterval = scaleDuration(TYPEWRITER.charInterval);
  const punctPause = scaleDuration(TYPEWRITER.punctuationPause);
  const charDropDuration = scaleDuration(TYPEWRITER.charDropDuration);
  const blinkStep = TYPEWRITER.caretBlinkInterval;
  const blinkDur = scaleDuration(TYPEWRITER.caretPostDuration);

  let timeCursor = 0;
  charSpans.forEach((span, idx) => {
    tl?.to(
      span,
      {
        opacity: 1,
        y: 0,
        duration: charDropDuration,
        ease: 'power2.out',
        onStart: () => placeCaret(span),
      },
      timeCursor,
    );
    const ch = charMeta[idx] ?? '';
    timeCursor += charInterval;
    if (ch === '.' || ch === ',') {
      timeCursor += punctPause;
    }
  });

  const blinkStart = timeCursor + charDropDuration;
  const blinkCount = Math.floor(blinkDur / blinkStep);
  for (let b = 0; b < blinkCount; b += 1) {
    const visible = b % 2 === 1;
    tl.set(caret, { opacity: visible ? 1 : 0 }, blinkStart + b * blinkStep);
  }
  tl.to(
    caret,
    {
      opacity: 0,
      duration: scaleDuration(TYPEWRITER.caretFadeDuration),
      ease: 'power2.out',
    },
    blinkStart + blinkDur,
  );

  const snapToFinal = (): void => {
    if (destroyed || completed) return;
    played = true;
    observer?.disconnect();
    observer = null;
    tl?.kill();
    finishCleanly();
  };

  const play = (): void => {
    if (destroyed || played || completed) return;
    if (!options.paused && isAboveViewport(el)) {
      snapToFinal();
      return;
    }
    played = true;
    observer?.disconnect();
    observer = null;
    tl?.play();
  };

  if (!options.paused) {
    if (isAboveViewport(el)) {
      snapToFinal();
    } else {
      const observeTarget =
        options.container ??
        el.closest<HTMLElement>('.demo-frame') ??
        el.parentElement ??
        el;
      const rawThreshold = options.threshold ?? 0.6;
      const targetHeight = observeTarget.getBoundingClientRect().height;
      const safeThreshold =
        targetHeight > window.innerHeight * 0.85
          ? Math.min(rawThreshold, 0.35)
          : rawThreshold;

      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (isAboveViewport(el)) {
              snapToFinal();
            } else if (entry && entry.intersectionRatio >= safeThreshold) {
              play();
            }
          },
          { threshold: [safeThreshold] },
        );
        observer.observe(observeTarget);
      } else {
        play();
      }
    }
  }

  return {
    timeline: tl,
    play,
    snapToFinal,
    destroy: () => {
      destroyed = true;
      observer?.disconnect();
      observer = null;
      tl?.kill();
      tl = null;
      caret?.remove();
      caret = null;
      el.classList.remove('tm-type-host');
      el.textContent = originalText;
      el.removeAttribute('aria-label');
    },
  };
}

export function odometer(
  el: HTMLElement,
  options: OdometerOptions = {},
): TextFxHandle {
  const originalText = el.textContent ?? '';
  const match = originalText.match(/^(\d+)([\s\S]*)$/);
  const reduced = isReduced(options.reducedMotion);

  if (
    reduced ||
    !match ||
    hasPlayed(el) ||
    (!options.paused && isAboveViewport(el))
  ) {
    markPlayed(el);
    options.onComplete?.();
    return {
      play: () => options.onComplete?.(),
      snapToFinal: () => undefined,
      destroy: () => undefined,
    };
  }

  const numStr = match[1] ?? '';
  const suffix = match[2] ?? '';
  const digits = Array.from(numStr);

  let trigger: ScrollTrigger | null = null;
  let played = false;
  let completed = false;
  let destroyed = false;

  const prevHeight = el.style.height;
  const lockedHeight = el.getBoundingClientRect().height;
  if (lockedHeight > 0) {
    el.style.height = `${lockedHeight}px`;
  }

  el.setAttribute('aria-label', originalText);
  el.textContent = '';

  const odoWrap = document.createElement('span');
  odoWrap.className = 'tm-odo';
  odoWrap.setAttribute('aria-hidden', 'true');

  const reels: Array<{ reel: HTMLSpanElement; count: number; idx: number }> =
    [];

  digits.forEach((dStr, idx) => {
    const targetDigit = Number(dStr);
    const isRightmost = idx === digits.length - 1;
    const strip: number[] = [];

    if (isRightmost) {
      for (let n = 0; n <= 9; n += 1) strip.push(n);
      for (let n = 0; n <= targetDigit; n += 1) strip.push(n);
    } else {
      for (let n = 0; n <= targetDigit; n += 1) strip.push(n);
    }

    const col = document.createElement('span');
    col.className = 'tm-odo-col';

    const reel = document.createElement('span');
    reel.className = 'tm-odo-reel';

    for (const val of strip) {
      const cell = document.createElement('span');
      cell.className = 'tm-odo-digit';
      cell.textContent = String(val);
      reel.append(cell);
    }

    col.append(reel);
    odoWrap.append(col);
    reels.push({ reel, count: strip.length, idx });
  });

  el.append(odoWrap);
  if (suffix) {
    const suffixSpan = document.createElement('span');
    suffixSpan.setAttribute('aria-hidden', 'true');
    suffixSpan.textContent = suffix;
    el.append(suffixSpan);
  }

  const finishCleanly = (): void => {
    if (destroyed || completed) return;
    completed = true;
    markPlayed(el);
    el.style.height = prevHeight;
    el.textContent = originalText;
    el.removeAttribute('aria-label');
    options.onComplete?.();
  };

  const tl = gsap.timeline({
    paused: true,
    onComplete: finishCleanly,
  });

  const odoDuration = scaleDuration(ODOMETER.duration);
  const digitDelay = scaleDuration(ODOMETER.digitDelay);

  reels.forEach(({ reel, count, idx }) => {
    if (count <= 1) return;
    const finalYPercent = -((count - 1) / count) * 100;
    tl.fromTo(
      reel,
      { yPercent: 0 },
      {
        yPercent: finalYPercent,
        duration: odoDuration,
        ease: ODOMETER.ease,
      },
      idx * digitDelay,
    );
  });

  const snapToFinal = (): void => {
    if (destroyed || completed) return;
    played = true;
    trigger?.kill();
    trigger = null;
    tl.kill();
    finishCleanly();
  };

  const play = (): void => {
    if (destroyed || played || completed) return;
    if (!options.paused && isAboveViewport(el)) {
      snapToFinal();
      return;
    }
    played = true;
    tl.play();
  };

  if (!options.paused) {
    if (isAboveViewport(el)) {
      snapToFinal();
    } else if (isInTriggerZone(el, TRIGGER_VIEWPORT_RATIO)) {
      play();
    } else {
      trigger = ScrollTrigger.create({
        trigger: el,
        start: options.start ?? SCROLL_TRIGGER_START,
        once: true,
        onEnter: () => {
          if (isAboveViewport(el)) {
            snapToFinal();
          } else {
            play();
          }
        },
      });
    }
  }

  return {
    timeline: tl,
    play,
    snapToFinal,
    destroy: () => {
      destroyed = true;
      trigger?.kill();
      trigger = null;
      tl.kill();
      el.style.height = prevHeight;
      el.textContent = originalText;
      el.removeAttribute('aria-label');
    },
  };
}

export interface SquiggleHandle extends TextFxHandle {
  refreshGeometry: () => void;
}

export function squiggle(
  el: HTMLElement,
  options: SquiggleOptions = {},
): SquiggleHandle {
  const reduced = isReduced(options.reducedMotion);

  let svg: SVGSVGElement | null = null;
  let path: SVGPathElement | null = null;
  let trigger: ScrollTrigger | null = null;
  let tl: gsap.core.Timeline | null = null;
  let played = false;
  let completed = false;
  let destroyed = false;

  const buildSvg = (initialVisible: boolean): void => {
    if (destroyed) return;
    svg?.remove();

    const cs = getComputedStyle(el);
    const fontSize = parseFloat(cs.fontSize) || 48;
    const width = Math.max(24, Math.ceil(el.getBoundingClientRect().width));

    const strokeW = Math.max(1.5, fontSize * 0.045);
    const amp = fontSize * 0.06;
    const targetHalfWave = Math.max(10, fontSize * 0.45);
    const halfWaves = Math.max(2, Math.round(width / targetHalfWave));
    const step = width / halfWaves;
    const svgHeight = amp * 2 + strokeW * 2;
    const cy = svgHeight / 2;

    let d = `M 0 ${cy.toFixed(2)}`;
    for (let i = 0; i < halfWaves; i += 1) {
      const xStart = i * step;
      const xEnd = (i + 1) * step;
      const xMid = (xStart + xEnd) / 2;
      const ctrlY = i % 2 === 0 ? cy - amp : cy + amp;
      d += ` Q ${xMid.toFixed(2)} ${ctrlY.toFixed(2)} ${xEnd.toFixed(2)} ${cy.toFixed(2)}`;
    }

    svg = document.createElementNS(SVG_NS, 'svg');
    svg.classList.add('tm-squiggle');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', `0 0 ${width} ${svgHeight.toFixed(2)}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.height = `${svgHeight.toFixed(2)}px`;

    path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('stroke-width', strokeW.toFixed(2));
    svg.append(path);

    el.classList.add('tm-squiggle-host');
    el.append(svg);

    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = initialVisible ? '0' : `${len}`;
  };

  if (reduced || hasPlayed(el) || (!options.paused && isAboveViewport(el))) {
    completed = true;
    markPlayed(el);
    buildSvg(true);
    options.onComplete?.();
    return {
      play: () => undefined,
      snapToFinal: () => undefined,
      refreshGeometry: () => buildSvg(true),
      destroy: () => {
        destroyed = true;
        svg?.remove();
        svg = null;
        el.classList.remove('tm-squiggle-host');
      },
    };
  }

  const snapToFinal = (): void => {
    if (destroyed || completed) return;
    played = true;
    completed = true;
    markPlayed(el);
    trigger?.kill();
    trigger = null;
    tl?.kill();
    tl = null;
    buildSvg(true);
    options.onComplete?.();
  };

  const play = (): void => {
    if (destroyed || played || completed) return;
    if (!options.paused && isAboveViewport(el)) {
      snapToFinal();
      return;
    }
    played = true;

    buildSvg(false);
    if (!path) {
      snapToFinal();
      return;
    }
    path.style.willChange = 'stroke-dashoffset';

    tl = gsap.timeline({
      onComplete: () => {
        completed = true;
        markPlayed(el);
        options.onComplete?.();
      },
    });
    tl.to(
      path,
      {
        strokeDashoffset: 0,
        duration: scaleDuration(SQUIGGLE.duration),
        ease: SQUIGGLE.ease,
        clearProps: 'willChange',
      },
      scaleDuration(options.delay ?? 0),
    );
  };

  if (!options.paused) {
    if (isAboveViewport(el)) {
      snapToFinal();
    } else if (isInTriggerZone(el, TRIGGER_VIEWPORT_RATIO)) {
      play();
    } else {
      trigger = ScrollTrigger.create({
        trigger: el,
        start: options.start ?? SCROLL_TRIGGER_START,
        once: true,
        onEnter: () => {
          if (isAboveViewport(el)) {
            snapToFinal();
          } else {
            play();
          }
        },
      });
    }
  }

  return {
    play,
    snapToFinal,
    refreshGeometry: () => {
      if (destroyed) return;
      if (played || completed) {
        buildSvg(true);
      }
    },
    destroy: () => {
      destroyed = true;
      trigger?.kill();
      trigger = null;
      tl?.kill();
      tl = null;
      svg?.remove();
      svg = null;
      path = null;
      el.classList.remove('tm-squiggle-host');
    },
  };
}

export function rollSwap(
  el: HTMLElement,
  options: RollSwapOptions = {},
): RollSwapHandle {
  const primaryLabel = el.textContent?.trim() || 'Copy email';
  const altLabel = options.altLabel ?? 'Copied';
  const reduced = isReduced(options.reducedMotion);

  let revertDelay: gsap.core.Tween | null = null;
  let activeTl: gsap.core.Timeline | null = null;
  let destroyed = false;

  const prevMinWidth = el.style.minWidth;

  el.setAttribute('aria-label', primaryLabel);
  el.textContent = '';

  const rollWrap = document.createElement('span');
  rollWrap.className = 'tm-roll';
  rollWrap.setAttribute('aria-hidden', 'true');

  const currentSpan = document.createElement('span');
  currentSpan.className = 'tm-roll__item';
  currentSpan.textContent = primaryLabel;

  const nextSpan = document.createElement('span');
  nextSpan.className = 'tm-roll__item';
  nextSpan.textContent = altLabel;

  rollWrap.append(currentSpan, nextSpan);
  el.append(rollWrap);

  gsap.set(currentSpan, { yPercent: 0, opacity: 1 });
  gsap.set(nextSpan, {
    yPercent: scaleDistance(ROLL_SWAP.travelPercent),
    opacity: 0,
  });

  const reserveWidth = (): void => {
    if (destroyed) return;
    el.style.minWidth = '';
    const rect = el.getBoundingClientRect();
    if (rect.width > 0) {
      el.style.minWidth = `${Math.ceil(rect.width)}px`;
    }
  };
  reserveWidth();

  const rollDuration = scaleDuration(ROLL_SWAP.duration);
  const travel = scaleDistance(ROLL_SWAP.travelPercent);

  const triggerSwap = (): void => {
    if (destroyed) return;
    activeTl?.kill();
    revertDelay?.kill();

    if (reduced) {
      gsap.set(currentSpan, { yPercent: -travel, opacity: 0 });
      gsap.set(nextSpan, { yPercent: 0, opacity: 1 });
      revertDelay = gsap.delayedCall(ROLL_SWAP.holdDuration, () => {
        if (destroyed) return;
        gsap.set(nextSpan, { yPercent: travel, opacity: 0 });
        gsap.set(currentSpan, { yPercent: 0, opacity: 1 });
      });
      return;
    }

    activeTl = gsap.timeline();
    activeTl
      .to(
        currentSpan,
        {
          yPercent: -travel,
          opacity: 0,
          duration: rollDuration,
          ease: ROLL_SWAP.ease,
        },
        0,
      )
      .fromTo(
        nextSpan,
        { yPercent: travel, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: rollDuration,
          ease: ROLL_SWAP.ease,
        },
        0,
      );

    revertDelay = gsap.delayedCall(ROLL_SWAP.holdDuration, () => {
      if (destroyed) return;
      activeTl?.kill();
      activeTl = gsap.timeline({
        onComplete: () => {
          gsap.set([currentSpan, nextSpan], { clearProps: 'willChange' });
        },
      });
      activeTl
        .to(
          nextSpan,
          {
            yPercent: -travel,
            opacity: 0,
            duration: rollDuration,
            ease: ROLL_SWAP.ease,
          },
          0,
        )
        .fromTo(
          currentSpan,
          { yPercent: travel, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: rollDuration,
            ease: ROLL_SWAP.ease,
          },
          0,
        );
    });
  };

  const onCopied = (): void => triggerSwap();
  el.addEventListener('saras:copied', onCopied);

  return {
    play: triggerSwap,
    triggerSwap,
    refreshWidth: reserveWidth,
    destroy: () => {
      destroyed = true;
      el.removeEventListener('saras:copied', onCopied);
      revertDelay?.kill();
      revertDelay = null;
      activeTl?.kill();
      activeTl = null;
      el.style.minWidth = prevMinWidth;
      el.textContent = primaryLabel;
      el.removeAttribute('aria-label');
    },
  };
}

export function initTextMotion(
  root: ParentNode = document,
  options: InitTextMotionOptions,
): TextFxHandle {
  const handles: TextFxHandle[] = [];
  const squiggleHandles: SquiggleHandle[] = [];
  const rollHandles: RollSwapHandle[] = [];
  const settleRegistrations: Array<{ el: HTMLElement; snap: () => void }> = [];
  const activeEntries = new Set<{ kind: TextFxKind; el: HTMLElement }>();
  const queuedPlays: Array<{
    kind: TextFxKind;
    el: HTMLElement;
    entry: { kind: TextFxKind; el: HTMLElement };
    run: () => void;
    snap: () => void;
    started: boolean;
    fallbackTimer: number | null;
  }> = [];
  let destroyed = false;
  let lastWidth = window.innerWidth;
  let resizeTimer: number | null = null;
  let settleRaf = 0;

  const isInsideSkipRoot = (el: Element): boolean => {
    if (!options.skipRoot) return false;
    return options.skipRoot === el || options.skipRoot.contains(el);
  };

  const isInViewport = (el: HTMLElement): boolean => {
    const rect = el.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  };

  const visibleActiveKinds = (): Set<TextFxKind> => {
    const kinds = new Set<TextFxKind>();
    for (const item of activeEntries) {
      if (isInViewport(item.el)) {
        kinds.add(item.kind);
      }
    }
    return kinds;
  };

  const flushQueue = (): void => {
    if (destroyed) return;
    for (let i = 0; i < queuedPlays.length; i += 1) {
      const item = queuedPlays[i];
      if (!item || item.started) continue;
      if (isAboveViewport(item.el)) {
        item.started = true;
        if (item.fallbackTimer !== null) {
          window.clearTimeout(item.fallbackTimer);
          item.fallbackTimer = null;
        }
        queuedPlays.splice(i, 1);
        i -= 1;
        item.snap();
        continue;
      }
      const kinds = visibleActiveKinds();
      if (kinds.size < MAX_CONCURRENT_EFFECT_TYPES || kinds.has(item.kind)) {
        item.started = true;
        if (item.fallbackTimer !== null) {
          window.clearTimeout(item.fallbackTimer);
          item.fallbackTimer = null;
        }
        queuedPlays.splice(i, 1);
        i -= 1;
        activeEntries.add(item.entry);
        item.run();
      }
    }
  };

  const runWithSlot = (
    kind: TextFxKind,
    el: HTMLElement,
    startFn: () => void,
    snapFn: () => void,
  ): { kind: TextFxKind; el: HTMLElement } => {
    const entry = { kind, el };
    if (destroyed) return entry;
    if (isAboveViewport(el)) {
      snapFn();
      return entry;
    }
    const kinds = visibleActiveKinds();
    if (kinds.size < MAX_CONCURRENT_EFFECT_TYPES || kinds.has(kind)) {
      activeEntries.add(entry);
      startFn();
    } else {
      const item = {
        kind,
        el,
        entry,
        run: startFn,
        snap: snapFn,
        started: false,
        fallbackTimer: null as number | null,
      };
      item.fallbackTimer = window.setTimeout(() => {
        if (destroyed || item.started) return;
        item.started = true;
        item.fallbackTimer = null;
        const idx = queuedPlays.indexOf(item);
        if (idx !== -1) queuedPlays.splice(idx, 1);
        if (isAboveViewport(el)) {
          snapFn();
        } else {
          activeEntries.add(entry);
          startFn();
        }
      }, 950);
      queuedPlays.push(item);
    }
    return entry;
  };

  const releaseSlot = (
    entry: { kind: TextFxKind; el: HTMLElement } | null,
  ): void => {
    if (entry) activeEntries.delete(entry);
    flushQueue();
  };

  const settleAboveViewport = (): void => {
    if (destroyed) return;
    for (const reg of settleRegistrations) {
      if (!hasPlayed(reg.el) && isAboveViewport(reg.el)) {
        reg.snap();
      }
    }
    flushQueue();
  };

  const scheduleSettleAbove = (): void => {
    if (destroyed || settleRaf) return;
    settleRaf = window.requestAnimationFrame(() => {
      settleRaf = 0;
      settleAboveViewport();
    });
  };

  const registerTrigger = (
    kind: TextFxKind,
    el: HTMLElement,
    handle: TextFxHandle,
    setSlot: (entry: { kind: TextFxKind; el: HTMLElement }) => void,
  ): void => {
    const snapFn = (): void => {
      handle.snapToFinal?.();
    };
    settleRegistrations.push({ el, snap: snapFn });

    const triggerPlay = (): void => {
      if (isAboveViewport(el)) {
        snapFn();
      } else {
        setSlot(runWithSlot(kind, el, () => handle.play(), snapFn));
      }
    };

    if (isAboveViewport(el)) {
      snapFn();
    } else if (isInTriggerZone(el, TRIGGER_VIEWPORT_RATIO)) {
      triggerPlay();
    } else {
      const st = ScrollTrigger.create({
        trigger: el,
        start: SCROLL_TRIGGER_START,
        once: true,
        onEnter: triggerPlay,
      });
      handles.push({ play: () => undefined, destroy: () => st.kill() });
    }
  };

  const mountEffects = async (): Promise<void> => {
    await document.fonts.ready;
    if (destroyed) return;

    const reduced = options.device.reducedMotion;
    const squiggleMasks = new Set<HTMLElement>();

    // Track squiggles inside masked headlines so they mount on the live restored DOM after revert()
    for (const el of qsa<HTMLElement>('[data-fx="squiggle"]', root)) {
      if (isInsideSkipRoot(el)) continue;
      const parentMask = el.closest<HTMLElement>('[data-fx="mask"]');
      if (parentMask && !reduced && !hasPlayed(parentMask)) {
        squiggleMasks.add(parentMask);
        continue;
      }
      const sq = squiggle(el, {
        reducedMotion: reduced,
        paused: false,
      });
      handles.push(sq);
      squiggleHandles.push(sq);
    }

    for (const el of qsa<HTMLElement>('[data-fx="mask"]', root)) {
      if (isInsideSkipRoot(el)) continue;
      const hasChildSquiggle = squiggleMasks.has(el);
      let slotEntry: { kind: TextFxKind; el: HTMLElement } | null = null;
      const mountSquiggle = (): void => {
        if (!hasChildSquiggle || destroyed) return;
        const liveTarget = el.querySelector<HTMLElement>(
          '[data-fx="squiggle"]',
        );
        if (!liveTarget) return;
        const sq = squiggle(liveTarget, {
          reducedMotion: reduced,
          paused: isAboveViewport(el),
          delay: SQUIGGLE.postMaskDelay,
        });
        handles.push(sq);
        squiggleHandles.push(sq);
        if (!isAboveViewport(el)) {
          sq.play();
        }
      };

      const handle = maskRise(el, {
        reducedMotion: reduced,
        paused: !reduced && !hasPlayed(el),
        onComplete: () => {
          releaseSlot(slotEntry);
          mountSquiggle();
        },
      });
      handles.push(handle);
      if (!reduced && !hasPlayed(el)) {
        registerTrigger('mask', el, handle, (entry) => {
          slotEntry = entry;
        });
      }
    }

    for (const el of qsa<HTMLElement>('[data-fx="scramble"]', root)) {
      if (isInsideSkipRoot(el)) continue;
      let slotEntry: { kind: TextFxKind; el: HTMLElement } | null = null;
      const handle = scramble(el, {
        reducedMotion: reduced,
        paused: !reduced && !hasPlayed(el),
        onComplete: () => releaseSlot(slotEntry),
      });
      handles.push(handle);
      if (!reduced && !hasPlayed(el)) {
        registerTrigger('scramble', el, handle, (entry) => {
          slotEntry = entry;
        });
      }
    }

    for (const el of qsa<HTMLElement>('[data-fx="reveal"]', root)) {
      if (isInsideSkipRoot(el)) continue;
      let slotEntry: { kind: TextFxKind; el: HTMLElement } | null = null;
      const handle = scrollReveal(el, {
        reducedMotion: reduced,
        paused: !reduced && !hasPlayed(el),
        onComplete: () => releaseSlot(slotEntry),
      });
      handles.push(handle);
      if (!reduced && !hasPlayed(el)) {
        registerTrigger('reveal', el, handle, (entry) => {
          slotEntry = entry;
        });
      }
    }

    for (const el of qsa<HTMLElement>('[data-fx="type"]', root)) {
      if (isInsideSkipRoot(el)) continue;
      let slotEntry: { kind: TextFxKind; el: HTMLElement } | null = null;
      const handle = typewriter(el, {
        reducedMotion: reduced,
        paused: !reduced && !hasPlayed(el),
        onComplete: () => releaseSlot(slotEntry),
      });
      handles.push(handle);
      if (!reduced && !hasPlayed(el)) {
        const snapFn = (): void => {
          handle.snapToFinal?.();
        };
        settleRegistrations.push({ el, snap: snapFn });

        if (isAboveViewport(el)) {
          snapFn();
        } else {
          const triggerPlay = (): void => {
            if (isAboveViewport(el)) {
              snapFn();
            } else {
              slotEntry = runWithSlot('type', el, () => handle.play(), snapFn);
            }
          };
          const observeTarget =
            el.closest<HTMLElement>('.demo-frame') ?? el.parentElement ?? el;
          const safeThreshold =
            observeTarget.getBoundingClientRect().height >
            window.innerHeight * 0.85
              ? 0.35
              : 0.6;
          let obs: IntersectionObserver | null = null;
          if ('IntersectionObserver' in window) {
            obs = new IntersectionObserver(
              (entries) => {
                const entry = entries[0];
                if (isAboveViewport(el)) {
                  obs?.disconnect();
                  obs = null;
                  snapFn();
                } else if (entry && entry.intersectionRatio >= safeThreshold) {
                  obs?.disconnect();
                  obs = null;
                  triggerPlay();
                }
              },
              { threshold: [safeThreshold] },
            );
            obs.observe(observeTarget);
            handles.push({
              play: () => undefined,
              destroy: () => {
                obs?.disconnect();
                obs = null;
              },
            });
          } else {
            triggerPlay();
          }
        }
      }
    }

    for (const el of qsa<HTMLElement>('[data-fx="odo"]', root)) {
      if (isInsideSkipRoot(el)) continue;
      let slotEntry: { kind: TextFxKind; el: HTMLElement } | null = null;
      const handle = odometer(el, {
        reducedMotion: reduced,
        paused: !reduced && !hasPlayed(el),
        onComplete: () => releaseSlot(slotEntry),
      });
      handles.push(handle);
      if (!reduced && !hasPlayed(el)) {
        registerTrigger('odo', el, handle, (entry) => {
          slotEntry = entry;
        });
      }
    }

    for (const el of qsa<HTMLElement>('[data-fx="roll"]', root)) {
      if (isInsideSkipRoot(el)) continue;
      const rh = rollSwap(el, { reducedMotion: reduced });
      handles.push(rh);
      rollHandles.push(rh);
    }

    ScrollTrigger.refresh();
    settleAboveViewport();
  };

  const onResize = (): void => {
    if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resizeTimer = null;
      if (destroyed) return;
      if (Math.abs(window.innerWidth - lastWidth) >= 1) {
        lastWidth = window.innerWidth;
        squiggleHandles.forEach((sq) => sq.refreshGeometry());
        rollHandles.forEach((rh) => rh.refreshWidth());
        ScrollTrigger.refresh();
        settleAboveViewport();
      }
    }, RESIZE_DEBOUNCE_MS);
  };

  const onHashOrEnd = (): void => scheduleSettleAbove();

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('hashchange', onHashOrEnd);
  window.addEventListener('scroll', onHashOrEnd, { passive: true });
  ScrollTrigger.addEventListener('refresh', settleAboveViewport);
  ScrollTrigger.addEventListener('scrollEnd', settleAboveViewport);
  void mountEffects();

  return {
    play: () => undefined,
    destroy: () => {
      destroyed = true;
      if (settleRaf) {
        window.cancelAnimationFrame(settleRaf);
        settleRaf = 0;
      }
      queuedPlays.forEach((item) => {
        if (item.fallbackTimer !== null) {
          window.clearTimeout(item.fallbackTimer);
        }
      });
      queuedPlays.length = 0;
      activeEntries.clear();
      settleRegistrations.length = 0;
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
        resizeTimer = null;
      }
      window.removeEventListener('resize', onResize);
      window.removeEventListener('hashchange', onHashOrEnd);
      window.removeEventListener('scroll', onHashOrEnd);
      ScrollTrigger.removeEventListener('refresh', settleAboveViewport);
      ScrollTrigger.removeEventListener('scrollEnd', settleAboveViewport);
      handles.forEach((h) => h.destroy());
      handles.length = 0;
      squiggleHandles.length = 0;
      rollHandles.length = 0;
    },
  };
}
