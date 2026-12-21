import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./styles/main.css";

import { initHero } from "./hero";
import { initContactForm } from "./ui/contact-form";
import { initCounters, initTopicLinks, splitWords } from "./ui/effects";
import { initHeader } from "./ui/header";
import { initLangSwitch } from "./ui/lang-switch";

splitWords();
initHeader();
initHero();
initCounters();
initTopicLinks();
initContactForm();
initLangSwitch();

for (const el of document.querySelectorAll("[data-year]")) {
  el.textContent = String(new Date().getFullYear());
}
