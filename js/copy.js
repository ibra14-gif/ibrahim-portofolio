import { t } from "./i18n.js";

// Copy email to clipboard with a polite confirmation.
export function initCopy() {
  const btn = document.getElementById("copy-email");
  if (!btn) return;
  const label = btn.querySelector("[data-copy-label]");
  const live = document.getElementById("live-status");
  let timer;

  const fallbackCopy = (text) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {}
    ta.remove();
    return ok;
  };

  btn.addEventListener("click", async () => {
    const text = btn.dataset.email;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (e) {
      ok = fallbackCopy(text);
    }
    if (!ok) return;
    label.removeAttribute("data-i18n");
    label.textContent = t("ui.copied");
    if (live) live.textContent = t("ui.copied");
    clearTimeout(timer);
    timer = setTimeout(() => {
      label.setAttribute("data-i18n", "contact.copy");
      label.textContent = t("contact.copy");
    }, 2000);
  });
}

