import { initI18n } from "./i18n.js";
import { initNav } from "./nav.js";
import { initReveal } from "./reveal.js";
import { initCopy } from "./copy.js";

initI18n(); // captures English synchronously, then loads Indonesian only if requested
initNav();
initReveal();
initCopy();

