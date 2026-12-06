(function () {
  "use strict";

  var root = document.documentElement;
  var toggle = document.getElementById("theme-toggle");

  function getPreferredTheme() {
    try {
      var saved = localStorage.getItem("tcpraw_theme");
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {}
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (toggle) {
      var isDark = theme === "dark";
      toggle.setAttribute("aria-pressed", String(isDark));
      toggle.textContent = isDark ? "Light" : "Dark";
    }
  }

  applyTheme(getPreferredTheme());

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("tcpraw_theme", next);
      } catch (_) {}
    });
  }

  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var rows = Array.prototype.slice.call(document.querySelectorAll("#ledger-body tr"));
  var countEl = document.getElementById("record-count");

  function updateCount() {
    var visible = rows.filter(function (r) {
      return !r.classList.contains("is-hidden");
    }).length;
    if (countEl) {
      countEl.textContent = "Showing " + visible + (visible === 1 ? " public entry" : " public entries");
    }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-filter") || "all";
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      rows.forEach(function (row) {
        var cats = (row.getAttribute("data-cat") || "").split(/\s+/);
        var show = target === "all" || cats.indexOf(target) !== -1;
        row.classList.toggle("is-hidden", !show);
      });
      updateCount();
    });
  });

  updateCount();

  var copyBtns = Array.prototype.slice.call(document.querySelectorAll(".copy-btn"));
  copyBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-copy") || "";
      if (!val) return;
      var orig = btn.textContent;
      function done() {
        btn.textContent = "Copied";
        window.setTimeout(function () {
          btn.textContent = orig;
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(done, function () {
          btn.textContent = "Failed";
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = val;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          done();
        } catch (_) {
          btn.textContent = "Failed";
        }
        document.body.removeChild(ta);
      }
    });
  });
})();
