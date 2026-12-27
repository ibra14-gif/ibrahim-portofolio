import { t } from "./i18n.js";

// Header state, mobile menu (focus trap, Esc), and scroll-spy.
export function initNav() {
  const header = document.getElementById("site-header");
  const list = document.getElementById("primary-nav");
  const btn = document.getElementById("menu-btn");
  if (!header || !list || !btn) return;

  const desktop = window.matchMedia("(min-width: 900px)");
  const links = Array.from(list.querySelectorAll(".nav__link"));

  // Scrolled background
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const setOpen = (open) => {
    list.classList.toggle("is-open", open);
    header.classList.toggle("is-menu-open", open);
    document.body.classList.toggle("menu-lock", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", t(open ? "ui.menu.close" : "ui.menu.open"));
    if (!desktop.matches) {
      // Hide the closed sheet from assistive tech and the tab order
      if (open) list.removeAttribute("inert");
      else list.setAttribute("inert", "");
    }
  };
  const syncMode = () => {
    if (desktop.matches) {
      list.removeAttribute("inert");
      setOpen(false);
      list.removeAttribute("inert");
    } else {
      list.setAttribute("inert", "");
    }
  };
  syncMode();
  desktop.addEventListener("change", syncMode);

  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    setOpen(open);
    if (open) links[0].focus();
  });
  links.forEach((a) => a.addEventListener("click", () => !desktop.matches && setOpen(false)));

  document.addEventListener("keydown", (e) => {
    if (btn.getAttribute("aria-expanded") !== "true") return;
    if (e.key === "Escape") {
      setOpen(false);
      btn.focus();
    } else if (e.key === "Tab") {
      const focusables = [btn, ...links, ...header.querySelectorAll(".lang__btn")];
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

  // Keep the label in sync after a language change
  document.addEventListener("languagechange:applied", () => {
    btn.setAttribute("aria-label", t(btn.getAttribute("aria-expanded") === "true" ? "ui.menu.close" : "ui.menu.open"));
  });

  // Scroll-spy
  const map = new Map();
  links.forEach((a) => {
    const id = a.getAttribute("href").slice(1);
    const sec = document.getElementById(id);
    if (sec) map.set(sec, a);
  });
  if ("IntersectionObserver" in window && map.size) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a) => a.removeAttribute("aria-current"));
          map.get(entry.target).setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    map.forEach((_, sec) => spy.observe(sec));
  }
}

