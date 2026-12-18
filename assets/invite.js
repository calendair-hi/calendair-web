// Invite landing: read ?code= and #from=, show the matching store badge(s).
// The display name lives only in the fragment, so it never reaches the host.
(function () {
  var PLAY =
    "https://play.google.com/store/apps/details?id=com.calendair.calendair_app";
  var isGerman =
    (document.documentElement.lang || "").toLowerCase().indexOf("de") === 0;

  var queryParams = new URLSearchParams(window.location.search);
  var fragmentParams = new URLSearchParams(
    (window.location.hash || "").replace(/^#/, "")
  );

  var code = (queryParams.get("code") || "").trim().toUpperCase();
  var from = (fragmentParams.get("from") || "").trim();

  var query = code ? "?code=" + encodeURIComponent(code) : "";
  var fromHash = from ? "#from=" + encodeURIComponent(from) : "";

  function prefersGerman() {
    var langs =
      Array.isArray(navigator.languages) && navigator.languages.length
        ? navigator.languages
        : [navigator.language || navigator.userLanguage || ""];
    for (var i = 0; i < langs.length; i++) {
      var lang = String(langs[i] || "").toLowerCase();
      if (/^de(?:[-_]|$)/.test(lang)) return true;
      if (/^en(?:[-_]|$)/.test(lang)) return false;
    }
    return false;
  }

  // Auto-redirect German-browser visitors from /invite/ to /de/invite/ unless they
  // explicitly switched to English (?lang=en). Uses URL only (no cookies/storage)
  // and keeps #from= in the fragment so the inviter name never reaches the host.
  var forcedLang = (queryParams.get("lang") || "").toLowerCase();
  if (!isGerman && forcedLang !== "en" && prefersGerman()) {
    window.location.replace("/de/invite/" + query + fromHash);
    return;
  }

  var APP_STORE = isGerman
    ? "https://apps.apple.com/de/app/id6755298945"
    : "https://apps.apple.com/app/id6755298945";

  var ok = document.getElementById("invite-ok");
  var missing = document.getElementById("invite-missing");
  var codeEl = document.getElementById("invite-code");
  var fromEl = document.getElementById("invite-from");

  if (code) {
    if (ok) ok.hidden = false;
    if (missing) missing.hidden = true;
    if (codeEl) codeEl.textContent = code;
    if (fromEl) {
      if (from) {
        var template =
          fromEl.getAttribute("data-from-template") ||
          "{from} wants to connect with you.";
        fromEl.textContent = template.replace("{from}", function () {
          return from;
        });
        fromEl.hidden = false;
      } else {
        fromEl.hidden = true;
      }
    }
  } else {
    if (ok) ok.hidden = true;
    if (missing) missing.hidden = false;
  }

  var ua = navigator.userAgent || "";
  var isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/.test(ua);

  document.querySelectorAll("[data-store]").forEach(function (el) {
    var store = el.getAttribute("data-store");
    if (store === "ios") {
      el.setAttribute("href", APP_STORE);
      el.hidden = isAndroid;
    } else if (store === "android") {
      el.setAttribute("href", PLAY);
      el.hidden = isIOS;
    }
  });

  // Language switch: rebuild with ?code= (and lang=en for the English target so
  // German browsers can still switch manually). Never write `from` into the href.
  document.querySelectorAll("[data-invite-path]").forEach(function (el) {
    if (el.classList.contains("is-active")) {
      el.addEventListener("click", function (e) {
        e.preventDefault();
      });
      return;
    }
    var path = el.getAttribute("data-invite-path");
    var switchQuery = query;
    if (path === "/invite/") {
      switchQuery = query ? query + "&lang=en" : "?lang=en";
    }
    el.setAttribute("href", path + switchQuery);
    if (!fromHash) return;
    el.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      window.location.assign(path + switchQuery + fromHash);
    });
  });
})();
