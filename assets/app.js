/* Signal Desk gallery: reads data/catalog.json and builds the page.
   All catalog text is written with textContent, never innerHTML. */
(function () {
  "use strict";

  var CATEGORY_ORDER = ["templates", "typography", "backgrounds", "elements", "audio"];
  var CATEGORY_LABEL = {
    templates: "Templates",
    typography: "Typography",
    backgrounds: "Backgrounds",
    elements: "Elements",
    audio: "Audio"
  };
  var TAG_LIMIT = 24;

  var state = { items: [], total: 0, q: "", category: "", theme: "", tag: "" };
  var catalog = null;
  var els = {};
  var io = null;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function cap(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }

  function categoryLabel(cat) {
    return CATEGORY_LABEL[cat] || cap(cat);
  }

  function themeLabel(t) {
    return String(t).split(/[-_\s]+/).map(cap).join(" ");
  }

  function formatSize(bytes) {
    if (bytes === null || bytes === undefined) return "";
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function formatSeconds(s) {
    if (s === null || s === undefined) return "";
    return (Math.round(s * 10) / 10) + " s";
  }

  function fileName(path) {
    var parts = String(path || "").split("/");
    return parts[parts.length - 1];
  }

  function pluralCount(n, word) {
    return n + " " + word + (n === 1 ? "" : "s");
  }

  /* ---------- filtering ---------- */

  function matches(item) {
    if (state.category && item.category !== state.category) return false;
    if (state.theme && (item.theme || "") !== state.theme) return false;
    if (state.tag && (item.tags || []).indexOf(state.tag) === -1) return false;
    if (state.q) {
      var hay = [
        item.name, item.variant, item.theme, item.category, item.ext,
        (item.tags || []).join(" ")
      ].join(" ").toLowerCase();
      var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      for (var i = 0; i < words.length; i++) {
        if (hay.indexOf(words[i]) === -1) return false;
      }
    }
    return true;
  }

  /* ---------- chips ---------- */

  function chipRow(container, label, options, current, onPick) {
    container.textContent = "";
    container.appendChild(el("span", "chip-label", label));
    options.forEach(function (opt) {
      var b = el("button", "chip", opt.label);
      b.type = "button";
      var on = opt.value === current;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", function () {
        onPick(on ? "" : opt.value);
      });
      container.appendChild(b);
    });
  }

  function countBy(items, keyFn) {
    var counts = {};
    items.forEach(function (item) {
      var keys = keyFn(item);
      keys.forEach(function (k) {
        if (!k) return;
        counts[k] = (counts[k] || 0) + 1;
      });
    });
    return counts;
  }

  function buildChips() {
    var all = { value: "", label: "All" };

    // Categories, in page order, then any new ones the catalog adds.
    var catCounts = countBy(state.items, function (i) { return [i.category]; });
    var cats = CATEGORY_ORDER.filter(function (c) { return catCounts[c]; });
    Object.keys(catCounts).forEach(function (c) {
      if (cats.indexOf(c) === -1) cats.push(c);
    });
    chipRow(
      els.catChips, "Type",
      [all].concat(cats.map(function (c) {
        return { value: c, label: categoryLabel(c) + " " + catCounts[c] };
      })),
      state.category,
      function (v) { state.category = v; chipsAndRender(); }
    );

    var themeCounts = countBy(state.items, function (i) { return [i.theme]; });
    var themes = Object.keys(themeCounts).sort();
    chipRow(
      els.themeChips, "Theme",
      [all].concat(themes.map(function (t) {
        return { value: t, label: themeLabel(t) };
      })),
      state.theme,
      function (v) { state.theme = v; chipsAndRender(); }
    );

    var tagCounts = countBy(state.items, function (i) { return i.tags || []; });
    var tags = Object.keys(tagCounts).sort(function (a, b) {
      return tagCounts[b] - tagCounts[a] || a.localeCompare(b);
    }).slice(0, TAG_LIMIT);
    if (state.tag && tags.indexOf(state.tag) === -1) tags.push(state.tag);
    chipRow(
      els.tagChips, "Tag",
      [all].concat(tags.map(function (t) {
        return { value: t, label: cap(t) };
      })),
      state.tag,
      function (v) { state.tag = v; chipsAndRender(); }
    );
  }

  function chipsAndRender() {
    buildChips();
    render();
  }

  /* ---------- video and audio playback ---------- */

  function updateHint(video) {
    var hint = video._hint;
    if (!hint) return;
    if (video.dataset.broken === "1") {
      hint.textContent = "Preview unavailable";
    } else {
      hint.textContent = video.paused ? "Paused" : "Playing";
    }
  }

  function setupObserver() {
    if (!("IntersectionObserver" in window)) return;
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        if (entry.isIntersecting) {
          if (!video.getAttribute("src") && video.dataset.src) {
            video.setAttribute("src", video.dataset.src);
          }
          if (video.dataset.hold !== "1") {
            var p = video.play();
            if (p && typeof p.catch === "function") {
              p.catch(function () { updateHint(video); });
            }
          }
        } else {
          video.pause();
        }
        updateHint(video);
      });
    }, { rootMargin: "150px 0px", threshold: 0.2 });
  }

  function videoCard(item) {
    var card = el("article", "card");
    card.setAttribute("data-category", item.category);

    var media = el("div", "media " + (item.has_alpha ? "is-alpha" : "is-full"));
    if (item.width && item.height) {
      media.style.aspectRatio = item.width + " / " + item.height;
    }

    var video = document.createElement("video");
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.preload = "none";
    video.setAttribute("aria-label", "Preview of " + item.name);
    video.dataset.src = item.src;
    video.addEventListener("error", function () {
      video.dataset.broken = "1";
      updateHint(video);
    });
    media.appendChild(video);

    var hint = el("span", "play-hint", "Paused");
    video._hint = hint;
    media.appendChild(hint);

    media.addEventListener("click", function () {
      if (video.dataset.broken === "1") return;
      if (video.paused) {
        video.dataset.hold = "0";
        var p = video.play();
        if (p && typeof p.catch === "function") p.catch(function () { updateHint(video); });
      } else {
        video.dataset.hold = "1";
        video.pause();
      }
      updateHint(video);
    });

    card.appendChild(media);

    var details = [];
    if (item.width && item.height) details.push(item.width + " x " + item.height);
    if (item.seconds !== undefined) details.push(formatSeconds(item.seconds));
    if (item.bytes) details.push(formatSize(item.bytes));
    card.appendChild(metaBlock(item, details.join(" · ")));

    if (io) io.observe(video);
    return card;
  }

  function audioCard(item) {
    var card = el("article", "card");
    card.setAttribute("data-category", item.category);

    var art = el("div", "media audio-art");
    var wave = el("div", "wave");
    wave.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 9; i++) wave.appendChild(document.createElement("span"));
    art.appendChild(wave);
    card.appendChild(art);

    var audio = document.createElement("audio");
    audio.controls = true;
    audio.preload = "none";
    audio.className = "audio-player";
    audio.setAttribute("aria-label", "Listen to " + item.name);
    audio.src = item.src;
    card.appendChild(audio);

    var details = [];
    if (item.seconds !== undefined) details.push(formatSeconds(item.seconds));
    if (item.sample_rate) details.push((item.sample_rate / 1000) + " kHz");
    if (item.channels) details.push(item.channels === 1 ? "mono" : "stereo");
    if (item.bytes) details.push(formatSize(item.bytes));
    card.appendChild(metaBlock(item, details.join(" · ")));
    return card;
  }

  function metaBlock(item, detailsText) {
    var meta = el("div", "meta");
    meta.appendChild(el("h3", null, item.name));
    if (item.variant) meta.appendChild(el("p", "variant", cap(item.variant)));
    if (detailsText) meta.appendChild(el("p", "details", detailsText));

    if (item.tags && item.tags.length) {
      var ul = el("ul", "tags");
      item.tags.forEach(function (t) { ul.appendChild(el("li", null, t)); });
      meta.appendChild(ul);
    }

    var row = el("div", "row");
    if (item.theme) row.appendChild(el("span", "theme-pill", themeLabel(item.theme)));
    var dl = el("a", "dl", "Download");
    dl.href = item.raw;
    dl.setAttribute("download", fileName(item.file));
    dl.setAttribute("aria-label", "Download " + item.name);
    row.appendChild(dl);
    meta.appendChild(row);
    return meta;
  }

  /* ---------- rendering ---------- */

  function orderedCategories(items) {
    var seen = {};
    items.forEach(function (i) { seen[i.category] = true; });
    var list = CATEGORY_ORDER.filter(function (c) { return seen[c]; });
    Object.keys(seen).forEach(function (c) {
      if (list.indexOf(c) === -1) list.push(c);
    });
    return list;
  }

  function render() {
    var shown = state.items.filter(matches);
    var totalByCat = countBy(state.items, function (i) { return [i.category]; });

    if (io) io.disconnect();
    els.sections.textContent = "";

    var groups = {};
    shown.forEach(function (item) {
      (groups[item.category] = groups[item.category] || []).push(item);
    });

    orderedCategories(state.items).forEach(function (cat) {
      var list = groups[cat];
      if (!list || !list.length) return;

      var sec = el("section", "section");
      sec.id = "sec-" + cat;
      var head = el("div", "section-head");
      head.appendChild(el("h2", null, categoryLabel(cat)));
      var countText = list.length === totalByCat[cat]
        ? pluralCount(list.length, "file")
        : list.length + " of " + totalByCat[cat];
      head.appendChild(el("span", "section-count", countText));
      sec.appendChild(head);

      var grid = el("div", "grid");
      list.forEach(function (item) {
        grid.appendChild(item.kind === "audio" ? audioCard(item) : videoCard(item));
      });
      sec.appendChild(grid);
      els.sections.appendChild(sec);
    });

    els.empty.classList.toggle("hidden", shown.length > 0);

    if (shown.length === state.total) {
      els.stats.textContent = pluralCount(state.total, "file") + " ready to watch, listen and download.";
    } else {
      els.stats.textContent = "Showing " + shown.length + " of " + state.total + " files.";
    }
  }

  function fillSource() {
    var parts = ["Built from the main branch of the repo"];
    var sha = String(catalog.source_commit || "").slice(0, 7);
    if (sha) parts.push("at commit " + sha);
    if (catalog.generated_utc) {
      parts.push("on " + String(catalog.generated_utc).replace("T", " ").replace("Z", " UTC"));
    }
    els.source.textContent = parts.join(" ") + ".";
  }

  function showLoadError() {
    els.stats.textContent = "The list did not load.";
    els.sections.textContent = "";
    els.sections.appendChild(el("p", "notice",
      "The list did not load. Reload the page in a moment, or open the repo on GitHub from the top bar."));
  }

  /* ---------- setup ---------- */

  function setupBackdrop() {
    var buttons = document.querySelectorAll("[data-bg-choice]");
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.addEventListener("click", function () {
        var choice = btn.getAttribute("data-bg-choice");
        document.body.setAttribute("data-bg", choice);
        Array.prototype.forEach.call(buttons, function (other) {
          other.setAttribute("aria-pressed", other === btn ? "true" : "false");
        });
      });
    });
  }

  function setupSearch() {
    els.q.addEventListener("input", function () {
      state.q = els.q.value.trim();
      render();
    });
    els.clear.addEventListener("click", function () {
      state.q = "";
      state.category = "";
      state.theme = "";
      state.tag = "";
      els.q.value = "";
      chipsAndRender();
    });
  }

  function init() {
    els.stats = document.getElementById("stats");
    els.sections = document.getElementById("sections");
    els.empty = document.getElementById("empty");
    els.clear = document.getElementById("clear");
    els.q = document.getElementById("q");
    els.catChips = document.getElementById("cat-chips");
    els.themeChips = document.getElementById("theme-chips");
    els.tagChips = document.getElementById("tag-chips");
    els.source = document.getElementById("source-line");

    setupBackdrop();
    setupSearch();
    setupObserver();

    fetch("data/catalog.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("catalog status " + res.status);
        return res.json();
      })
      .then(function (data) {
        catalog = data;
        state.items = Array.isArray(data.items) ? data.items : [];
        state.total = state.items.length;
        fillSource();
        chipsAndRender();
      })
      .catch(function () {
        showLoadError();
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
