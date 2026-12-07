(function () {
  "use strict";

  var catalog = Array.isArray(window.SOUNDBOARD_CATALOG)
    ? window.SOUNDBOARD_CATALOG
    : [];

  function normalize(value) {
    return String(value || "").trim().toLocaleLowerCase();
  }

  function soundUrl(sound) {
    return "/sounds/" + encodeURIComponent(sound.slug) + "/";
  }

  function sceneLabel(scene) {
    var labels = {
      discord: "Discord 语音",
      tiktok: "TikTok",
      streaming: "直播",
      editing: "剪辑",
      "classic-meme": "经典梗"
    };
    return labels[scene] || scene;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function createSoundCard(sound, index, label) {
    var tags = (sound.tags || []).slice(0, 3).map(function (tag) {
      return '<span class="sound-tag">#' + escapeHtml(tag) + "</span>";
    }).join("");

    return [
      '<article class="sound-card">',
      '<span class="sound-index">' + escapeHtml(label) + " " + String(index + 1).padStart(2, "0") + "</span>",
      '<h3><a href="' + escapeHtml(soundUrl(sound)) + '">' + escapeHtml(sound.name) + "</a></h3>",
      '<p>' + escapeHtml(sound.description) + "</p>",
      '<div class="sound-meta">' + tags + '<span class="sound-tag">' + escapeHtml(sound.durationSeconds) + " 秒</span></div>",
      '<a class="button button-secondary" href="' + escapeHtml(soundUrl(sound)) + '">查看并下载</a>',
      "</article>"
    ].join("");
  }

  function renderCollection(target, sounds, label) {
    if (!target) return;
    if (!sounds.length) {
      target.innerHTML = '<p class="search-empty">目录暂时没有符合条件的声音。</p>';
      return;
    }
    target.innerHTML = sounds.map(function (sound, index) {
      return createSoundCard(sound, index, label);
    }).join("");
  }

  function setupNavigation() {
    var toggle = document.querySelector(".nav-toggle");
    var navigation = document.getElementById("primary-navigation");
    if (!toggle || !navigation) return;

    function closeNavigation() {
      navigation.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
    }

    toggle.addEventListener("click", function () {
      var willOpen = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(willOpen));
      navigation.classList.toggle("is-open", willOpen);
      document.body.classList.toggle("nav-open", willOpen);
    });

    navigation.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNavigation();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNavigation();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 700) closeNavigation();
    });
  }

  function setupSearch() {
    var form = document.querySelector("[data-sound-search]");
    var input = document.getElementById("sound-search");
    var results = document.querySelector("[data-search-results]");
    if (!form || !input || !results) return;

    function findMatches(query) {
      var normalizedQuery = normalize(query);
      if (!normalizedQuery) return [];

      return catalog.filter(function (sound) {
        var searchable = [
          sound.name,
          sound.description,
          sound.memeContext,
          (sound.tags || []).join(" ")
        ].join(" ");
        return normalize(searchable).indexOf(normalizedQuery) !== -1;
      });
    }

    function showMatches(matches) {
      if (!matches.length) {
        results.innerHTML = '<p class="search-empty">没有找到匹配的声音。试试更短的名称或标签。</p>';
        return;
      }

      results.innerHTML = matches.map(function (sound) {
        return [
          '<a class="search-result" href="' + escapeHtml(soundUrl(sound)) + '">',
          '<span><strong>' + escapeHtml(sound.name) + '</strong><small>' + escapeHtml(sound.description) + "</small></span>",
          '<span aria-hidden="true">→</span>',
          "</a>"
        ].join("");
      }).join("");
    }

    input.addEventListener("input", function () {
      var query = input.value.trim();
      if (!query) {
        results.innerHTML = "";
        return;
      }
      showMatches(findMatches(query));
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var matches = findMatches(input.value);
      showMatches(matches);
      if (matches.length === 1) {
        window.location.assign(soundUrl(matches[0]));
      } else if (matches.length > 1) {
        var firstResult = results.querySelector("a");
        if (firstResult) firstResult.focus();
      }
    });
  }

  function fallbackCopy(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();

    try {
      document.execCommand("copy");
    } finally {
      document.body.removeChild(textarea);
    }
  }

  function setupCopyButtons() {
    document.querySelectorAll("[data-copy-url]").forEach(function (button) {
      button.addEventListener("click", function () {
        var explicitUrl = button.getAttribute("data-copy-url");
        var url = explicitUrl || button.getAttribute("data-share-url") || button.dataset.url || window.location.href;
        var originalText = button.textContent;

        function confirmCopy() {
          button.textContent = "已复制";
          window.setTimeout(function () {
            button.textContent = originalText;
          }, 1800);
        }

        function reportFailure() {
          button.textContent = "复制失败，请手动复制";
          window.setTimeout(function () {
            button.textContent = originalText;
          }, 2200);
        }

        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(url).then(confirmCopy).catch(function () {
            try {
              fallbackCopy(url);
              confirmCopy();
            } catch (error) {
              reportFailure();
            }
          });
          return;
        }

        try {
          fallbackCopy(url);
          confirmCopy();
        } catch (error) {
          reportFailure();
        }
      });
    });
  }

  function initialize() {
    setupNavigation();
    setupSearch();
    setupCopyButtons();

    renderCollection(
      document.querySelector("[data-trending-sounds]"),
      catalog.filter(function (sound) { return sound.editorialPick === true; }),
      "趋势"
    );
    renderCollection(
      document.querySelector("[data-new-sounds]"),
      catalog.filter(function (sound) { return sound.newThisWeek === true; }),
      "新增"
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
