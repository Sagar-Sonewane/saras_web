import type { SiteContent } from '../content/site';
import { qs } from '../utils/dom';
import { initDropdown, type DropdownController } from './dropdown';

export interface FormContext {
  content: SiteContent;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let cleanupFn: (() => void) | null = null;

function setFieldError(
  input: HTMLInputElement | HTMLTextAreaElement,
  errorEl: HTMLElement | null,
  message: string,
): void {
  if (message) {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }
  if (errorEl) {
    errorEl.textContent = message;
  }
}

export function init(ctx: FormContext): void {
  destroy();

  const form = qs<HTMLFormElement>('[data-mount="contact-form"]');
  if (!form) return;

  const nameInput = qs<HTMLInputElement>('#contact-name', form);
  const emailInput = qs<HTMLInputElement>('#contact-email', form);
  const intentSelect = qs<HTMLSelectElement>('#contact-intent', form);
  const messageInput = qs<HTMLTextAreaElement>('#contact-message', form);
  const honeypot = qs<HTMLInputElement>('#contact-company', form);
  const submitBtn = qs<HTMLButtonElement>('button[type="submit"]', form);
  const statusEl = qs<HTMLElement>('[data-mount="form-status"]', form);

  const nameErr = qs<HTMLElement>('[data-error-for="name"]', form);
  const emailErr = qs<HTMLElement>('[data-error-for="email"]', form);
  const messageErr = qs<HTMLElement>('[data-error-for="message"]', form);
  const intentDropdown: DropdownController | null = intentSelect
    ? initDropdown(intentSelect)
    : null;

  const { form: copy } = ctx.content.contact;

  const setStatus = (
    message: string,
    state: 'idle' | 'success' | 'error',
  ): void => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.dataset.state = state;
    statusEl.classList.toggle('is-visible', Boolean(message));
  };

  const validate = (): boolean => {
    let valid = true;

    if (nameInput) {
      const ok = nameInput.value.trim().length > 0;
      setFieldError(nameInput, nameErr, ok ? '' : copy.validation.nameRequired);
      if (!ok) valid = false;
    }

    if (emailInput) {
      const val = emailInput.value.trim();
      const ok = EMAIL_RE.test(val);
      setFieldError(
        emailInput,
        emailErr,
        ok ? '' : copy.validation.emailInvalid,
      );
      if (!ok) valid = false;
    }

    if (messageInput) {
      const ok = messageInput.value.trim().length > 0;
      setFieldError(
        messageInput,
        messageErr,
        ok ? '' : copy.validation.messageRequired,
      );
      if (!ok) valid = false;
    }

    return valid;
  };

  const onInputClear = (e: Event): void => {
    const target = e.target;
    if (target === nameInput && nameInput) {
      setFieldError(nameInput, nameErr, '');
    } else if (target === emailInput && emailInput) {
      setFieldError(emailInput, emailErr, '');
    } else if (target === messageInput && messageInput) {
      setFieldError(messageInput, messageErr, '');
    }
  };

  const onSubmit = async (e: SubmitEvent): Promise<void> => {
    e.preventDefault();
    setStatus('', 'idle');

    if (!validate()) {
      const firstInvalid = qs<HTMLElement>('[aria-invalid="true"]', form);
      firstInvalid?.focus();
      return;
    }

    // Honeypot check: silently ignore bots
    if (honeypot && honeypot.value.trim() !== '') {
      form.reset();
      setStatus(copy.successMessage, 'success');
      return;
    }

    const endpoint = ctx.content.global.formEndpoint.trim();
    if (!endpoint || endpoint.includes('your-form-id')) {
      setStatus(copy.unconfiguredMessage, 'error');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = copy.submittingLabel;
    }

    try {
      const payload = {
        name: nameInput?.value.trim() ?? '',
        email: emailInput?.value.trim() ?? '',
        intent: intentSelect?.value ?? '',
        message: messageInput?.value.trim() ?? '',
      };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      form.reset();
      setStatus(copy.successMessage, 'success');
    } catch {
      setStatus(copy.errorMessage, 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = copy.submitLabel;
      }
    }
  };

  form.addEventListener('submit', onSubmit);
  form.addEventListener('input', onInputClear);

  cleanupFn = () => {
    intentDropdown?.destroy();
    form.removeEventListener('submit', onSubmit);
    form.removeEventListener('input', onInputClear);
  };
}

export function destroy(): void {
  cleanupFn?.();
  cleanupFn = null;
}
