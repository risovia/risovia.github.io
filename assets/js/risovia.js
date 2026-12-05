document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
  function sync() {
    const dark = document.documentElement.dataset.theme === "dark";
    button.setAttribute("aria-pressed", String(dark));
    button.setAttribute("aria-label", dark ? button.dataset.labelLight : button.dataset.labelDark);
  }

  button.hidden = false;
  sync();
  document.addEventListener("risovia-theme-change", sync);
  button.addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme === "dark";
    window.RisoviaTheme.apply(dark ? "light" : "dark", true);
  });
});
