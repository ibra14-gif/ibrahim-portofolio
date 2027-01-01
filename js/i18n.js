// Bilingual system: English lives in the HTML; Indonesian is loaded from data/id.json on demand.
// Elements use data-i18n="key" (text), data-i18n-html (markup), data-i18n-attr="attr:key;attr:key".

const UI_EN = {
  "ui.menu.open": "Open menu",
  "ui.menu.close": "Close menu",
  "ui.copy": "Copy email",
  "ui.copied": "Copied",
  "ui.langChanged": "Language changed to English",
  "chat.greeting": "Hi! I'm Ibrahim's AI assistant. Would you like to know about Ibrahim's work experience, skills, or selected work?",
  "chat.thinking": "Thinking…",
  "chat.retry": "Try again",
  "chat.resetDone": "Conversation cleared.",
  "chat.q.atlasplay": "How does AtlasPlay work?",
  "chat.q.awards": "What awards has he received?",
  "chat.q.contact": "How can I contact Ibrahim?",
  "chat.q.background": "What is Ibrahim's background?",
  "chat.q.approach": "How does Ibrahim approach problems?",
  "chat.q.skills": "What skills and tools does he use?",
  "chat.q.kalapa": "What did Ibrahim do at Kalapa Technology?",
  "chat.q.benedictech": "What is Ibrahim's role at Benedictech?",
  "chat.q.compare": "Compare AtlasPlay and the BPO research.",
  "chat.q.bpo": "Summarize the AI & BPO pricing research.",
  "chat.q.education": "Where does Ibrahim study?",
  "chat.q.forward": "Tell me about the Forward Program.",
  "chat.src.profile": "Profile",
  "chat.src.about": "About",
  "chat.src.approach": "Approach",
  "chat.src.experience": "Experience",
  "chat.src.work": "Selected Work",
  "chat.src.bpo": "AI & BPO Research",
  "chat.src.benedictech": "Benedictech",
  "chat.src.atlasplay": "AtlasPlay",
  "chat.src.credentials": "Credentials",
  "chat.src.awards": "Awards",
  "chat.src.skills": "Skills",
  "chat.src.contact": "Contact",
  "chat.err.unavailable": "The AI assistant is not currently available. Please reach out to Ibrahim directly via the Contact section.",
  "chat.err.rateLimit": "Too many requests right now. Please wait {seconds} seconds before trying again.",
  "chat.err.timeout": "The request took too long to respond. Please try again.",
  "chat.err.network": "Could not reach the assistant. Check your connection and try again.",
  "chat.err.cancelled": "Request cancelled.",
  "chat.err.generic": "Something went wrong while generating a reply. Please try again.",
};

const en = { ...UI_EN };
let dict = null;
let current = "en";

export const getLanguage = () => current;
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

