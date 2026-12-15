import type { PageLike as Page } from './engine/page-like.js';

/**
 * Interactive element info
 */
export interface InteractiveElement {
  selector: string;
  tagName: string;
  type?: string;
  text?: string;
  hasHandler: boolean;
  isDisabled: boolean;
  isVisible: boolean;
  a11y: {
    role?: string;
    ariaLabel?: string;
    tabIndex?: number;
  };
}

/**
 * Button analysis result
 */
export interface ButtonInfo extends InteractiveElement {
  buttonType?: 'submit' | 'button' | 'reset';
  formId?: string;
}

/**
 * Link analysis result
 */
export interface LinkInfo extends InteractiveElement {
  href: string;
  isPlaceholder: boolean;
  opensNewTab: boolean;
  isExternal: boolean;
}

/**
 * Form analysis result
 */
export interface FormInfo {
  selector: string;
  action?: string;
  method?: string;
  hasSubmitHandler: boolean;
  fields: FormFieldInfo[];
  hasValidation: boolean;
  submitButton?: ButtonInfo;
}

/**
 * Form field info
 */
export interface FormFieldInfo {
  selector: string;
  name?: string;
  type: string;
  label?: string;
  required: boolean;
  hasValidation: boolean;
}

/**
 * Interactivity issue
 */
export interface InteractivityIssue {
  type: 'NO_HANDLER' | 'PLACEHOLDER_LINK' | 'MISSING_LABEL' | 'DISABLED_NO_VISUAL' |
        'SMALL_TOUCH_TARGET' | 'FORM_NO_SUBMIT' | 'ORPHAN_SUBMIT' | 'NO_KEYBOARD_ACCESS';
  element: string;
  severity: 'error' | 'warning' | 'info';
  description: string;
}

/**
 * Full interactivity test result
 */
export interface InteractivityResult {
  buttons: ButtonInfo[];
  links: LinkInfo[];
  forms: FormInfo[];
  issues: InteractivityIssue[];
  summary: {
    totalInteractive: number;
    withHandlers: number;
    withoutHandlers: number;
    issueCount: {
      error: number;
      warning: number;
      info: number;
    };
  };
}

/**
 * Test interactivity of all interactive elements on a page
 */
/**
 * Real submit-listener detection for forms the in-page check could not prove.
 *
 * A form wired with `form.addEventListener('submit', fn)` sets no attribute and
 * no `onsubmit` property, so page JS cannot see it. DevTools' getEventListeners
 * can (CDP `includeCommandLineAPI`, same mechanism as src/extract.ts). Submit
 * bubbles, so a listener on an ancestor, the document or the window handles the
 * form too. Feature-detected: a PageLike without the API keeps the old result.
 * `data.forms` is built from document.querySelectorAll('form') in order, so the
 * index identifies the same form.
 */
async function enrichFormSubmitListeners(page: Page, forms: FormInfo[]): Promise<void> {
  const pending = forms.map((f, i) => (f.hasSubmitHandler ? -1 : i)).filter((i) => i >= 0);
  const evalWithApi = (page as unknown as { evaluateWithCommandLineAPI?: (e: string) => Promise<unknown> })
    .evaluateWithCommandLineAPI;
  if (pending.length === 0 || typeof evalWithApi !== 'function') return;
  const expression = `
    (function () {
      const forms = Array.from(document.querySelectorAll('form'));
      const hasSubmit = (node) => {
        try {
          const l = getEventListeners(node);
          return !!(l && Array.isArray(l.submit) && l.submit.length > 0);
        } catch (e) { return false; }
      };
      return ${JSON.stringify(pending)}.map((i) => {
        let node = forms[i];
        if (!node) return false;
        while (node) { if (hasSubmit(node)) return true; node = node.parentNode; }
        return hasSubmit(window);
      });
    })()`;
  try {
    const found = await evalWithApi.call(page, expression);
    if (!Array.isArray(found)) return;
    pending.forEach((formIndex, k) => {
      if (found[k] === true) forms[formIndex].hasSubmitHandler = true;
    });
  } catch {
    // Listener API unavailable or failed: keep the in-page result.
  }
}

