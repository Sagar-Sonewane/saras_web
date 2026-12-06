import type { SiteContent } from '../content/site';
import { qsa, qs } from '../utils/dom';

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

  buttons.forEach((btn) => {
    defaults.set(btn, btn.textContent ?? ctx.content.nav.copyEmail);
  });

  const handleClick = async (event: Event): Promise<void> => {
    const button = event.currentTarget as HTMLButtonElement;
    const copied = await copyText(ctx.content.global.email);
    if (!copied) return;

    const existingTimer = timers.get(button);
    if (existingTimer) {
      window.clearTimeout(existingTimer);
    }

    button.textContent = ctx.content.nav.copiedEmail;
    if (statusEl) {
      statusEl.textContent = ctx.content.nav.copiedEmail;
    }

    const timer = window.setTimeout(() => {
      button.textContent = defaults.get(button) ?? ctx.content.nav.copyEmail;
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
