(()=> {
  "use strict";
  const key = "sky-learner-theme";
  const root = document.documentElement;
  const icons = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 14.2A8.7 8.7 0 0 1 9.8 3.2 8.8 8.8 0 1 0 20.8 14.2Z"></path></svg>'
  };

  let saved = "dark";
  try {
    saved = localStorage.getItem(key) || "dark";
  } catch (error) {}

  const apply = (theme) => {
    const selected = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", selected);

    const button = document.getElementById("sky-theme-toggle");
    if (button) {
      const nextIsLight = selected === "dark";
      button.innerHTML = (nextIsLight ? icons.sun : icons.moon) +
        '<span>' + (nextIsLight ? "Light mode" : "Dark mode") + '</span>';
      button.setAttribute("aria-label", nextIsLight ? "Switch to light theme" : "Switch to dark theme");
      button.setAttribute("aria-pressed", String(selected === "light"));
      button.setAttribute("title", nextIsLight ? "Switch to light theme" : "Switch to dark theme");
    }

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = selected === "dark" ? "#081426" : "#f4f6fa";
  };

  apply(saved);

  const addButton = () => {
    if (document.getElementById("sky-theme-toggle")) return;

    const button = document.createElement("button");
    button.id = "sky-theme-toggle";
    button.type = "button";
    button.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      try {
        localStorage.setItem(key, next);
      } catch (error) {}
    });

    document.body.appendChild(button);
    apply(root.getAttribute("data-theme") || "dark");
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addButton, { once: true });
  } else {
    addButton();
  }
})();
