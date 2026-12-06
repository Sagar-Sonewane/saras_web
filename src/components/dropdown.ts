const SVG_NS = 'http://www.w3.org/2000/svg';

function createChevronSvg(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M3.5 6L8 10.5L12.5 6');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.6');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

function createCheckSvg(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M3.5 8.5L6.5 11.5L12.5 4.5');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.75');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

export interface DropdownController {
  destroy: () => void;
}

export function initDropdown(select: HTMLSelectElement): DropdownController {
  const coarseMq = window.matchMedia('(pointer: coarse)');
  let teardownCustom: (() => void) | null = null;
  let destroyed = false;

  const mountCustom = (): void => {
    if (teardownCustom || select.options.length === 0) return;

    const fieldEl = select.closest<HTMLElement>('.field');
    const sectionEl = select.closest<HTMLElement>('.section');
    const formEl = select.form;
    const labelEl =
      (select.id
        ? document.querySelector<HTMLLabelElement>(`label[for="${select.id}"]`)
        : null) ?? fieldEl?.querySelector<HTMLLabelElement>('label');

    const baseId = select.id || 'custom-select';
    const triggerId = `${baseId}-trigger`;
    const valueId = `${baseId}-value`;
    const listboxId = `${baseId}-listbox`;
    const prevTabIndex = select.getAttribute('tabindex');
    const prevAriaHidden = select.getAttribute('aria-hidden');
    const prevLabelFor = labelEl?.getAttribute('for') ?? null;

    if (labelEl && !labelEl.id) {
      labelEl.id = `${baseId}-label`;
    }
    const labelId = labelEl?.id ?? '';

    const wrapper = document.createElement('div');
    wrapper.className = 'custom-select';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.id = triggerId;
    trigger.className = 'field__input custom-select__trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', listboxId);
    if (labelId) {
      trigger.setAttribute('aria-labelledby', `${labelId} ${valueId}`);
    }

    const valueSpan = document.createElement('span');
    valueSpan.id = valueId;
    valueSpan.className = 'custom-select__value';

    const chevronSpan = document.createElement('span');
    chevronSpan.className = 'custom-select__chevron';
    chevronSpan.setAttribute('aria-hidden', 'true');
    chevronSpan.append(createChevronSvg());

    trigger.append(valueSpan, chevronSpan);

    const panel = document.createElement('ul');
    panel.id = listboxId;
    panel.className = 'custom-select__panel';
    panel.setAttribute('role', 'listbox');
    panel.setAttribute('aria-hidden', 'true');
    panel.tabIndex = -1;
    if (labelId) {
      panel.setAttribute('aria-labelledby', labelId);
    }

    const optionEls: HTMLLIElement[] = [];
    const optionTexts: string[] = [];

    Array.from(select.options).forEach((opt, idx) => {
      const text = opt.textContent ?? opt.value;
      const li = document.createElement('li');
      li.id = `${baseId}-opt-${idx}`;
      li.className = 'custom-select__option';
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.dataset.index = String(idx);
      li.dataset.value = opt.value;

      const textSpan = document.createElement('span');
      textSpan.className = 'custom-select__option-label';
      textSpan.textContent = text;

      const checkSpan = document.createElement('span');
      checkSpan.className = 'custom-select__check';
      checkSpan.setAttribute('aria-hidden', 'true');
      checkSpan.append(createCheckSvg());

      li.append(textSpan, checkSpan);
      panel.append(li);
      optionEls.push(li);
      optionTexts.push(text.trim().toLowerCase());
    });

    wrapper.append(trigger, panel);

    // Hide native select visually while keeping it as the form's source of truth
    select.classList.add('field__select--hidden');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    if (labelEl) {
      labelEl.htmlFor = triggerId;
    }
    select.insertAdjacentElement('afterend', wrapper);

    let isOpen = false;
    let activeIndex = Math.max(0, select.selectedIndex);
    let typeQuery = '';
    let typeTimer: number | null = null;

    const clearTypeTimer = (): void => {
      if (typeTimer !== null) {
        window.clearTimeout(typeTimer);
        typeTimer = null;
      }
    };

    const setActiveIndex = (idx: number, scrollIntoView = true): void => {
      if (optionEls.length === 0) return;
      const clamped = Math.max(0, Math.min(optionEls.length - 1, idx));
      activeIndex = clamped;

      optionEls.forEach((el, i) => {
        el.classList.toggle('is-active', i === clamped);
      });

      const activeEl = optionEls[clamped];
      if (activeEl) {
        panel.setAttribute('aria-activedescendant', activeEl.id);
        if (scrollIntoView) {
          activeEl.scrollIntoView({ block: 'nearest' });
        }
      }
    };

    const syncFromSelect = (): void => {
      const selectedIdx =
        select.selectedIndex >= 0 && select.selectedIndex < optionEls.length
          ? select.selectedIndex
          : 0;
      const selectedOpt = select.options[selectedIdx];
      valueSpan.textContent =
        selectedOpt?.textContent ?? selectedOpt?.value ?? '';

      optionEls.forEach((el, i) => {
        const selected = i === selectedIdx;
        el.setAttribute('aria-selected', selected ? 'true' : 'false');
      });

      setActiveIndex(selectedIdx, false);
    };

    const updatePlacement = (): void => {
      const triggerRect = trigger.getBoundingClientRect();
      const navEl = document.querySelector<HTMLElement>('.site-header');
      const navBottom = navEl ? navEl.getBoundingClientRect().bottom : 72;
      const panelHeight = Math.min(panel.scrollHeight || 240, 280);
      const spaceBelow = window.innerHeight - triggerRect.bottom - 12;
      const spaceAbove = triggerRect.top - navBottom - 12;
      const shouldFlip = spaceBelow < panelHeight && spaceAbove > spaceBelow;
      wrapper.classList.toggle('is-flipped', shouldFlip);
    };

    const openPanel = (initialIndex?: number): void => {
      if (isOpen) return;
      updatePlacement();
      isOpen = true;
      wrapper.classList.add('is-open');
      fieldEl?.classList.add('is-dropdown-open');
      sectionEl?.classList.add('has-open-dropdown');
      trigger.setAttribute('aria-expanded', 'true');
      panel.removeAttribute('aria-hidden');

      const startIdx =
        typeof initialIndex === 'number'
          ? initialIndex
          : Math.max(0, select.selectedIndex);
      setActiveIndex(startIdx, true);
      panel.focus({ preventScroll: true });
    };

    const closePanel = (returnFocus: boolean): void => {
      if (!isOpen) return;
      isOpen = false;
      wrapper.classList.remove('is-open');
      fieldEl?.classList.remove('is-dropdown-open');
      sectionEl?.classList.remove('has-open-dropdown');
      trigger.setAttribute('aria-expanded', 'false');
      panel.setAttribute('aria-hidden', 'true');
      typeQuery = '';
      clearTypeTimer();
      if (returnFocus) {
        trigger.focus({ preventScroll: true });
      }
    };

    const selectIndex = (idx: number, returnFocus: boolean): void => {
      const targetOpt = select.options[idx];
      if (!targetOpt) return;
      const changed = select.selectedIndex !== idx;
      select.selectedIndex = idx;
      select.value = targetOpt.value;
      syncFromSelect();
      if (changed) {
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
      closePanel(returnFocus);
    };

    const handleTypeAhead = (char: string): void => {
      const lower = char.toLowerCase();
      if (!lower.trim()) return;

      clearTypeTimer();
      const repeatedSingle = typeQuery.length === 1 && typeQuery === lower;
      typeQuery = repeatedSingle ? lower : `${typeQuery}${lower}`;

      typeTimer = window.setTimeout(() => {
        typeQuery = '';
        typeTimer = null;
      }, 500);

      const count = optionTexts.length;
      if (count === 0) return;

      const start = repeatedSingle ? (activeIndex + 1) % count : 0;
      let matchIdx = -1;

      if (typeQuery.length > 1) {
        for (let offset = 0; offset < count; offset += 1) {
          const idx = (start + offset) % count;
          if (optionTexts[idx]?.startsWith(typeQuery)) {
            matchIdx = idx;
            break;
          }
        }
      }

      if (matchIdx === -1) {
        const searchStart =
          repeatedSingle || typeQuery.length === 1
            ? (activeIndex + 1) % count
            : 0;
        for (let offset = 0; offset < count; offset += 1) {
          const idx = (searchStart + offset) % count;
          if (optionTexts[idx]?.startsWith(lower)) {
            matchIdx = idx;
            break;
          }
        }
        typeQuery = lower;
      }

      if (matchIdx !== -1) {
        setActiveIndex(matchIdx, true);
      }
    };

    const onTriggerClick = (): void => {
      if (isOpen) {
        closePanel(true);
      } else {
        openPanel();
      }
    };

    const onTriggerKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (isOpen) {
          closePanel(true);
        } else {
          openPanel();
        }
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!isOpen) {
          openPanel();
        } else {
          const delta = e.key === 'ArrowDown' ? 1 : -1;
          setActiveIndex(activeIndex + delta, true);
        }
        return;
      }

      if (e.key === 'Home') {
        e.preventDefault();
        if (!isOpen) openPanel(0);
        return;
      }

      if (e.key === 'End') {
        e.preventDefault();
        if (!isOpen) openPanel(optionEls.length - 1);
      }
    };

    const onPanelKeyDown = (e: KeyboardEvent): void => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setActiveIndex(activeIndex + 1, true);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setActiveIndex(activeIndex - 1, true);
          break;
        case 'Home':
          e.preventDefault();
          setActiveIndex(0, true);
          break;
        case 'End':
          e.preventDefault();
          setActiveIndex(optionEls.length - 1, true);
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          selectIndex(activeIndex, true);
          break;
        case 'Escape':
          e.preventDefault();
          closePanel(true);
          break;
        case 'Tab':
          closePanel(false);
          break;
        default:
          if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            handleTypeAhead(e.key);
          }
          break;
      }
    };

    const onPanelClick = (e: MouseEvent): void => {
      const target = e.target as Element | null;
      const optionEl = target?.closest<HTMLLIElement>('[role="option"]');
      if (!optionEl) return;
      const idx = Number(optionEl.dataset.index);
      if (!Number.isNaN(idx)) {
        selectIndex(idx, true);
      }
    };

    const onPanelMouseMove = (e: MouseEvent): void => {
      const target = e.target as Element | null;
      const optionEl = target?.closest<HTMLLIElement>('[role="option"]');
      if (!optionEl) return;
      const idx = Number(optionEl.dataset.index);
      if (!Number.isNaN(idx) && idx !== activeIndex) {
        setActiveIndex(idx, false);
      }
    };

    const onDocumentPointerDown = (e: PointerEvent): void => {
      if (!isOpen) return;
      const target = e.target as Node | null;
      if (target && (wrapper.contains(target) || target === labelEl)) {
        return;
      }
      closePanel(false);
    };

    const onViewportChange = (): void => {
      if (isOpen) {
        updatePlacement();
      }
    };

    const onFormReset = (): void => {
      queueMicrotask(() => {
        if (!destroyed) syncFromSelect();
      });
    };

    syncFromSelect();

    trigger.addEventListener('click', onTriggerClick);
    trigger.addEventListener('keydown', onTriggerKeyDown);
    panel.addEventListener('keydown', onPanelKeyDown);
    panel.addEventListener('click', onPanelClick);
    panel.addEventListener('mousemove', onPanelMouseMove);
    select.addEventListener('change', syncFromSelect);
    formEl?.addEventListener('reset', onFormReset);
    document.addEventListener('pointerdown', onDocumentPointerDown);
    window.addEventListener('resize', onViewportChange, { passive: true });
    window.addEventListener('scroll', onViewportChange, { passive: true });

    teardownCustom = () => {
      clearTypeTimer();
      closePanel(false);
      trigger.removeEventListener('click', onTriggerClick);
      trigger.removeEventListener('keydown', onTriggerKeyDown);
      panel.removeEventListener('keydown', onPanelKeyDown);
      panel.removeEventListener('click', onPanelClick);
      panel.removeEventListener('mousemove', onPanelMouseMove);
      select.removeEventListener('change', syncFromSelect);
      formEl?.removeEventListener('reset', onFormReset);
      document.removeEventListener('pointerdown', onDocumentPointerDown);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange);

      wrapper.remove();
      select.classList.remove('field__select--hidden');
      if (prevTabIndex !== null) {
        select.setAttribute('tabindex', prevTabIndex);
      } else {
        select.removeAttribute('tabindex');
      }
      if (prevAriaHidden !== null) {
        select.setAttribute('aria-hidden', prevAriaHidden);
      } else {
        select.removeAttribute('aria-hidden');
      }
      if (labelEl && prevLabelFor !== null) {
        labelEl.htmlFor = prevLabelFor;
      }
      teardownCustom = null;
    };
  };

  const syncMode = (): void => {
    if (coarseMq.matches) {
      teardownCustom?.();
    } else {
      mountCustom();
    }
  };

  syncMode();
  coarseMq.addEventListener('change', syncMode);

  return {
    destroy: () => {
      destroyed = true;
      coarseMq.removeEventListener('change', syncMode);
      teardownCustom?.();
    },
  };
}
