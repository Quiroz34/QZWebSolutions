document.documentElement.classList.add("js");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const menuButton = document.querySelector(".menu-button");
const mobileNav = document.querySelector(".mobile-nav");
function closeMenu() {
  if (!menuButton || !mobileNav) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Abrir menú");
  mobileNav.classList.remove("open");
  document.body.classList.remove("menu-open");
}
menuButton?.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  if (open) {
    closeMenu();
  } else {
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Cerrar menú");
    mobileNav.classList.add("open");
    document.body.classList.add("menu-open");
  }
});
mobileNav
  ?.querySelectorAll("a")
  .forEach((a) => a.addEventListener("click", closeMenu));
addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeMenu();
    closeLightbox();
  }
});
const reveals = document.querySelectorAll(".reveal");
reveals.forEach((el, index) => {
  if (el.classList.contains("case"))
    el.classList.add(index % 2 ? "reveal-from-right" : "reveal-from-left");
});
if (reduced) {
  reveals.forEach((el) => el.classList.add("visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      }),
    { threshold: 0.08 },
  );
  reveals.forEach((el) => observer.observe(el));
}
document.querySelectorAll("[data-filter]").forEach((button) =>
  button.addEventListener("click", () => {
    document
      .querySelectorAll("[data-filter]")
      .forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    document
      .querySelectorAll(".case")
      .forEach((card) =>
        card.classList.toggle(
          "hidden",
          filter !== "all" && card.dataset.category !== filter,
        ),
      );
  }),
);
document.querySelectorAll(".gallery-wrap").forEach((gallery) => {
  const track = gallery.querySelector(".gallery-track");
  const items = [...track.children];
  const label = gallery.querySelector(".gallery-controls p");
  const originalLabel = label?.textContent || "";
  const updateCounter = () => {
    if (!label || !items.length) return;
    const current = items.reduce(
      (best, item, index) =>
        Math.abs(item.offsetLeft - track.scrollLeft) <
        Math.abs(items[best].offsetLeft - track.scrollLeft)
          ? index
          : best,
      0,
    );
    label.textContent = `${String(current + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")} · ${originalLabel.replace(/^\d+\s*\/\s*\d+\s*·\s*/, "")}`;
  };
  gallery
    .querySelector("[data-prev]")
    ?.addEventListener("click", () =>
      track.scrollBy({
        left: -track.clientWidth * 0.85,
        behavior: reduced ? "auto" : "smooth",
      }),
    );
  gallery
    .querySelector("[data-next]")
    ?.addEventListener("click", () =>
      track.scrollBy({
        left: track.clientWidth * 0.85,
        behavior: reduced ? "auto" : "smooth",
      }),
    );
  track.addEventListener("scroll", () => requestAnimationFrame(updateCounter), {
    passive: true,
  });
  updateCounter();
});
document.querySelectorAll(".gallery-item").forEach((item, index) => {
  const img = item.querySelector("img");
  const ready = () => {
    item.style.setProperty("--media-delay", `${Math.min(index % 4, 3) * 70}ms`);
    requestAnimationFrame(() => item.classList.add("is-ready"));
  };
  if (img?.complete) ready();
  else img?.addEventListener("load", ready, { once: true });
});
const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox?.querySelector("img");
const lightboxLabel = lightbox?.querySelector("[data-lightbox-label]");
function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}
document.querySelectorAll(".gallery-item img").forEach((img) =>
  img.addEventListener("click", () => {
    if (!lightbox) return;
    lightboxImage.src = img.src;
    lightboxImage.alt = img.alt;
    lightboxLabel.textContent = img.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    lightbox.querySelector(".lightbox-close").focus();
  }),
);
lightbox
  ?.querySelector(".lightbox-close")
  ?.addEventListener("click", closeLightbox);
lightbox?.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
const search = document.querySelector("#articleSearch");
let activeTopic = "all";
function filterArticles() {
  const term = search?.value.toLocaleLowerCase("es").trim() || "";
  let found = 0;
  document.querySelectorAll(".post-card").forEach((card) => {
    const matchesText = card.textContent.toLocaleLowerCase("es").includes(term);
    const matchesTopic =
      activeTopic === "all" || card.dataset.topic === activeTopic;
    const match = matchesText && matchesTopic;
    card.classList.toggle("hidden", !match);
    if (match) found++;
  });
  document.querySelector(".no-results")?.classList.toggle("show", found === 0);
}
search?.addEventListener("input", filterArticles);
document.querySelectorAll(".topic-filters [data-topic]").forEach((button) =>
  button.addEventListener("click", () => {
    activeTopic = button.dataset.topic;
    document
      .querySelectorAll(".topic-filters [data-topic]")
      .forEach((item) => item.classList.toggle("active", item === button));
    filterArticles();
  }),
);
