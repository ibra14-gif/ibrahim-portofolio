import { getLanguage, t } from "./i18n.js";

// Trusted mapping from server-validated source IDs to real in-page targets.
// Model output can never supply arbitrary URLs, HTML, or JavaScript.
const TRUSTED_SOURCES = {
  profile: { target: "#top", labelKey: "chat.src.profile" },
  about: { target: "#about", labelKey: "chat.src.about" },
  approach: { target: "#approach", labelKey: "chat.src.approach" },
  "exp-benedictech": { target: "#experience", labelKey: "chat.src.experience" },
  "exp-bakpia": { target: "#experience", labelKey: "chat.src.experience" },
  "exp-kalapa": { target: "#experience", labelKey: "chat.src.experience" },
  "work-overview": { target: "#work", labelKey: "chat.src.work" },
  "work-bpo": { target: "#bpo-ai-research", labelKey: "chat.src.bpo" },
  "work-benedictech": { target: "#benedictech", labelKey: "chat.src.benedictech" },
  "work-atlasplay": { target: "#atlasplay", labelKey: "chat.src.atlasplay" },
  "edu-upn": { target: "#credentials", labelKey: "chat.src.credentials" },
  "pd-forward": { target: "#credentials", labelKey: "chat.src.credentials" },
  awards: { target: "#credentials", labelKey: "chat.src.awards" },
  skills: { target: "#credentials", labelKey: "chat.src.skills" },
  contact: { target: "#contact", labelKey: "chat.src.contact" },
};

// Contextual starter suggestions grouped by visible section (keys resolved via i18n).
const SECTION_SUGGESTIONS = {
  default: ["chat.q.atlasplay", "chat.q.awards", "chat.q.contact"],
  about: ["chat.q.background", "chat.q.awards", "chat.q.contact"],
  approach: ["chat.q.approach", "chat.q.skills", "chat.q.bpo"],
  experience: ["chat.q.kalapa", "chat.q.benedictech", "chat.q.awards"],
  work: ["chat.q.compare", "chat.q.atlasplay", "chat.q.bpo"],
  credentials: ["chat.q.awards", "chat.q.education", "chat.q.forward"],
  contact: ["chat.q.contact", "chat.q.background", "chat.q.awards"],
};

// Synchronized with api/chat.js limits so long conversations never fail validation.
const MAX_USER_CHARS = 800;
const MAX_ASSISTANT_CHARS = 1500;
const MAX_HISTORY_PAIRS = 6; // up to 6 prior (user, assistant) pairs + latest user message = 13 max
const MAX_TOTAL_HISTORY_CHARS = 6000;

function trimForHistory(text, maxChars) {
  const clean = String(text || "").trim();
  if (clean.length <= maxChars) return clean;
  const slice = clean.slice(0, maxChars - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > maxChars * 0.7 ? slice.slice(0, lastSpace) : slice;
  return `${cut.trimEnd()}…`;
}

// Builds a bounded sliding window for the API without mutating visible UI history.
function buildHistoryWindow(allMessages) {
  if (!allMessages.length) return [];
  const lastIdx = allMessages.length - 1;
  const latest = {
    role: "user",
    content: trimForHistory(allMessages[lastIdx].content, MAX_USER_CHARS),
  };

  let usedChars = latest.content.length;
  const pairs = [];

  // Walk backwards to collect complete (user, assistant) pairs, skipping orphan user turns.
  let i = lastIdx - 1;
  let pairCount = 0;
  while (i >= 1 && pairCount < MAX_HISTORY_PAIRS) {
    const a = allMessages[i];
    const u = allMessages[i - 1];
    if (a?.role === "assistant" && u?.role === "user") {
      const userTurn = { role: "user", content: trimForHistory(u.content, MAX_USER_CHARS) };
      const assistantTurn = { role: "assistant", content: trimForHistory(a.content, MAX_ASSISTANT_CHARS) };
      const pairChars = userTurn.content.length + assistantTurn.content.length;
      if (userTurn.content && assistantTurn.content && usedChars + pairChars <= MAX_TOTAL_HISTORY_CHARS) {
        pairs.unshift(userTurn, assistantTurn);
        usedChars += pairChars;
        pairCount += 1;
      } else {
        // Stop once the oldest fitting pair no longer fits in the character budget.
        break;
      }
      i -= 2;
    } else {
      i -= 1;
    }
  }

  return [...pairs, latest];
}

function createTextParagraphs(text) {
  const frag = document.createDocumentFragment();
  const blocks = String(text || "")
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!blocks.length) {
    const p = document.createElement("p");
    p.textContent = String(text || "");
    frag.appendChild(p);
    return frag;
  }
  blocks.forEach((block) => {
    const lines = block.split("\n");
    const p = document.createElement("p");
    lines.forEach((line, idx) => {
      if (idx > 0) p.appendChild(document.createElement("br"));
      p.appendChild(document.createTextNode(line));
    });
    frag.appendChild(p);
  });
  return frag;
}

