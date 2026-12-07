import type { SiteContent } from '../content/site';
import { normalizeCopyText, qsa, qs } from '../utils/dom';

export interface CopyEmailContext {
  content: SiteContent;
}

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.append(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

let cleanupFn: (() => void) | null = null;

export function init(ctx: CopyEmailContext): void {
  destroy();

  const buttons = qsa<HTMLButtonElement>('[data-action="copy-email"]');
  const statusEl = qs<HTMLElement>('[data-mount="copy-status"]');
  const timers = new Map<HTMLButtonElement, number>();
  const defaults = new Map<HTMLButtonElement, string>();
  const copyLabels = new Set([
    normalizeCopyText(ctx.content.nav.copyEmail),
    normalizeCopyText(ctx.content.contact.copyEmailLabel),
  ]);

  buttons.forEach((btn) => {
    const labelText = normalizeCopyText(
      btn.textContent ?? ctx.content.nav.copyEmail,
    );
    defaults.set(btn, labelText);
    if (copyLabels.has(labelText)) {
      btn.dataset.fx = 'roll';
    }
  });

  const handleClick = async (event: Event): Promise<void> => {
    const button = event.currentTarget as HTMLButtonElement;
    const copied = await copyText(ctx.content.global.email);
    if (!copied) return;

    const existingTimer = timers.get(button);
    if (existingTimer) {
      window.clearTimeout(existingTimer);
    }

    if (statusEl) {
      statusEl.textContent = ctx.content.nav.copiedEmail;
    }

    const hasRollFx = Boolean(button.querySelector('.tm-roll'));
    if (hasRollFx) {
      button.dispatchEvent(new CustomEvent('saras:copied'));
    } else {
      button.textContent = ctx.content.nav.copiedEmail;
    }

    const timer = window.setTimeout(() => {
      if (!hasRollFx && !button.querySelector('.tm-roll')) {
        button.textContent = defaults.get(button) ?? ctx.content.nav.copyEmail;
      }
      if (statusEl) {
        statusEl.textContent = '';
      }
      timers.delete(button);
    }, 1800);

    timers.set(button, timer);
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', handleClick);
  });

  cleanupFn = () => {
    buttons.forEach((btn) => {
      btn.removeEventListener('click', handleClick);
    });
    timers.forEach((timer) => window.clearTimeout(timer));
    timers.clear();
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
