type Field = HTMLInputElement | HTMLTextAreaElement;

function validate(field: Field) {
  if (field instanceof HTMLInputElement && field.files) {
    const limit = Number(field.dataset.maxSize) * 1024 * 1024;
    field.setCustomValidity((field.files[0]?.size ?? 0) > limit ? 'Příloha je příliš velká.' : '');
  } else if (field.type === 'tel') {
    field.value = field.value.replace(/\s/g, '');
  }
  const valid = field.validity.valid && (!field.required || field.value.trim() !== '');
  field.closest('.validation-item, .form-check')?.classList.toggle('is-invalid', !valid);
  field.setAttribute('aria-invalid', String(!valid));
  return valid;
}

export function initForms() {
  for (const form of document.querySelectorAll<HTMLFormElement>('form[data-preview-form]')) {
    const fields = form.querySelectorAll<Field>('.--validate');
    const notice = form.querySelector<HTMLElement>('[data-form-notice]')!;
    const offer = form.querySelector<HTMLInputElement>('[data-offer-id]');
    if (offer) {
      form.closest('.modal')?.addEventListener('show.bs.modal', (event) => {
        const { relatedTarget } = event as Event & { relatedTarget?: HTMLElement };
        offer.value = relatedTarget?.dataset.offer ?? '';
      });
    }

    for (const field of fields) {
      field.addEventListener('blur', () => validate(field));
      field.addEventListener('change', () => validate(field));
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') validate(field);
      });
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const invalid = Array.from(fields).filter((field) => !validate(field));
      notice.hidden = false;
      (invalid[0] ?? notice).focus();
    });
    form.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled = false;
  }
}