/**
 * Resolves buttons the in-page check could not prove wired.
 *
 * A button wired with `addEventListener` sets no attribute or property, so page
 * JS cannot see it. DevTools' getEventListeners can (same mechanism as
 * enrichFormSubmitListeners). A click handler on an ancestor, document or window
 * handles the button too (delegation); a React `onClick` prop counts the same.
 * A submit button also counts when its form has a submit listener or
 * `onsubmit`. `buttonIndexes` index `data.buttons`, which is built from the
 * same querySelectorAll, so the index identifies the same element.
 *
 * Without the listener API the answer is unknowable, so those buttons keep the
 * old assumption (handled) rather than being reported dead on no evidence.
 */
async function enrichButtonListeners(page: Page, buttons: ButtonInfo[], buttonIndexes: number[]): Promise<void> {
  if (buttonIndexes.length === 0) return;
  const evalWithApi = (page as unknown as { evaluateWithCommandLineAPI?: (e: string) => Promise<unknown> })
    .evaluateWithCommandLineAPI;
  const assumeHandled = () => { for (const i of buttonIndexes) buttons[i].hasHandler = true; };
  if (typeof evalWithApi !== 'function') return assumeHandled();
  const expression = `
    (function () {
      const nodes = Array.from(document.querySelectorAll('button, [role="button"], input[type="button"], input[type="submit"]'));
      const has = (node, types) => {
        try {
          const l = getEventListeners(node);
          return !!l && types.some((t) => Array.isArray(l[t]) && l[t].length > 0);
        } catch (e) { return false; }
      };
      const reactClick = (node) => {
        const key = Object.keys(node).find((k) => k.startsWith('__reactProps$'));
        return !!key && typeof node[key].onClick === 'function';
      };
      const chain = (node) => {
        const out = [];
        for (let n = node; n; n = n.parentNode) out.push(n);
        out.push(window);
        return out;
      };
      return ${JSON.stringify(buttonIndexes)}.map((i) => {
        const node = nodes[i];
        if (!node) return null;
        if (has(node, ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend'])) return true;
        const path = chain(node);
        if (path.some((n) => has(n, ['click']) || (n.nodeType === 1 && reactClick(n)))) return true;
        if (node.form && node.type === 'submit' && chain(node.form).some((n) => has(n, ['submit']) || (n.nodeType === 1 && typeof n.onsubmit === 'function'))) return true;
        return false;
      });
    })()`;
  try {
    const found = await evalWithApi.call(page, expression);
    if (!Array.isArray(found)) return assumeHandled();
    buttonIndexes.forEach((bi, k) => {
      if (found[k] === true || found[k] === null) buttons[bi].hasHandler = true;
    });
  } catch {
    assumeHandled();
  }
}

