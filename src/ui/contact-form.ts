import { pick } from "../i18n";

/**
 * Contact form → Formspree. VITE_FORMSPREE_ENDPOINT may be the form id
 * ("xabcdefg") or the full https://formspree.io/f/... URL.
 */
export function formspreeUrl(endpoint: string | undefined): string | null {
  const value = endpoint?.trim();
  if (!value || value.startsWith("your_")) return null;
  if (/^https:\/\//.test(value)) return value;
  if (/^[a-z0-9]+$/i.test(value)) return `https://formspree.io/f/${value}`;
  return null;
}

const MESSAGES = {
  en: {
    sending: "Sending…",
    ok: "Thank you, your message is on its way. I'll reply personally within a few working days.",
    error: "Sorry, the message didn't go through. Please try again, or reach me on LinkedIn.",
    unconfigured: "The form isn't connected yet. Please reach me on LinkedIn for now.",
  },
  it: {
    sending: "Invio in corso…",
    ok: "Grazie, il messaggio è partito. Rispondo personalmente entro pochi giorni lavorativi.",
    error: "Il messaggio non è stato inviato. Riprovate, oppure scrivetemi su LinkedIn.",
    unconfigured: "Il modulo non è ancora collegato. Per ora scrivetemi su LinkedIn.",
  },
  es: {
    sending: "Enviando…",
    ok: "Gracias, su mensaje está en camino. Respondo personalmente en pocos días laborables.",
    error: "El mensaje no se ha enviado. Inténtelo de nuevo o escríbame por LinkedIn.",
    unconfigured: "El formulario aún no está conectado. Por ahora, escríbame por LinkedIn.",
  },
};

/** Lists the field's error (id in data-error) in aria-describedby only while it is shown. */
function syncInvalid(el: HTMLInputElement | HTMLTextAreaElement) {
  const invalid = el.matches(":user-invalid");
  el.setAttribute("aria-invalid", String(invalid));
  const errorId = el.dataset.error;
  if (!errorId) return;
  const ids = (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((id) => id && id !== errorId);
  if (invalid) ids.push(errorId);
  if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
  else el.removeAttribute("aria-describedby");
}

export function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>("[data-contact-form]");
  const status = form?.querySelector<HTMLElement>("[data-form-status]");
  if (!form || !status) return;

  const url = formspreeUrl(import.meta.env.VITE_FORMSPREE_ENDPOINT);
  const text = pick(MESSAGES);
  const fields = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input[data-error], textarea[data-error]"));
  fields.forEach((f) => f.setAttribute("aria-invalid", "false"));

  const sync = (e: Event) => {
    const t = e.target;
    if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) {
      if (t.dataset.error) syncInvalid(t);
    }
  };
  form.addEventListener("blur", sync, true);
  form.addEventListener("input", sync);
  form.addEventListener("invalid", sync, true);

  const setStatus = (text: string, state?: "ok" | "error") => {
    status.textContent = text;
    if (state) status.dataset.state = state;
    else delete status.dataset.state;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!url) {
      setStatus(text.unconfigured, "error");
      return;
    }
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) button.disabled = true;
    setStatus(text.sending);

    try {
      const response = await fetch(url, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      form.reset();
      fields.forEach((f) => syncInvalid(f));
      setStatus(text.ok, "ok");
    } catch {
      setStatus(text.error, "error");
    } finally {
      if (button) button.disabled = false;
    }
  });
}
