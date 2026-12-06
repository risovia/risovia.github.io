const calmMotion = matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window) {
  function animateOnEntry(selector, className, threshold) {
    const observer = new IntersectionObserver((sections) => {
      sections.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (!calmMotion.matches) target.classList.add(className);
      });
    }, { threshold });
    document.querySelectorAll(selector).forEach((section) => observer.observe(section));
  }

  animateOnEntry("main > section:not(.hero), main .article-intro, main .guide-section", "section-entering", 0.12);
  animateOnEntry("[data-hero-motion]", "hero-flow-playing", 0.28);
  animateOnEntry("[data-story-beat]", "followup-beat-playing", 0.3);
  animateOnEntry("[data-illustration-beat]", "illustration-beat-playing", 0.35);
}

document.querySelectorAll("[data-hero-motion]").forEach((stage) => {
  const button = stage.querySelector("[data-replay-motion]");

  function setMotionPreference() {
    button.hidden = calmMotion.matches;
    if (calmMotion.matches) stage.classList.remove("hero-flow-playing");
  }

  setMotionPreference();
  calmMotion.addEventListener("change", setMotionPreference);
  button.addEventListener("click", () => {
    stage.classList.remove("hero-flow-playing");
    void stage.offsetWidth;
    stage.classList.add("hero-flow-playing");
  });
});

function openLinkedSource() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches(".case-source")) target.open = true;
}

openLinkedSource();
window.addEventListener("hashchange", openLinkedSource);
