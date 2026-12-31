const GITHUB = "https://github.com/SR-G";

export const DAEMON = `${GITHUB}/sleep-on-lan`;
export const COMPANION = `${GITHUB}/sleep-on-lan-companion`;
export const HOME_ASSISTANT = `${GITHUB}/sleep-on-lan-homeassistant`;
export const DAEMON_RELEASES = `${DAEMON}/releases/latest`;

// Path of a page or of a file of public/, with the "base" of astro.config.mjs
export const path = (name = "") => `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${name}`;

export const PROJECTS = [
  { name: "Daemon", href: path("daemon/") },
  { name: "Companion", href: path("companion/") },
  { name: "Home Assistant", href: path("home-assistant/") },
];

export const PAGES = [
  { name: "Reference", href: path("reference/") },
  { name: "HTTPS", href: path("https/") },
];

export const REPOSITORIES = [
  { name: "Daemon", href: DAEMON },
  { name: "Companion", href: COMPANION },
  { name: "Home Assistant", href: HOME_ASSISTANT },
];
