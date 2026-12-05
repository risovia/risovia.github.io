// Apply the saved/system theme before CSS paints. No document data is stored.
(() => {
  const system = matchMedia("(prefers-color-scheme: dark)");
  let choice;
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") choice = saved;
  } catch {}
  function apply(theme, remember = false) {
    const dark = theme === "dark";
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#141d34" : "#f8f7f1");
    if (remember) {
      choice = theme;
      try {
        localStorage.setItem("theme", theme);
      } catch {}
    }
    document.dispatchEvent(new CustomEvent("risovia-theme-change"));
  }
  window.RisoviaTheme = { apply };
  apply(choice || (system.matches ? "dark" : "light"));
  system.addEventListener("change", (event) => {
    if (!choice) apply(event.matches ? "dark" : "light");
  });
})();