export async function testInteractivity(page: Page): Promise<InteractivityResult> {
  const data = await page.evaluate(() => {
    const results: {
      buttons: ButtonInfo[];
      links: LinkInfo[];
      forms: FormInfo[];
    } = {
      buttons: [],
      links: [],
      forms: [],
    };

    // Helper to check if element has event handlers
    function hasEventHandler(el: Element): boolean {
      // Event-handler PROPERTIES, set as `el.onclick = fn`. These create no
      // attribute, so the getAttribute() loop below cannot see them. Missing
      // this reported every `<li role="button">` in a real app as handler-less
      // -- 22 of them -- while all 22 worked. src/extract.ts already checks the
      // property (`typeof el.onclick === 'function'` in detectHandlers); this
      // makes the two paths agree.
      const handlerProps = ['onclick', 'onmousedown', 'onmouseup', 'ontouchstart', 'ontouchend'] as const;
      for (const prop of handlerProps) {
        if (typeof (el as unknown as Record<string, unknown>)[prop] === 'function') return true;
      }

      // Check for inline handlers
      const inlineHandlers = ['onclick', 'onmousedown', 'onmouseup', 'ontouchstart', 'ontouchend'];
      for (const handler of inlineHandlers) {
        if (el.getAttribute(handler)) return true;
      }

      // Check for common framework patterns
      const attrs = Array.from(el.attributes).map(a => a.name);
      const frameworkPatterns = ['@click', 'v-on:click', 'ng-click', '(click)'];
      for (const pattern of frameworkPatterns) {
        if (attrs.some(a => a.includes(pattern) || a.startsWith(pattern))) return true;
      }

      // Check for data attributes that suggest handlers
      if (el.getAttribute('data-action') || el.getAttribute('data-onclick')) return true;

      // Can't detect addEventListener from DOM, assume true for semantic elements
      const tagName = el.tagName.toLowerCase();
      if (tagName === 'a' && (el as HTMLAnchorElement).href) return true;
      // A <summary> toggles its <details> with no author handler at all.
      if (tagName === 'summary') return true;
      // <button> / <input type=submit|button> are NOT assumed wired: they count
      // only with a native activation. addEventListener handlers are invisible
      // here and are resolved afterwards by enrichButtonListeners.
      if (isButtonControl(el)) return hasNativeActivation(el);

      return false;
    }

    function isButtonControl(el: Element): boolean {
      const tagName = el.tagName.toLowerCase();
      if (tagName === 'button') return true;
      return tagName === 'input' && ['submit', 'button'].includes((el as HTMLInputElement).type);
    }

    // Mirrors hasNativeActivation in src/extract.ts: activation the browser
    // performs with no author JS.
    function hasNativeActivation(el: Element): boolean {
      const control = el as HTMLButtonElement | HTMLInputElement;
      const type = (control.type || '').toLowerCase();
      const form = control.form;
      if (form && type === 'submit') {
        const formMethod = (control.getAttribute('formmethod') || '').toLowerCase();
        const method = (form.getAttribute('method') || '').toLowerCase();
        if (control.getAttribute('formaction') || formMethod === 'dialog' || form.getAttribute('action') || method) return true;
      }
      if (form && type === 'reset') return true;
      if (el.hasAttribute('popovertarget') || el.hasAttribute('commandfor')) return true;
      return false;
    }

    // Helper to get unique selector
    function getSelector(el: Element): string {
      if (el.id) return `#${el.id}`;
      const classes = Array.from(el.classList).slice(0, 2).join('.');
      const tag = el.tagName.toLowerCase();
      if (classes) return `${tag}.${classes}`;
      return tag;
    }

    // Helper to check visibility
    function isVisible(el: Element): boolean {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.display !== 'none' &&
             style.visibility !== 'hidden' &&
             style.opacity !== '0' &&
             rect.width > 0 &&
             rect.height > 0;
    }

    // Analyze buttons
    const buttons = Array.from(document.querySelectorAll('button, [role="button"], input[type="button"], input[type="submit"]'));
    for (const btn of buttons) {
      const el = btn as HTMLButtonElement | HTMLInputElement;
      results.buttons.push({
        selector: getSelector(el),
        tagName: el.tagName.toLowerCase(),
        type: el.type || undefined,
        text: el.textContent?.trim() || (el as HTMLInputElement).value || undefined,
        hasHandler: hasEventHandler(el),
        isDisabled: el.disabled || el.getAttribute('aria-disabled') === 'true',
        isVisible: isVisible(el),
        a11y: {
          role: el.getAttribute('role') || undefined,
          ariaLabel: el.getAttribute('aria-label') || undefined,
          tabIndex: el.tabIndex,
        },
        buttonType: (el as HTMLButtonElement).type as 'submit' | 'button' | 'reset' || undefined,
        formId: el.form?.id || undefined,
      });
    }

    // Analyze links
    const links = Array.from(document.querySelectorAll('a[href]'));
    for (const link of links) {
      const el = link as HTMLAnchorElement;
      const href = el.getAttribute('href') || '';
      const isPlaceholder = href === '#' || href === '' || href === 'javascript:void(0)';

      results.links.push({
        selector: getSelector(el),
        tagName: 'a',
        text: el.textContent?.trim() || undefined,
        hasHandler: hasEventHandler(el) || !isPlaceholder,
        isDisabled: el.getAttribute('aria-disabled') === 'true',
        isVisible: isVisible(el),
        a11y: {
          role: el.getAttribute('role') || undefined,
          ariaLabel: el.getAttribute('aria-label') || undefined,
          tabIndex: el.tabIndex,
        },
        href,
        isPlaceholder,
        opensNewTab: el.target === '_blank',
        isExternal: el.hostname !== window.location.hostname,
      });
    }

    // Analyze forms
    const forms = Array.from(document.querySelectorAll('form'));
    for (const form of forms) {
      const el = form as HTMLFormElement;
      const fields: FormFieldInfo[] = [];

      // Get form fields
      const inputs = Array.from(el.querySelectorAll('input, select, textarea'));
      for (const input of inputs) {
        const field = input as HTMLInputElement;
        if (['hidden', 'submit', 'button'].includes(field.type)) continue;

        const labelEl = el.querySelector(`label[for="${field.id}"]`) ||
                        field.closest('label');

        // The accessible name, not just a <label> element. A field labelled
        // with aria-label or aria-labelledby IS labelled; reporting it as
        // MISSING_LABEL produced a remediation ("add aria-label") for an
        // attribute already present, observed 2026-08-31 on two unrelated
        // pages. aria-labelledby wins over aria-label per the accname spec.
        const labelledBy = (field.getAttribute('aria-labelledby') || '')
          .split(/\s+/)
          .filter(Boolean)
          .map(id => el.ownerDocument?.getElementById(id)?.textContent?.trim() || '')
          .filter(Boolean)
          .join(' ');
        const accessibleName =
          labelledBy ||
          (field.getAttribute('aria-label') || '').trim() ||
          (field.getAttribute('title') || '').trim();

        fields.push({
          selector: getSelector(field),
          name: field.name || undefined,
          type: field.type || field.tagName.toLowerCase(),
          label: labelEl?.textContent?.trim() || accessibleName || undefined,
          required: field.required,
          hasValidation: field.hasAttribute('pattern') ||
                         field.hasAttribute('min') ||
                         field.hasAttribute('max') ||
                         field.hasAttribute('minlength') ||
                         field.hasAttribute('maxlength'),
        });
      }

      // Find submit button
      const submitBtn = el.querySelector('button[type="submit"], input[type="submit"]');
      let submitInfo: ButtonInfo | undefined;
      if (submitBtn) {
        const btn = submitBtn as HTMLButtonElement | HTMLInputElement;
        submitInfo = {
          selector: getSelector(btn),
          tagName: btn.tagName.toLowerCase(),
          text: btn.textContent?.trim() || ('value' in btn ? btn.value : undefined),
          hasHandler: hasEventHandler(btn),
          isDisabled: btn.disabled,
          isVisible: isVisible(btn),
          a11y: {
            role: btn.getAttribute('role') || undefined,
            ariaLabel: btn.getAttribute('aria-label') || undefined,
          },
          buttonType: 'submit',
        };
      }

      // Check for submit handler on form
      const hasSubmitHandler = hasEventHandler(el) ||
                               typeof (el as HTMLFormElement).onsubmit === 'function' ||
                               el.getAttribute('onsubmit') !== null ||
                               el.getAttribute('action') !== null ||
                               submitBtn !== null;

      results.forms.push({
        selector: getSelector(el),
        action: el.action || undefined,
        method: el.method || undefined,
        hasSubmitHandler,
        fields,
        hasValidation: fields.some(f => f.hasValidation || f.required),
        submitButton: submitInfo,
      });
    }

    // Buttons with no static proof of a handler; resolved by enrichButtonListeners.
    const unprovenButtons: number[] = [];
    buttons.forEach((b, i) => {
      if (isButtonControl(b) && !results.buttons[i].hasHandler) unprovenButtons.push(i);
    });

    return { ...results, unprovenButtons };
  });

  await enrichButtonListeners(page, data.buttons, data.unprovenButtons);

  await enrichFormSubmitListeners(page, data.forms);

  // Analyze for issues
  const issues: InteractivityIssue[] = [];

  // Check buttons
  for (const btn of data.buttons) {
    if (!btn.hasHandler && !btn.isDisabled) {
      issues.push({
        type: 'NO_HANDLER',
        element: btn.selector,
        severity: 'warning',
        description: `Button "${btn.text || btn.selector}" has no click handler`,
      });
    }

    if (btn.isDisabled && btn.isVisible) {
      // Check if disabled state is visually indicated
      // This is a heuristic - we can't fully check CSS from here
    }

    if (!btn.a11y.ariaLabel && !btn.text) {
      issues.push({
        type: 'MISSING_LABEL',
        element: btn.selector,
        severity: 'error',
        description: `Button has no accessible label (no text or aria-label)`,
      });
    }
  }

  // Check links
  for (const link of data.links) {
    if (link.isPlaceholder && !link.hasHandler) {
      issues.push({
        type: 'PLACEHOLDER_LINK',
        element: link.selector,
        severity: 'error',
        description: `Link "${link.text || link.selector}" has placeholder href without handler`,
      });
    }

    if (!link.a11y.ariaLabel && !link.text) {
      issues.push({
        type: 'MISSING_LABEL',
        element: link.selector,
        severity: 'error',
        description: `Link has no accessible label (no text or aria-label)`,
      });
    }
  }

  // Check forms
  for (const form of data.forms) {
    if (!form.hasSubmitHandler) {
      issues.push({
        type: 'FORM_NO_SUBMIT',
        element: form.selector,
        severity: 'warning',
        description: `Form has no submit handler or action`,
      });
    }

    // Check for labels on fields
    for (const field of form.fields) {
      if (!field.label && field.type !== 'hidden') {
        issues.push({
          type: 'MISSING_LABEL',
          element: field.selector,
          severity: 'warning',
          description: `Form field "${field.name || field.selector}" has no label`,
        });
      }
    }
  }

  // Calculate summary
  const allInteractive = [...data.buttons, ...data.links];
  const withHandlers = allInteractive.filter(e => e.hasHandler).length;

  return {
    buttons: data.buttons,
    links: data.links,
    forms: data.forms,
    issues,
    summary: {
      totalInteractive: allInteractive.length,
      withHandlers,
      withoutHandlers: allInteractive.length - withHandlers,
      issueCount: {
        error: issues.filter(i => i.severity === 'error').length,
        warning: issues.filter(i => i.severity === 'warning').length,
        info: issues.filter(i => i.severity === 'info').length,
      },
    },
  };
}

