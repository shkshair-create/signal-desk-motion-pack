// Signal Desk gallery: loads the small index, then one list file per category.
// All catalog text is written with textContent, never innerHTML.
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
  var PAGE = 48;
  var NEAR = 900;

  var meta = null;
  var items = [];
  var catTotals = {};
  var state = { q: "", category: "", theme: "", tag: "" };
  var els = {};
  var pending = [];
  var activeCard = null;
  var activeIO = null;
  var scrollQueued = false;
  var canHover = !!(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);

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

  function encPath(path) {
    return String(path).split("/").map(encodeURIComponent).join("/");
  }

  /* The page plays the light copy in files/; the full original is only used when no copy exists. */
  function srcUrl(item) {
    return item.preview ? item.preview : rawUrl(item);
  }

  /* Downloads go to the full-quality original on its GitHub release when there is one. */
  function downloadUrl(item) {
    return item.download || rawUrl(item);
  }

  function rawUrl(item) {
    return "https://raw.githubusercontent.com/" + meta.owner + "/" + meta.repo + "/" + meta.source_branch + "/" + encPath(item.file);
  }

  /* ---------- filtering ---------- */

  function matches(item) {
    if (state.category && item.category !== state.category) return false;
    if (state.theme && (item.theme || "") !== state.theme) return false;
    if (state.tag && (item.tags || []).indexOf(state.tag) === -1) return false;
    if (state.q) {
      var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      for (var i = 0; i < words.length; i++) {
        if (item._hay.indexOf(words[i]) === -1) return false;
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

  function countBy(list, keyFn) {
    var counts = {};
    list.forEach(function (item) {
      keyFn(item).forEach(function (k) {
        if (!k) return;
        counts[k] = (counts[k] || 0) + 1;
      });
    });
    return counts;
  }

  function buildChips() {
    var all = { value: "", label: "All" };

    var cats = meta.categories.map(function (c) { return c.key; });
    chipRow(
      els.catChips, "Type",
      [all].concat(cats.filter(function (c) { return catTotals[c]; }).map(function (c) {
        return { value: c, label: categoryLabel(c) + " " + catTotals[c] };
      })),
      state.category,
      function (v) { state.category = v; chipsAndRender(); }
    );

    var themeCounts = countBy(items, function (i) { return [i.theme]; });
    var themes = Object.keys(themeCounts).sort();
    chipRow(
      els.themeChips, "Theme",
      [all].concat(themes.map(function (t) {
        return { value: t, label: themeLabel(t) };
      })),
      state.theme,
      function (v) { state.theme = v; chipsAndRender(); }
    );

    var tagCounts = countBy(items, function (i) { return i.tags || []; });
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

  /* ---------- preview playback (one at a time, only on tap or hover) ---------- */

  function setHint(card, text) {
    if (card._hint) card._hint.textContent = text;
  }

  function startPreview(card) {
    if (card._broken) return;
    if (activeCard && activeCard !== card) releasePreview(activeCard);
    activeCard = card;
    if (!card._video) {
      var video = document.createElement("video");
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "auto";
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      video.setAttribute("aria-label", "Preview of " + card._item.name);
      video.addEventListener("playing", function () {
        card._media.classList.add("is-live");
        setHint(card, "Playing");
      });
      video.addEventListener("pause", function () {
        if (card._video === video) setHint(card, "Paused");
      });
      video.addEventListener("error", function () {
        if (card._video !== video) return;
        card._broken = true;
        setHint(card, "Preview unavailable");
        releasePreview(card);
      });
      card._media.appendChild(video);
      card._video = video;
      video.src = srcUrl(card._item);
      observeActive(card);
    }
    var p = card._video.play();
    if (p && typeof p.catch === "function") {
      p.catch(function () { setHint(card, "Tap to play"); });
    }
  }

  function releasePreview(card) {
    var video = card._video;
    if (!video) return;
    card._video = null;
    card._media.classList.remove("is-live");
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.remove();
    if (activeCard === card) {
      activeCard = null;
      stopObserving();
    }
    card._held = false;
    setHint(card, card._broken ? "Preview unavailable" : "Tap to play");
  }

  function observeActive(card) {
    stopObserving();
    if (!("IntersectionObserver" in window)) return;
    activeIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting && activeCard === card) releasePreview(card);
      });
    }, { threshold: 0.05 });
    activeIO.observe(card._media);
  }

  function stopObserving() {
    if (activeIO) activeIO.disconnect();
    activeIO = null;
  }

  function togglePreview(card) {
    if (card._video && !card._video.paused) {
      card._video.pause();
      card._held = true;
      return;
    }
    card._held = true;
    startPreview(card);
  }

  /* ---------- cards ---------- */

  function posterFor(card, item, media) {
    if (item.thumb) {
      var img = document.createElement("img");
      img.className = "poster";
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.src = item.thumb;
      media.appendChild(img);
    } else {
      media.appendChild(el("div", "poster poster-empty"));
    }
  }

  function videoCard(item) {
    var card = el("article", "card");
    card.setAttribute("data-category", item.category);

    var media = el("div", "media " + (item.has_alpha ? "is-alpha" : "is-full"));
    media.setAttribute("role", "button");
    media.tabIndex = 0;
    media.setAttribute("aria-label", "Play preview of " + item.name);
    media.style.aspectRatio = (item.width && item.height) ? (item.width + " / " + item.height) : "9 / 16";
    posterFor(card, item, media);

    var hint = el("span", "play-hint", "Tap to play");
    media.appendChild(hint);

    card._item = item;
    card._media = media;
    card._hint = hint;

    media.addEventListener("click", function () {
      togglePreview(card);
    });
    media.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        togglePreview(card);
      }
    });
    if (canHover) {
      media.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "mouse" && !card._video) startPreview(card);
      });
      media.addEventListener("pointerleave", function (e) {
        if (e.pointerType === "mouse" && !card._held) releasePreview(card);
      });
    }

    card.appendChild(media);

    var details = [];
    if (item.width && item.height) details.push(item.width + " x " + item.height);
    if (item.seconds !== undefined) details.push(formatSeconds(item.seconds));
    if (item.bytes) details.push(formatSize(item.bytes));
    card.appendChild(metaBlock(item, details.join(" · ")));
    return card;
  }

  function audioCard(item) {
    var card = el("article", "card");
    card.setAttribute("data-category", item.category);

    var art = el("div", "media audio-art");
    if (item.thumb) {
      var img = document.createElement("img");
      img.className = "wave-img";
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      img.src = item.thumb;
      art.appendChild(img);
    } else {
      var wave = el("div", "wave");
      wave.setAttribute("aria-hidden", "true");
      for (var i = 0; i < 9; i++) wave.appendChild(document.createElement("span"));
      art.appendChild(wave);
    }
    card.appendChild(art);

    var audio = document.createElement("audio");
    audio.controls = true;
    audio.preload = "none";
    audio.className = "audio-player";
    audio.setAttribute("aria-label", "Listen to " + item.name);
    audio.src = srcUrl(item);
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
    var box = el("div", "meta");
    box.appendChild(el("h3", null, item.name));
    if (item.variant) box.appendChild(el("p", "variant", cap(item.variant)));
    if (detailsText) box.appendChild(el("p", "details", detailsText));

    if (item.tags && item.tags.length) {
      var ul = el("ul", "tags");
      item.tags.forEach(function (t) { ul.appendChild(el("li", null, t)); });
      box.appendChild(ul);
    }

    var row = el("div", "row");
    if (item.theme) row.appendChild(el("span", "theme-pill", themeLabel(item.theme)));
    var dl = el("a", "dl", "Download");
    dl.href = downloadUrl(item);
    dl.setAttribute("download", item.download_name || fileName(item.file));
    dl.setAttribute("aria-label", "Download " + item.name);
    row.appendChild(dl);
    box.appendChild(row);
    return box;
  }

  /* ---------- rendering in batches ---------- */

  function orderedCategories(list) {
    var seen = {};
    list.forEach(function (i) { seen[i.category] = true; });
    var out = CATEGORY_ORDER.filter(function (c) { return seen[c]; });
    Object.keys(seen).forEach(function (c) {
      if (out.indexOf(c) === -1) out.push(c);
    });
    return out;
  }

  function render() {
    var shown = items.filter(matches);

    releaseAll();
    els.sections.textContent = "";
    pending = [];

    var groups = {};
    shown.forEach(function (item) {
      (groups[item.category] = groups[item.category] || []).push(item);
    });

    orderedCategories(items).forEach(function (cat) {
      var list = groups[cat];
      if (!list || !list.length) return;

      var sec = el("section", "section");
      sec.id = "sec-" + cat;
      var head = el("div", "section-head");
      head.appendChild(el("h2", null, categoryLabel(cat)));
      var countText = list.length === catTotals[cat]
        ? pluralCount(list.length, "file")
        : list.length + " of " + catTotals[cat];
      head.appendChild(el("span", "section-count", countText));
      sec.appendChild(head);

      var grid = el("div", "grid");
      sec.appendChild(grid);
      els.sections.appendChild(sec);
      pending.push({ grid: grid, list: list, cursor: 0 });
    });

    els.empty.classList.toggle("hidden", shown.length > 0);
    if (shown.length === items.length) {
      els.stats.textContent = pluralCount(items.length, "file") + " ready to watch, listen and download.";
    } else {
      els.stats.textContent = "Showing " + shown.length + " of " + items.length + " files.";
    }

    renderMore(PAGE);
    fillToScreen();
  }

  function renderMore(n) {
    var added = 0;
    while (added < n && pending.length) {
      var b = pending[0];
      var take = Math.min(b.list.length - b.cursor, n - added);
      var frag = document.createDocumentFragment();
      for (var i = b.cursor; i < b.cursor + take; i++) {
        var item = b.list[i];
        frag.appendChild(item.kind === "audio" ? audioCard(item) : videoCard(item));
      }
      b.grid.appendChild(frag);
      b.cursor += take;
      added += take;
      if (b.cursor >= b.list.length) pending.shift();
    }
    els.more.classList.toggle("hidden", pending.length === 0);
  }

  function fillToScreen() {
    var guard = 0;
    while (pending.length && guard < 40) {
      var r = els.more.getBoundingClientRect();
      if (r.top > window.innerHeight + NEAR) break;
      renderMore(PAGE);
      guard++;
    }
  }

  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(function () {
      scrollQueued = false;
      if (pending.length) fillToScreen();
    });
  }

  function releaseAll() {
    if (activeCard) releasePreview(activeCard);
  }

  /* ---------- page text ---------- */

  function fillSource() {
    var parts = ["Built from the main branch of the repo"];
    var sha = String(meta.source_commit || "").slice(0, 7);
    if (sha) parts.push("at commit " + sha);
    if (meta.generated_utc) {
      parts.push("on " + String(meta.generated_utc).replace("T", " ").replace("Z", " UTC"));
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

  /* Light or dark page colours; dark is the brand default. The choice is remembered on this device only. */
  function applyTheme(theme) {
    var light = theme === "light";
    document.body.setAttribute("data-theme", light ? "light" : "dark");
    if (els.themeBtn) els.themeBtn.setAttribute("aria-pressed", light ? "true" : "false");
  }

  function setupTheme() {
    var saved = null;
    try { saved = window.localStorage.getItem("sd-theme"); } catch (e) { saved = null; }
    applyTheme(saved === "light" ? "light" : "dark");
    if (!els.themeBtn) return;
    els.themeBtn.addEventListener("click", function () {
      var next = document.body.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      try { window.localStorage.setItem("sd-theme", next); } catch (e) { /* private mode: the choice just lasts this visit */ }
    });
  }

  var searchTimer = null;
  function setupSearch() {
    els.q.addEventListener("input", function () {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(function () {
        state.q = els.q.value.trim();
        render();
      }, 120);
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

  function loadJson(url) {
    return fetch(url, { cache: "no-cache" }).then(function (res) {
      if (!res.ok) throw new Error("status " + res.status);
      return res.json();
    });
  }

  function init() {
    els.stats = document.getElementById("stats");
    els.sections = document.getElementById("sections");
    els.more = document.getElementById("more");
    els.moreBtn = document.getElementById("more-btn");
    els.empty = document.getElementById("empty");
    els.clear = document.getElementById("clear");
    els.q = document.getElementById("q");
    els.catChips = document.getElementById("cat-chips");
    els.themeChips = document.getElementById("theme-chips");
    els.tagChips = document.getElementById("tag-chips");
    els.source = document.getElementById("source-line");
    els.themeBtn = document.getElementById("theme-btn");
    els.heroTotal = document.getElementById("hero-total");
    els.heroCats = document.getElementById("hero-cats");

    setupTheme();
    setupBackdrop();
    setupSearch();
    els.moreBtn.addEventListener("click", function () { renderMore(PAGE); });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    loadJson("data/index.json")
      .then(function (index) {
        meta = index;
        return Promise.all(index.categories.map(function (c) {
          return loadJson(c.file).then(function (doc) {
            return (doc.items || []).map(function (it) {
              it.category = c.key;
              it._hay = [
                it.name, it.variant, it.theme, it.category, it.ext, (it.tags || []).join(" ")
              ].join(" ").toLowerCase();
              return it;
            });
          });
        }));
      })
      .then(function (lists) {
        items = [].concat.apply([], lists);
        catTotals = countBy(items, function (i) { return [i.category]; });
        els.heroTotal.textContent = Number(meta.total || items.length).toLocaleString("en-US");
        els.heroCats.textContent = String(meta.categories.length);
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