export function initChatbot() {
  const fab = document.getElementById("chat-fab");
  const panel = document.getElementById("chat-panel");
  const resetBtn = document.getElementById("chat-reset");
  const closeBtn = document.getElementById("chat-close");
  const messagesEl = document.getElementById("chat-messages");
  const suggestionsEl = document.getElementById("chat-suggestions");
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  const sendBtn = document.getElementById("chat-send");
  const cancelBtn = document.getElementById("chat-cancel");
  const live = document.getElementById("live-status");

  if (!fab || !panel || !resetBtn || !closeBtn || !messagesEl || !suggestionsEl || !form || !input || !sendBtn || !cancelBtn) {
    return;
  }

  const mobileQuery = window.matchMedia("(max-width: 639px)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // In-memory state only (never persisted to localStorage or server).
  let messages = []; // [{ role: "user"|"assistant", content: string, sources?: string[] }]
  let isOpen = false;
  let isLoading = false;
  let abortController = null;
  let activeSection = "default";
  let lastFailedPrompt = null;
  let errorState = null; // { key: string, retryable: boolean, showContact: boolean, retryAfter?: number }
  let loadingNode = null;

  function announce(msg) {
    if (live) live.textContent = msg;
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function syncViewportHeight() {
    if (!window.visualViewport) return;
    panel.style.setProperty("--chat-vh", `${Math.round(window.visualViewport.height)}px`);
  }

  function updateModalAttr() {
    panel.setAttribute("aria-modal", mobileQuery.matches && isOpen ? "true" : "false");
  }

  function navigateToTarget(selector) {
    const dest = document.querySelector(selector);
    if (!dest) return;
    closePanel({ restoreFocus: false });
    dest.tabIndex = -1;
    dest.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
    dest.focus({ preventScroll: true });
  }

  function renderSources(sourceIds) {
    const valid = [];
    const seenTargets = new Set();
    for (const id of sourceIds || []) {
      const mapping = TRUSTED_SOURCES[id];
      if (!mapping) continue;
      const dedupeKey = `${mapping.target}:${mapping.labelKey}`;
      if (seenTargets.has(dedupeKey)) continue;
      seenTargets.add(dedupeKey);
      valid.push(mapping);
    }
    if (!valid.length) return null;

    const wrap = document.createElement("div");
    wrap.className = "chat-sources";
    valid.forEach((mapping) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chat-source";
      btn.textContent = `${t(mapping.labelKey)} →`;
      btn.addEventListener("click", () => navigateToTarget(mapping.target));
      wrap.appendChild(btn);
    });
    return wrap;
  }

  function renderGreeting() {
    const wrap = document.createElement("div");
    wrap.className = "chat-msg chat-msg--assistant";
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    bubble.appendChild(createTextParagraphs(t("chat.greeting")));
    wrap.appendChild(bubble);
    messagesEl.appendChild(wrap);
  }

  function renderLoading() {
    const wrap = document.createElement("div");
    wrap.className = "chat-msg chat-msg--assistant";
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble chat-loading";
    const dots = document.createElement("span");
    dots.className = "chat-dots";
    dots.setAttribute("aria-hidden", "true");
    dots.appendChild(document.createElement("span"));
    dots.appendChild(document.createElement("span"));
    dots.appendChild(document.createElement("span"));
    const label = document.createElement("span");
    label.textContent = t("chat.thinking");
    bubble.appendChild(dots);
    bubble.appendChild(label);
    wrap.appendChild(bubble);
    messagesEl.appendChild(wrap);
    loadingNode = wrap;
  }

  function renderError() {
    if (!errorState) return;
    const wrap = document.createElement("div");
    wrap.className = "chat-msg chat-msg--assistant chat-msg--error";
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    let text = t(errorState.key);
    if (errorState.retryAfter) {
      text = text.replace("{seconds}", String(errorState.retryAfter));
    }
    bubble.appendChild(createTextParagraphs(text));
    wrap.appendChild(bubble);

    const actions = document.createElement("div");
    actions.className = "chat-inline-actions";
    if (errorState.retryable && lastFailedPrompt) {
      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "chat-action-btn";
      retryBtn.textContent = t("chat.retry");
      retryBtn.addEventListener("click", () => {
        if (!isLoading && lastFailedPrompt) sendMessage(lastFailedPrompt, { isRetry: true });
      });
      actions.appendChild(retryBtn);
    }
    if (errorState.showContact) {
      const contactBtn = document.createElement("button");
      contactBtn.type = "button";
      contactBtn.className = "chat-action-btn chat-action-btn--secondary";
      contactBtn.textContent = `${t("chat.src.contact")} →`;
      contactBtn.addEventListener("click", () => navigateToTarget("#contact"));
      actions.appendChild(contactBtn);
    }
    if (actions.childNodes.length) wrap.appendChild(actions);
    messagesEl.appendChild(wrap);
  }

  function renderMessages() {
    messagesEl.innerHTML = "";
    loadingNode = null;
    if (messages.length === 0) {
      renderGreeting();
    } else {
      messages.forEach((m) => {
        const wrap = document.createElement("div");
        wrap.className = `chat-msg chat-msg--${m.role}`;
        const bubble = document.createElement("div");
        bubble.className = "chat-bubble";
        bubble.appendChild(createTextParagraphs(m.content));
        wrap.appendChild(bubble);
        if (m.role === "assistant" && m.sources?.length) {
          const srcEl = renderSources(m.sources);
          if (srcEl) wrap.appendChild(srcEl);
        }
        messagesEl.appendChild(wrap);
      });
    }
    if (isLoading) renderLoading();
    if (errorState) renderError();
    scrollToBottom();
  }

  function renderSuggestions() {
    suggestionsEl.innerHTML = "";
    // Show starter chips only before an active conversation starts so they never disrupt chat.
    if (messages.length > 0 || isLoading) return;
    const keys = SECTION_SUGGESTIONS[activeSection] || SECTION_SUGGESTIONS.default;
    keys.forEach((key) => {
      const text = t(key);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chat-chip";
      const label = document.createElement("span");
      label.textContent = text;
      const arrow = document.createElement("span");
      arrow.className = "chat-chip__arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "↗";
      btn.appendChild(label);
      btn.appendChild(arrow);
      btn.addEventListener("click", () => sendMessage(text));
      suggestionsEl.appendChild(btn);
    });
  }

  function setLoading(loading) {
    isLoading = loading;
    input.disabled = loading;
    sendBtn.disabled = loading;
    sendBtn.hidden = loading;
    cancelBtn.hidden = !loading;
    renderSuggestions();
    renderMessages();
  }

  function autoResize() {
    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 112)}px`;
  }

  function openPanel() {
    if (isOpen) return;
    isOpen = true;
    panel.hidden = false;
    panel.classList.add("is-entering");
    fab.classList.add("is-hidden");
    fab.setAttribute("aria-expanded", "true");
    updateModalAttr();
    syncViewportHeight();
    renderMessages();
    renderSuggestions();
    requestAnimationFrame(() => {
      panel.classList.remove("is-entering");
      input.focus({ preventScroll: true });
    });
  }

  function closePanel({ restoreFocus = true } = {}) {
    if (!isOpen) return;
    isOpen = false;
    panel.hidden = true;
    fab.classList.remove("is-hidden");
    fab.setAttribute("aria-expanded", "false");
    updateModalAttr();
    if (restoreFocus) fab.focus({ preventScroll: true });
  }

  function resetConversation() {
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
    messages = [];
    lastFailedPrompt = null;
    errorState = null;
    isLoading = false;
    input.disabled = false;
    sendBtn.disabled = false;
    sendBtn.hidden = false;
    cancelBtn.hidden = true;
    input.value = "";
    autoResize();
    renderSuggestions();
    renderMessages();
    announce(t("chat.resetDone"));
    input.focus({ preventScroll: true });
  }

  async function sendMessage(rawText, { isRetry = false } = {}) {
    const text = String(rawText || "").trim().slice(0, MAX_USER_CHARS);
    if (!text || isLoading) return;

    errorState = null;
    if (!isRetry) {
      messages.push({ role: "user", content: text });
      input.value = "";
      autoResize();
    }
    lastFailedPrompt = text;
    abortController = new AbortController();
    setLoading(true);

    try {
      const payload = {
        messages: buildHistoryWindow(messages),
        lang: getLanguage(),
        section: activeSection === "default" ? "top" : activeSection,
      };

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: abortController.signal,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 503 || data.error === "assistant_unavailable") {
          errorState = { key: "chat.err.unavailable", retryable: false, showContact: true };
        } else if (res.status === 429 || data.error === "rate_limited") {
          errorState = {
            key: "chat.err.rateLimit",
            retryable: true,
            showContact: true,
            retryAfter: data.retryAfter || 60,
          };
        } else if (res.status === 504 || data.error === "timeout") {
          errorState = { key: "chat.err.timeout", retryable: true, showContact: true };
        } else {
          errorState = { key: "chat.err.generic", retryable: true, showContact: true };
        }
        return;
      }

      if (typeof data.answer !== "string" || !data.answer.trim()) {
        errorState = { key: "chat.err.generic", retryable: true, showContact: true };
        return;
      }

      lastFailedPrompt = null;
      messages.push({
        role: "assistant",
        content: data.answer.trim(),
        sources: Array.isArray(data.sources) ? data.sources : [],
      });
    } catch (err) {
      if (err?.name === "AbortError") {
        errorState = { key: "chat.err.cancelled", retryable: true, showContact: false };
      } else {
        errorState = { key: "chat.err.network", retryable: true, showContact: true };
      }
    } finally {
      abortController = null;
      setLoading(false);
      if (isOpen) input.focus({ preventScroll: true });
    }
  }

  // Event listeners
  fab.addEventListener("click", () => openPanel());
  closeBtn.addEventListener("click", () => closePanel({ restoreFocus: true }));
  resetBtn.addEventListener("click", () => resetConversation());

  cancelBtn.addEventListener("click", () => {
    if (abortController) abortController.abort();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    sendMessage(input.value);
  });

  input.addEventListener("input", autoResize);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input.value);
    }
  });

  // Escape closes and returns focus; Tab wraps inside the open dialog.
  document.addEventListener("keydown", (e) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closePanel({ restoreFocus: true });
      return;
    }
    if (e.key === "Tab") {
      const focusables = [...panel.querySelectorAll("button:not([disabled]):not([hidden]), textarea:not([disabled]), a[href]")].filter(
        (el) => el.offsetParent !== null
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Keep mobile menu and chat panel from overlapping
  const menuBtn = document.getElementById("menu-btn");
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      if (isOpen) closePanel({ restoreFocus: false });
    });
  }

  // Track visual viewport on mobile keyboard open/close
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewportHeight);
  }
  mobileQuery.addEventListener("change", updateModalAttr);

  // Sync dynamic widget labels and chips when site language toggles (preserving history!)
  document.addEventListener("languagechange:applied", () => {
    renderSuggestions();
    renderMessages();
  });

  // Update starter suggestions dynamically when browsing sections (only before chat begins)
  const observedIds = ["top", "about", "approach", "experience", "work", "credentials", "contact"];
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const next = entry.target.id === "top" ? "default" : entry.target.id;
          if (next === activeSection) return;
          activeSection = next;
          if (messages.length === 0 && !isLoading) renderSuggestions();
        });
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: 0 }
    );
    observedIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  // Initial local greeting & suggestions (no API call on load)
  renderSuggestions();
  renderMessages();
}