/**
 * Format interactivity result for console output
 */
export function formatInteractivityResult(result: InteractivityResult): string {
  const lines: string[] = [];

  lines.push('Interactivity Analysis');
  lines.push('======================');
  lines.push('');

  // Summary
  lines.push(`Total interactive elements: ${result.summary.totalInteractive}`);
  lines.push(`  With handlers: ${result.summary.withHandlers}`);
  lines.push(`  Without handlers: ${result.summary.withoutHandlers}`);
  lines.push('');

  // Breakdown
  lines.push(`Buttons: ${result.buttons.length}`);
  lines.push(`Links: ${result.links.length}`);
  lines.push(`Forms: ${result.forms.length}`);
  lines.push('');

  // Forms detail
  if (result.forms.length > 0) {
    lines.push('Forms:');
    for (const form of result.forms) {
      const icon = form.hasSubmitHandler ? '✓' : '!';
      lines.push(`  ${icon} ${form.selector} (${form.fields.length} fields)`);
    }
    lines.push('');
  }

  // Issues
  if (result.issues.length > 0) {
    lines.push('Issues:');
    for (const issue of result.issues) {
      const icon = issue.severity === 'error' ? '\x1b[31m✗\x1b[0m' :
                   issue.severity === 'warning' ? '\x1b[33m!\x1b[0m' : 'i';
      lines.push(`  ${icon} [${issue.type}] ${issue.description}`);
    }
  } else {
    lines.push('No issues detected.');
  }

  return lines.join('\n');
}
