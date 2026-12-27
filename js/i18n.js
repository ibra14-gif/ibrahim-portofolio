// Bilingual system: English lives in the HTML; Indonesian is loaded from data/id.json on demand.
// Elements use data-i18n="key" (text), data-i18n-html (markup), data-i18n-attr="attr:key;attr:key".

const UI_EN = {
  "ui.menu.open": "Open menu",
  "ui.menu.close": "Close menu",
  "ui.copy": "Copy email",
  "ui.copied": "Copied",
  "ui.langChanged": "Language changed to English",
};

const en = { ...UI_EN };
let dict = null;
let current = "en";

export const t = (key) => (current === "id" && dict && dict[key]) || en[key] || key;

function parseAttrs(el) {
  return (el.getAttribute("data-i18n-attr") || "")
    .split(";")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const i = p.indexOf(":");
      return [p.slice(0, i), p.slice(i + 1)];
    });
}

function capture() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    en[el.dataset.i18n] = el.hasAttribute("data-i18n-html") ? el.innerHTML : el.textContent;
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    parseAttrs(el).forEach(([attr, key]) => {
      if (el.hasAttribute(attr) && !(key in UI_EN)) en[key] = el.getAttribute(attr);
    });
  });
}

function apply(lang) {
  current = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = t(el.dataset.i18n);
    if (el.hasAttribute("data-i18n-html")) el.innerHTML = v;
    else el.textContent = v;
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    parseAttrs(el).forEach(([attr, key]) => el.setAttribute(attr, t(key)));
  });
  const toggle = document.getElementById("lang-toggle");
  if (toggle) {
    toggle.dataset.active = lang;
    toggle.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  }
  document.dispatchEvent(new CustomEvent("languagechange:applied", { detail: { lang } }));
}

async function loadDict() {
  if (dict) return true;
  try {
    const res = await fetch("data/id.json");
    if (!res.ok) throw new Error(res.status);
    dict = await res.json();
    return true;
  } catch (err) {
    console.warn("Indonesian dictionary could not be loaded; staying in English.", err);
    return false;
  }
}

function persist(lang) {
  try {
    localStorage.setItem("lang", lang);
  } catch (e) {}
  try {
    const url = new URL(location.href);
    if (lang === "id") url.searchParams.set("lang", "id");
    else url.searchParams.delete("lang");
    history.replaceState(null, "", url);
  } catch (e) {}
}

export async function setLanguage(lang, { initial = false } = {}) {
  if (lang === current && !initial) return;
  if (lang === "id" && !(await loadDict())) {
    document.documentElement.removeAttribute("data-pending");
    return;
  }
  const body = document.body;
  if (!initial) {
    body.classList.add("is-swapping");
    await new Promise((r) => setTimeout(r, 120));
  }
  const y = window.scrollY;
  apply(lang);
  window.scrollTo(0, y);
  document.documentElement.removeAttribute("data-pending");
  body.classList.remove("is-swapping");
  if (!initial) {
    persist(lang);
    const live = document.getElementById("live-status");
    if (live) live.textContent = t("ui.langChanged");
  }
}

export async function initI18n() {
  capture(); // synchronous: English is read from the DOM before anything else changes it
  document.querySelectorAll("#lang-toggle [data-lang]").forEach((b) => {
    b.addEventListener("click", () => setLanguage(b.dataset.lang));
  });
  if (document.documentElement.lang === "id") {
    await setLanguage("id", { initial: true });
  }
}

