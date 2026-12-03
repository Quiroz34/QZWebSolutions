document.documentElement.classList.add("js");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-button");
const mobileNav = document.querySelector(".mobile-nav");
const progress = document.createElement("div");
progress.className = "scroll-progress";
progress.setAttribute("aria-hidden", "true");
document.body.prepend(progress);

function closeMenu() {
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", "Abrir menú");
  mobileNav?.classList.remove("open");
  document.body.classList.remove("menu-open");
}

menuButton?.addEventListener("click", () => {
  const willOpen = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(willOpen));
  menuButton.setAttribute(
    "aria-label",
    willOpen ? "Cerrar menú" : "Abrir menú",
  );
  mobileNav?.classList.toggle("open", willOpen);
  document.body.classList.toggle("menu-open", willOpen);
});

mobileNav
  ?.querySelectorAll("a")
  .forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

let scrollFrame = 0;
function updateScrollUI() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
  header?.classList.toggle("is-scrolled", window.scrollY > 18);
  scrollFrame = 0;
}
window.addEventListener(
  "scroll",
  () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollUI);
  },
  { passive: true },
);
updateScrollUI();

const revealTargets = document.querySelectorAll(
  [
    ".intro-grid > *",
    ".service-list article",
    ".work-heading > *",
    ".project",
    ".process-copy",
    ".process-steps li",
    ".plans-title > *",
    ".plan-grid article",
    ".proof-intro > *",
    ".proof-grid article",
    ".trust-strip span",
    ".assurance > div",
    ".assurance-grid article",
    ".faq-layout > *",
    ".faq-list details",
    ".contact-copy > *",
    ".contact-form",
  ].join(","),
);

revealTargets.forEach((element, index) => {
  element.classList.add("reveal-item");
  if (element.matches(".project, .plan-grid article, .contact-form"))
    element.classList.add("reveal-panel");
  else if (
    element.matches(
      ".service-list article, .process-steps li, .faq-list details",
    )
  )
    element.classList.add("reveal-line");
  else element.classList.add("reveal-copy");
  element.style.setProperty(
    "--reveal-delay",
    `${Math.min(index % 3, 2) * 90}ms`,
  );
  element.style.setProperty("--reveal-shift", index % 2 ? "34px" : "-34px");
});

if (reducedMotion || !("IntersectionObserver" in window)) {
  revealTargets.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
  );
  revealTargets.forEach((element) => revealObserver.observe(element));
}

function revealHashSection() {
  if (!window.location.hash) return;
  const target = document.querySelector(window.location.hash);
  target
    ?.querySelectorAll(".reveal-item")
    .forEach((element) => element.classList.add("is-visible"));
}
revealHashSection();
window.addEventListener("hashchange", revealHashSection);

const navLinks = [
  ...document.querySelectorAll(".desktop-nav a, .mobile-nav a"),
];
const trackedSections = [...document.querySelectorAll("main section[id]")];
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === `#${visible.target.id}`;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    },
    { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.6] },
  );
  trackedSections.forEach((section) => sectionObserver.observe(section));
}

document.querySelectorAll(".project img").forEach((image) => {
  const markLoaded = () => image.classList.add("is-loaded");
  if (image.complete) markLoaded();
  else image.addEventListener("load", markLoaded, { once: true });
});

if (!reducedMotion && matchMedia("(pointer:fine)").matches) {
  const hero = document.querySelector(".hero");
  hero?.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    hero.style.setProperty("--glow-x", `${x * 36}px`);
    hero.style.setProperty("--glow-y", `${y * 26}px`);
  });

  document.querySelectorAll(".project").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.setProperty("--media-x", `${x * -10}px`);
      card.style.setProperty("--media-y", `${y * -8}px`);
      card.style.setProperty("--card-light-x", `${(x + 0.5) * 100}%`);
      card.style.setProperty("--card-light-y", `${(y + 0.5) * 100}%`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--media-x", "0px");
      card.style.setProperty("--media-y", "0px");
    });
  });
}

document.querySelectorAll(".faq-list details").forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    document.querySelectorAll(".faq-list details[open]").forEach((openItem) => {
      if (openItem !== item) openItem.removeAttribute("open");
    });
  });
});

document.querySelectorAll("[data-plan]").forEach((link) =>
  link.addEventListener("click", () => {
    const select = document.querySelector("#project");
    const message = document.querySelector("#message");
    if (select) select.value = "Página web";
    if (message)
      message.value = `Me interesa el plan ${link.dataset.plan}. Quiero conocer los detalles.`;
  }),
);

const phoneInput = document.querySelector("#phone");
phoneInput?.addEventListener("input", () => {
  const digits = phoneInput.value.replace(/\D/g, "").slice(0, 10);
  phoneInput.value = digits
    .replace(/(\d{3})(\d{3})(\d{1,4})/, "$1 $2 $3")
    .trim();
  phoneInput.setCustomValidity(
    digits.length === 10 ? "" : "Escribe un número de WhatsApp de 10 dígitos.",
  );
});

document.querySelector("#contactForm")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formElement = event.currentTarget;
  const digits = String(new FormData(formElement).get("phone") || "").replace(
    /\D/g,
    "",
  );
  phoneInput?.setCustomValidity(
    digits.length === 10 ? "" : "Escribe un número de WhatsApp de 10 dígitos.",
  );
  if (!formElement.reportValidity()) return;

  const form = new FormData(formElement);
  const text = [
    "Hola QZ Web Solutions, quiero cotizar un proyecto.",
    "",
    `Nombre: ${form.get("name")}`,
    `WhatsApp: ${digits}`,
    `Negocio: ${form.get("business") || "No indicado"}`,
    `Proyecto: ${form.get("project")}`,
    `Inversión: ${form.get("budget") || "Por definir"}`,
    `Inicio: ${form.get("timeline") || "Por definir"}`,
    `Objetivo: ${form.get("message")}`,
  ].join("\n");
  window.open(
    `https://wa.me/527228964383?text=${encodeURIComponent(text)}`,
    "_blank",
    "noopener,noreferrer",
  );
});
