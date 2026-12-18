/* Mini Games — realistic palette switcher (Violet/Emerald/Sunset/Ocean,
   light/dark), shared by every game and remembered across pages. */
(function () {
  "use strict";
  var KEY = "mini-games-theme";
  var PALETTES = ["violet", "emerald", "sunset", "ocean"];
  var LABELS = { violet: "Violet", emerald: "Emerald", sunset: "Sunset", ocean: "Ocean" };
  var root = document.documentElement;

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { saved = {}; }
  var palette = PALETTES.indexOf(saved.palette) !== -1 ? saved.palette : "violet";
  var mode = saved.mode === "light" || saved.mode === "dark"
    ? saved.mode
    : (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");

  var file = (location.pathname.split("/").pop() || "index").replace(/\.html?$/i, "");
  root.setAttribute("data-game", file || "index");

  function apply(animate) {
    if (animate) {
      root.classList.add("rt-animating");
      clearTimeout(apply._t);
      apply._t = setTimeout(function () { root.classList.remove("rt-animating"); }, 680);
    }
    root.setAttribute("data-palette", palette);
    root.setAttribute("data-mode", mode);
    root.setAttribute("data-theme", mode); /* keep the library page in sync */
    try { localStorage.setItem(KEY, JSON.stringify({ palette: palette, mode: mode })); } catch (e) {}
    var bar = document.getElementById("rt-theme-bar");
    if (bar) {
      bar.querySelectorAll(".rt-dot").forEach(function (d) {
        d.setAttribute("aria-pressed", d.getAttribute("data-p") === palette ? "true" : "false");
      });
      var m = bar.querySelector(".rt-mode");
      if (m) {
        m.textContent = mode === "dark" ? "☀️" : "🌙";
        m.setAttribute("aria-label", mode === "dark" ? "Switch to light mode" : "Switch to dark mode");
        m.title = mode === "dark" ? "Light mode" : "Dark mode";
      }
    }
  }

  function build() {
    if (document.getElementById("rt-theme-bar")) return;
    var bar = document.createElement("div");
    bar.id = "rt-theme-bar";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Theme palette");
    PALETTES.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "rt-dot";
      b.setAttribute("data-p", p);
      b.title = LABELS[p] + " theme";
      b.setAttribute("aria-label", LABELS[p] + " theme");
      b.addEventListener("click", function () { palette = p; apply(true); });
      bar.appendChild(b);
    });
    var modeBtn = document.createElement("button");
    modeBtn.type = "button";
    modeBtn.className = "rt-mode";
    modeBtn.addEventListener("click", function () {
      mode = mode === "dark" ? "light" : "dark";
      apply(true);
    });
    bar.appendChild(modeBtn);
    document.body.appendChild(bar);
    apply(false);
  }

  /* Hide while pointer-locked / fullscreen so gameplay stays clean. */
  function lockState() {
    var locked = !!document.pointerLockElement || !!document.fullscreenElement;
    root.classList.toggle("rt-locked", locked);
  }
  document.addEventListener("pointerlockchange", lockState);
  document.addEventListener("fullscreenchange", lockState);

  apply(false);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
