const progress = document.querySelector(".page-progress");
const reveals = document.querySelectorAll(".reveal");
const counters = document.querySelectorAll("[data-counter]");
const tabs = document.querySelectorAll(".case-tab");
const panels = document.querySelectorAll("[data-case-panel]");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const parallaxMedia = document.querySelectorAll(".parallax-media");

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const updateProgress = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progress?.style.setProperty("--progress", `${percent}%`);

  parallaxMedia.forEach((item, index) => {
    const rect = item.getBoundingClientRect();
    const distance = rect.top - window.innerHeight * 0.5;
    const lift = clamp(distance * -0.04, -22, 22) * (index === 0 ? 1 : -1);
    item.style.setProperty("--lift", `${lift}px`);
  });
};

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.target.dataset.done) return;
      entry.target.dataset.done = "true";
      const target = Number(entry.target.dataset.counter);
      const start = performance.now();
      const duration = 1000;

      const tick = (now) => {
        const progressValue = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - progressValue, 3);
        entry.target.textContent = Math.round(target * eased);
        if (progressValue < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    });
  },
  { threshold: 0.7 }
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
);

reveals.forEach((item) => revealObserver.observe(item));
counters.forEach((counter) => counterObserver.observe(counter));

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const key = tab.dataset.case;
    tabs.forEach((item) => item.classList.toggle("is-active", item === tab));
    panels.forEach((panel) => panel.classList.toggle("is-active", panel.dataset.casePanel === key));
  });
});

menuToggle?.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

siteNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    siteNav.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
window.addEventListener("load", () => {
  if (!location.hash) return;
  const target = document.querySelector(location.hash);
  if (!target) return;
  window.setTimeout(() => target.scrollIntoView({ behavior: "auto", block: "start" }), 240);
});
updateProgress();
