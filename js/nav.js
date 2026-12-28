import { t } from "./i18n.js";

// Header state, mobile menu (focus trap, Esc), and scroll-spy.
export function initNav() {
  const header = document.getElementById("site-header");
  const list = document.getElementById("primary-nav");
  const btn = document.getElementById("menu-btn");
  if (!header || !list || !btn) return;

  const desktop = window.matchMedia("(min-width: 1100px)");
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
    list.inert = !desktop.matches && !open;
    document.querySelectorAll("main, footer, .skip-link").forEach((el) => {
      el.inert = open;
    });
  };
  const syncMode = () => {
    const inList = list.contains(document.activeElement);
    const onButton = document.activeElement === btn;
    setOpen(false);
    if (!desktop.matches && inList) btn.focus();
    if (desktop.matches && onButton) links[0].focus();
  };
  syncMode();
  desktop.addEventListener("change", syncMode);

  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    setOpen(open);
    if (open) {
      list.scrollTop = 0;
      links[0].focus({ preventScroll: true });
    }
  });
  header.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", () => {
      if (!desktop.matches) setOpen(false);
      const destination = document.querySelector(a.hash);
      if (destination) {
        destination.tabIndex = -1;
        destination.focus({ preventScroll: true });
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (btn.getAttribute("aria-expanded") !== "true") return;
    if (e.key === "Escape") {
      setOpen(false);
      btn.focus();
    } else if (e.key === "Tab") {
      const focusables = [...header.querySelectorAll("a, button")];
      const index = focusables.indexOf(document.activeElement);
      const step = e.shiftKey ? -1 : 1;
      e.preventDefault();
      focusables[(index + step + focusables.length) % focusables.length].focus();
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

