(function () {
  "use strict";
  var REVIEWS = (window.REVIEWS || []).slice().sort(function (a, b) {
    return (b.date || "").localeCompare(a.date || "");
  });

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function stars(rating) {
    if (rating == null) return "";
    var full = Math.round(rating), out = "";
    for (var i = 1; i <= 5; i++) {
      out += i <= full ? "★" : '<span class="dim">★</span>';
    }
    return '<div class="stars-row" aria-label="' + rating + ' out of 5 stars">' + out + "</div>";
  }
  function fmtDate(d) {
    if (!d) return "";
    var p = d.split("-");
    var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return months[parseInt(p[1], 10) - 1] + " " + parseInt(p[2], 10) + ", " + p[0];
  }
  var PALETTES = [
    ["#4a2c6d", "#211531"], ["#3e7d74", "#173b36"], ["#8a4b6b", "#3d1e33"],
    ["#2c4a7c", "#16283f"], ["#7c5a2c", "#3a2a12"], ["#5b3a8a", "#2a1b45"],
    ["#94442e", "#40200f"], ["#33691e", "#1b3310"]
  ];
  function coverHTML(r, idx) {
    if (r.cover) {
      return '<div class="cover"><img loading="lazy" src="' + esc(r.cover) +
        '" alt="Cover of ' + esc(r.title) + '" onerror="this.parentNode.classList.add(\'noimg\');this.remove()"></div>';
    }
    var p = PALETTES[idx % PALETTES.length];
    return '<div class="cover" style="background:linear-gradient(150deg,' + p[0] + "," + p[1] + ')">' +
      '<div class="typo"><div class="orn">✦ ☾ ✦</div><div class="t">' + esc(r.title) + "</div>" +
      (r.author ? '<div class="a">' + esc(r.author) + "</div>" : "") + "</div></div>";
  }
  function sourceLinks(r) {
    var links = [];
    (r.sources || []).forEach(function (s) {
      if (s.platform === "instagram") return; // Jessica's Instagram is private; don't link her posts
      var label = s.platform === "goodreads" ? "Goodreads" : "Facebook";
      links.push('<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + label + " ↗</a>");
    });
    return links.join(" · ");
  }
  function cardHTML(r, idx) {
    var tags = (r.tags || []).map(function (t) {
      return '<span class="tag">' + esc(t) + "</span>";
    }).join("");
    var key = r.title + "|" + (r.date || "");
    var savedKeys = [];
    try { savedKeys = JSON.parse(localStorage.getItem("tbj-saved") || "[]"); } catch (e) {}
    var isSaved = savedKeys.indexOf(key) !== -1;
    return '<article class="card' + (r.rating === 5 ? " card--five" : "") + '" data-key="' + esc(key) + '">' + coverHTML(r, idx) +
      '<div class="body"><h3>' + esc(r.title) + "</h3>" +
      (r.author ? '<p class="author">by ' + esc(r.author) + "</p>" : "") +
      stars(r.rating) +
      (r.excerpt ? '<p class="excerpt">' + esc(r.excerpt) + "</p>" : '<p class="excerpt"></p>') +
      (tags ? '<div class="tags">' + tags + "</div>" : "") +
      '<div class="meta"><span>' + fmtDate(r.date) +
      (r.book_number ? ' · <span class="badge">Book #' + r.book_number + " of the year</span>" : "") +
      "</span><span>" + sourceLinks(r) + '</span></div>' +
      '<div class="card-actions"><button type="button" class="read-btn" data-read="' + esc(key) + '">Read review</button>' +
      '<button type="button" class="save-btn" data-save="' + esc(key) + '" aria-pressed="' + isSaved + '">' +
      (isSaved ? "Saved ✓" : "Save for later") + "</button></div></div></article>";
  }
  function renderInto(id, list) {
    var el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = list.length
      ? list.map(cardHTML).join("")
      : '<div class="empty">No reviews match — try a different search or filter. ✦</div>';
  }

  /* ---------- Home ---------- */
  if (document.getElementById("stat-reviews")) {
    var years = {};
    REVIEWS.forEach(function (r) { if (r.date) years[r.date.slice(0, 4)] = true; });
    var yearList = Object.keys(years).sort();
    var thisYear = String(new Date().getFullYear());
    var latestYear = yearList[yearList.length - 1] || thisYear;
    var booksLatestYear = REVIEWS.filter(function (r) {
      return r.date && r.date.slice(0, 4) === latestYear;
    }).length;
    var fiveStar = REVIEWS.filter(function (r) { return r.rating === 5; });
    document.getElementById("stat-reviews").textContent = REVIEWS.length;
    document.getElementById("stat-years").textContent =
      yearList.length ? (yearList[0] + "–" + latestYear) : "—";
    document.getElementById("stat-year-count").textContent = booksLatestYear;
    document.getElementById("stat-year-label").textContent = "books reviewed in " + latestYear;
    document.getElementById("stat-five").textContent = fiveStar.length;
    var yearLink = document.getElementById("stat-year-link");
    if (yearLink) yearLink.href = "reviews.html?year=" + latestYear;
    var savedEl = document.getElementById("stat-saved");
    if (savedEl) { try { savedEl.textContent = JSON.parse(localStorage.getItem("tbj-saved") || "[]").length; } catch (e) {} }
    renderInto("latest-grid", REVIEWS.slice(0, 4));
    renderInto("favorites-grid", fiveStar.slice(0, 4));

    var counts = {};
    REVIEWS.forEach(function (r) {
      if (r.date) counts[r.date.slice(0, 4)] = (counts[r.date.slice(0, 4)] || 0) + 1;
    });
    var max = Math.max.apply(null, Object.values(counts).concat([1]));
    var bars = document.getElementById("year-bars");
    if (bars) {
      bars.innerHTML = Object.keys(counts).sort().map(function (y) {
        return '<div class="yearbar"><span>' + y + '</span><div class="bar" style="width:' +
          Math.max(4, Math.round(counts[y] / max * 100)) + '%"></div><span class="n">' +
          counts[y] + "</span></div>";
      }).join("");
    }
  }

  /* ---------- Reviews page ---------- */
  var grid = document.getElementById("reviews-grid");
  if (grid) {
    var q = document.getElementById("f-search");
    var yearSel = document.getElementById("f-year");
    var ratingSel = document.getElementById("f-rating");
    var sortSel = document.getElementById("f-sort");
    var note = document.getElementById("results-note");
    var yearsSet = {};
    REVIEWS.forEach(function (r) { if (r.date) yearsSet[r.date.slice(0, 4)] = true; });
    Object.keys(yearsSet).sort().reverse().forEach(function (y) {
      var o = document.createElement("option");
      o.value = y; o.textContent = y; yearSel.appendChild(o);
    });
    var savedOnly = false;
    function apply() {
      var term = (q.value || "").toLowerCase().trim();
      var savedKeys = [];
      try { savedKeys = JSON.parse(localStorage.getItem("tbj-saved") || "[]"); } catch (e) {}
      var list = REVIEWS.filter(function (r) {
        if (yearSel.value && (!r.date || r.date.slice(0, 4) !== yearSel.value)) return false;
        if (ratingSel.value === "5" && r.rating !== 5) return false;
        if (ratingSel.value === "4plus" && !(r.rating >= 4)) return false;
        if (ratingSel.value === "rated" && r.rating == null) return false;
        if (savedOnly && savedKeys.indexOf(r.title + "|" + (r.date || "")) === -1) return false;
        if (term) {
          var hay = (r.title + " " + (r.author || "") + " " + (r.excerpt || "") +
            " " + (r.tags || []).join(" ")).toLowerCase();
          if (hay.indexOf(term) === -1) return false;
        }
        return true;
      });
      var mode = sortSel.value;
      list.sort(function (a, b) {
        if (mode === "oldest") return (a.date || "").localeCompare(b.date || "");
        if (mode === "rating") return (b.rating || 0) - (a.rating || 0) ||
          (b.date || "").localeCompare(a.date || "");
        if (mode === "title") return a.title.localeCompare(b.title);
        return (b.date || "").localeCompare(a.date || "");
      });
      renderInto("reviews-grid", list);
      window.__tbjList = list.map(function (r) { return r.title + "|" + (r.date || ""); });
      grid.classList.toggle("gold-shelf", ratingSel.value === "5");
      note.textContent = savedOnly && !list.length
        ? "Nothing saved yet — tap “Save for later” on any book and it will wait for you here, in this browser."
        : "Showing " + list.length + " of " + REVIEWS.length + " reviews";
    }
    [q, yearSel, ratingSel, sortSel].forEach(function (el) {
      el.addEventListener("input", apply);
      el.addEventListener("change", apply);
    });
    var params = new URLSearchParams(location.search);
    if (params.get("rating")) ratingSel.value = params.get("rating");
    if (params.get("year")) yearSel.value = params.get("year");
    if (params.get("q")) q.value = params.get("q");
    var savedToggle = document.getElementById("saved-toggle");
    function syncSavedToggle() {
      var n = 0;
      try { n = JSON.parse(localStorage.getItem("tbj-saved") || "[]").length; } catch (e) {}
      var c = document.getElementById("saved-count");
      if (c) c.textContent = n;
      if (savedToggle) savedToggle.setAttribute("aria-pressed", String(savedOnly));
    }
    if (savedToggle) savedToggle.addEventListener("click", function () {
      savedOnly = !savedOnly; syncSavedToggle(); apply();
    });
    window.__tbjSyncSaved = function () { syncSavedToggle(); if (savedOnly) apply(); };
    if (params.get("saved")) savedOnly = true;
    var clearBtn = document.getElementById("clear-filters");
    if (clearBtn) clearBtn.addEventListener("click", function () {
      q.value = ""; yearSel.value = ""; ratingSel.value = ""; sortSel.value = "newest";
      savedOnly = false; syncSavedToggle(); apply(); q.focus();
    });
    syncSavedToggle();
    apply();
  }

  /* ---------- Starfield ---------- */
  document.querySelectorAll(".stars").forEach(function (box) {
    for (var i = 0; i < 70; i++) {
      var s = document.createElement("i");
      var size = Math.random() * 2.2 + 1;
      s.style.width = s.style.height = size + "px";
      s.style.left = Math.random() * 100 + "%";
      s.style.top = Math.random() * 100 + "%";
      s.style.animationDelay = (Math.random() * 3.4) + "s";
      box.appendChild(s);
    }
  });
})();

/* ============================================================
   Preview v2 features (local preview only — not published).
   Boutique bookstore × illustrated reading journal.
   Data rule: ONLY real reviews/ratings/excerpts/covers from
   data/reviews.js. Nothing here invents a book, rating,
   genre, mood, trope, or statistic. Features without data
   (e.g. currently-reading) are omitted, not faked.
   ============================================================ */
(function () {
  "use strict";
  var REVIEWS = window.REVIEWS || [];
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function coverHTML(r) {
    if (r.cover) return '<div class="cover"><img loading="lazy" src="' + esc(r.cover) +
      '" alt="Cover of ' + esc(r.title) + '" onerror="this.remove()"></div>';
    return '<div class="cover"><div class="typo"><div class="orn">✦ ☾ ✦</div>' +
      '<div class="t">' + esc(r.title) + '</div>' +
      (r.author ? '<div class="a">' + esc(r.author) + "</div>" : "") + "</div></div>";
  }
  function starsHTML(rating) {
    if (rating == null) return "";
    var out = "";
    for (var i = 1; i <= 5; i++) out += i <= Math.round(rating) ? "★" : '<span class="dim">★</span>';
    return '<div class="stars-row" aria-label="' + rating + ' out of 5 stars">' + out + "</div>";
  }

  /* ---------- Jessica's Pick (real five-star review) ---------- */
  var pickEl = document.getElementById("pick-card");
  if (pickEl) {
    var pick = REVIEWS.filter(function (r) {
      return r.title === "What Kind of Paradise" && r.rating === 5;
    })[0] || REVIEWS.filter(function (r) { return r.rating === 5; })[0];
    if (pick) {
      pickEl.innerHTML =
        '<span class="pick-label">Jessica\'s pick ✦</span>' +
        '<div class="feature-inner"><div class="feature-cover">' + coverHTML(pick) + "</div>" +
        '<div class="feature-body"><h3>' + esc(pick.title) + "</h3>" +
        (pick.author ? '<p class="author">by ' + esc(pick.author) + "</p>" : "") +
        starsHTML(pick.rating) +
        (pick.excerpt ? '<p class="excerpt">“' + esc(pick.excerpt) + '”</p>' : "") +
        '<p class="reading-note">from the five-star shelf</p>' +
        "</div></div>";
    }
  }

  /* ---------- Modal (Surprise Me + dedication) ---------- */
  var backdrop = document.getElementById("modal-backdrop");
  var modalBody = document.getElementById("modal-body");
  var lastFocus = null;
  function openModal(html) {
    if (!backdrop) return;
    lastFocus = document.activeElement;
    modalBody.innerHTML = html;
    backdrop.hidden = false;
    document.getElementById("modal-close").focus();
  }
  function closeModal() {
    if (!backdrop) return;
    backdrop.hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  if (backdrop) {
    document.getElementById("modal-close").addEventListener("click", closeModal);
    backdrop.addEventListener("click", function (e) { if (e.target === backdrop) closeModal(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !backdrop.hidden) closeModal();
    });
  }

  /* ---------- Surprise Me: random REAL five-star review ---------- */
  function surprise() {
    var five = REVIEWS.filter(function (r) { return r.rating === 5; });
    if (!five.length) return;
    var r = five[Math.floor(Math.random() * five.length)];
    openModal(
      '<span class="pick-label">the shelf has spoken ✦</span>' +
      '<div class="feature-inner"><div class="feature-cover">' + coverHTML(r) + "</div>" +
      '<div class="feature-body"><h2 id="modal-title">' + esc(r.title) + "</h2>" +
      (r.author ? '<p class="author">by ' + esc(r.author) + "</p>" : "") +
      starsHTML(r.rating) +
      "</div></div>" +
      (r.excerpt ? '<p class="excerpt modal-excerpt">“' + esc(r.excerpt) + '”</p>' : "") +
      '<p class="surprise-again"><button class="btn plum" id="surprise-again" type="button">✦ Another one</button></p>'
    );
    var again = document.getElementById("surprise-again");
    if (again) again.addEventListener("click", surprise);
  }
  ["surprise-btn", "surprise-btn-2"].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener("click", surprise);
  });

  /* ---------- Hidden Christmas dedication ---------- */
  var star = document.getElementById("dedication-star");
  if (star) {
    star.addEventListener("click", function () {
      openModal(
        '<span class="pick-label">you found the star ✦</span>' +
        '<h2 id="modal-title">For Jessica</h2>' +
        '<div class="dedication-text">' +
        "<p>For more than ten years you've been doing this — reading a book, thinking hard about it, and telling the truth about what you found. You never waited for permission, and you never needed a bigger platform to make it count.</p>" +
        "<p>This site is just me gathering up what was already there, so you can see it the way I do: a real body of work, by a real reviewer — and, one day soon, an author.</p>" +
        "<p>Keep going. I'll be on the next shelf over, cheering.</p></div>" +
        '<p class="dedication-sign">— Carlos</p>' +
        '<p class="dedication-date">Christmas 2026</p>'
      );
    });
  }

  /* ---------- Shooting stars (skipped for reduced motion) ---------- */
  var hero = document.querySelector(".hero");
  if (hero && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (var i = 0; i < 3; i++) {
      var s = document.createElement("span");
      s.className = "shooting-star";
      s.setAttribute("aria-hidden", "true");
      s.style.left = (55 + i * 14) + "%";
      s.style.top = (8 + i * 16) + "%";
      s.style.animationDelay = (i * 2.7) + "s";
      hero.appendChild(s);
    }
  }

  /* ---------- Reviews: grid / shelf toggle ---------- */
  var grid = document.getElementById("reviews-grid");
  var btnGrid = document.getElementById("view-grid");
  var btnShelf = document.getElementById("view-shelf");
  if (grid && btnGrid && btnShelf) {
    function setView(shelf) {
      grid.classList.toggle("shelf", shelf);
      btnGrid.setAttribute("aria-pressed", String(!shelf));
      btnShelf.setAttribute("aria-pressed", String(shelf));
      try { localStorage.setItem("tbj-view", shelf ? "shelf" : "grid"); } catch (e) {}
    }
    btnGrid.addEventListener("click", function () { setView(false); });
    btnShelf.addEventListener("click", function () { setView(true); });
    var saved = null;
    try { saved = localStorage.getItem("tbj-view"); } catch (e) {}
    setView(saved !== "grid");
  }
})();

/* Preview v2: reading-journal stats, computed from real archive data.
   Ratings average covers rated reviews only (58 of 125 state no rating
   and are excluded, never estimated). */
(function () {
  "use strict";
  var el = document.getElementById("journal-stats");
  if (!el) return;
  var REVIEWS = window.REVIEWS || [];
  var rated = REVIEWS.filter(function (r) { return r.rating != null; });
  var five = REVIEWS.filter(function (r) { return r.rating === 5; });
  var avg = rated.length
    ? (rated.reduce(function (a, r) { return a + r.rating; }, 0) / rated.length) : null;
  var authorCounts = {};
  REVIEWS.forEach(function (r) { if (r.author) authorCounts[r.author] = (authorCounts[r.author] || 0) + 1; });
  var topAuthor = Object.keys(authorCounts).sort(function (a, b) {
    return authorCounts[b] - authorCounts[a];
  })[0];
  function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
  var cards = [
    { num: REVIEWS.length, lbl: "reviews gathered in this archive", hand: "and counting…" },
    { num: avg ? avg.toFixed(2) + " ★" : "—",
      lbl: "average across the " + rated.length + " reviews that state a rating", hand: "honest, not inflated" },
    { num: five.length, lbl: "five-star favorites on the shelf", hand: "the rare ones ✦" }
  ];
  if (topAuthor && authorCounts[topAuthor] > 1) {
    cards.push({ num: authorCounts[topAuthor] + "×",
      lbl: "reviews of " + topAuthor + " — the most-reviewed author here", hand: "a shelf of her own" });
  }
  el.innerHTML = cards.map(function (c) {
    return '<div class="journal-stat"><div class="num">' + esc(c.num) + '</div>' +
      '<div class="lbl">' + esc(c.lbl) + '</div><div class="hand">' + esc(c.hand) + "</div></div>";
  }).join("");
  var bars = document.getElementById("rating-bars");
  if (bars && rated.length) {
    var dist = {};
    rated.forEach(function (r) { dist[r.rating] = (dist[r.rating] || 0) + 1; });
    var max = Math.max.apply(null, Object.values(dist));
    bars.innerHTML = Object.keys(dist).sort(function (a, b) { return b - a; }).map(function (k) {
      return '<div class="ratingbar"><span>' + k + ' ★</span><div class="bar" style="width:' +
        Math.max(4, Math.round(dist[k] / max * 100)) + '%"></div><span class="n">' + dist[k] + "</span></div>";
    }).join("");
  }
})();

/* Mobile hamburger menu */
(function(){
  var btn=document.querySelector(".nav-toggle"), nav=document.getElementById("main-nav");
  if(!btn||!nav) return;
  btn.addEventListener("click",function(){
    var open=nav.classList.toggle("open");
    btn.setAttribute("aria-expanded",open);
    btn.setAttribute("aria-label",open?"Close menu":"Open menu");
    btn.textContent=open?"✕":"☰";
  });
  nav.addEventListener("click",function(e){
    if(e.target.tagName==="A"){nav.classList.remove("open");btn.setAttribute("aria-expanded","false");btn.textContent="☰";}
  });
})();

/* ============================================================
   Approved design ideas 2026-12-26: 01-17, 19-24.
   18 (seasonal touches / season picker) was declined — moonlight only.
   Real data only. Mood labels (22) and pairings (23) are Jessica's
   choices and are intentionally empty until she supplies them.
   ============================================================ */
(function () {
  "use strict";
  var REVIEWS = (window.REVIEWS || []).slice().sort(function (a, b) {
    return (b.date || "").localeCompare(a.date || "");
  });
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function keyOf(r) { return r.title + "|" + (r.date || ""); }
  function byKey(k) {
    for (var i = 0; i < REVIEWS.length; i++) if (keyOf(REVIEWS[i]) === k) return REVIEWS[i];
    return null;
  }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* 03 text size (four sizes, remembered) + 04 night reading (remembered) */
  var sizeBtns = document.querySelectorAll(".text-size button");
  function setTextSize(n) {
    document.documentElement.setAttribute("data-text-size", n);
    sizeBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-text-size") === String(n)));
    });
    store("tbj-text-size", String(n));
  }
  sizeBtns.forEach(function (b) {
    b.addEventListener("click", function () { setTextSize(b.getAttribute("data-text-size")); });
  });
  setTextSize(read("tbj-text-size") || "2");
  var nightBtn = document.getElementById("night-toggle");
  function setNight(on) {
    document.body.classList.toggle("night", on);
    if (nightBtn) {
      nightBtn.setAttribute("aria-pressed", String(on));
      nightBtn.textContent = on ? "☀ Day" : "☾ Night";
    }
    store("tbj-night", on ? "1" : "0");
  }
  if (nightBtn) nightBtn.addEventListener("click", function () {
    setNight(!document.body.classList.contains("night"));
  });
  setNight(read("tbj-night") === "1");

  /* 21 save for later (this browser only) */
  function savedKeys() {
    try { return JSON.parse(read("tbj-saved") || "[]"); } catch (e) { return []; }
  }
  function toggleSaved(k) {
    var list = savedKeys(), i = list.indexOf(k);
    if (i === -1) list.push(k); else list.splice(i, 1);
    store("tbj-saved", JSON.stringify(list));
    document.querySelectorAll("[data-save]").forEach(function (b) {
      if (b.getAttribute("data-save") === k) {
        var on = list.indexOf(k) !== -1;
        b.setAttribute("aria-pressed", String(on));
        b.textContent = on ? "Saved ✓" : "Save for later";
      }
    });
    var stat = document.getElementById("stat-saved");
    if (stat) stat.textContent = list.length;
    if (window.__tbjSyncSaved) window.__tbjSyncSaved();
  }

  /* 22 mood labels + 23 pairings: Jessica's choices, empty until she supplies them.
     Structure only — nothing invented is ever rendered from these. */
  var MOOD_LABELS = {};   /* key -> [labels Jessica chose] */
  var PAIRINGS = {};      /* key -> key of book Jessica paired */
  var moodList = document.getElementById("mood-list");
  if (moodList) {
    var moods = {};
    Object.keys(MOOD_LABELS).forEach(function (k) {
      MOOD_LABELS[k].forEach(function (m) { moods[m] = true; });
    });
    moodList.innerHTML = Object.keys(moods).sort().map(function (m) {
      return '<a class="tag" href="reviews.html?mood=' + encodeURIComponent(m) + '">' + esc(m) + "</a>";
    }).join(" ");
  }

  /* Review modal with 06 Prev/Next through the reader's current list */
  var backdrop = document.getElementById("modal-backdrop");
  var modalBody = document.getElementById("modal-body");
  var lastFocus = null;
  function openModal(html) {
    if (!backdrop) return;
    lastFocus = document.activeElement;
    modalBody.innerHTML = html;
    backdrop.hidden = false;
    document.getElementById("modal-close").focus();
  }
  function closeModal() {
    if (!backdrop) return;
    backdrop.hidden = true;
    if (lastFocus) lastFocus.focus();
  }
  if (backdrop) {
    document.getElementById("modal-close").addEventListener("click", closeModal);
    backdrop.addEventListener("click", function (e) { if (e.target === backdrop) closeModal(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !backdrop.hidden) closeModal();
    });
  }
  function coverHTML(r) {
    if (r.cover) return '<div class="cover"><img loading="lazy" src="' + esc(r.cover) +
      '" alt="Cover of ' + esc(r.title) + '" onerror="this.remove()"></div>';
    return '<div class="cover"><div class="typo"><div class="orn">✦ ☾ ✦</div>' +
      '<div class="t">' + esc(r.title) + "</div>" +
      (r.author ? '<div class="a">' + esc(r.author) + "</div>" : "") + "</div></div>";
  }
  function starsHTML(rating) {
    if (rating == null) return "";
    var out = "";
    for (var i = 1; i <= 5; i++) out += i <= Math.round(rating) ? "★" : '<span class="dim">★</span>';
    return '<div class="stars-row" aria-label="' + rating + ' out of 5 stars">' + out + "</div>";
  }
  function fmtDate(d) {
    if (!d) return "";
    var p = d.split("-");
    var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return months[parseInt(p[1], 10) - 1] + " " + parseInt(p[2], 10) + ", " + p[0];
  }
  function openReview(k, list) {
    var r = byKey(k);
    if (!r) return;
    list = (list && list.length) ? list : REVIEWS.map(keyOf);
    var idx = list.indexOf(k);
    if (idx === -1) { list = REVIEWS.map(keyOf); idx = list.indexOf(k); }
    var isSaved = savedKeys().indexOf(k) !== -1;
    var paired = PAIRINGS[k] ? byKey(PAIRINGS[k]) : null;
    var moods = MOOD_LABELS[k] || [];
    openModal(
      '<span class="pick-label">from Jessica\'s journal ✦</span>' +
      '<div class="feature-inner"><div class="feature-cover">' + coverHTML(r) + "</div>" +
      '<div class="feature-body"><h2 id="modal-title">' + esc(r.title) + "</h2>" +
      (r.author ? '<p class="author">by ' + esc(r.author) + "</p>" : "") +
      starsHTML(r.rating) +
      '<p class="author">' + fmtDate(r.date) +
      (r.book_number ? " · Book #" + r.book_number + " of the year" : "") + "</p>" +
      (moods.length ? '<p class="tags">' + moods.map(function (m) {
        return '<span class="tag">' + esc(m) + "</span>"; }).join("") + "</p>" : "") +
      "</div></div>" +
      (r.excerpt ? '<p class="excerpt modal-excerpt' + (r.rating === 5 ? " highlight-hand" : "") +
        '">“' + esc(r.excerpt) + '”</p>' : "") +
      (paired ? '<p class="reading-note">more to try: <button type="button" class="read-btn" data-read="' +
        esc(keyOf(paired)) + '">' + esc(paired.title) + "</button></p>" : "") +
      '<p><button type="button" class="save-btn" data-save="' + esc(k) +
        '" aria-pressed="' + isSaved + '">' + (isSaved ? "Saved ✓" : "Save for later") + "</button></p>" +
      '<div class="page-turn">' +
      '<button type="button" id="review-prev"' + (idx <= 0 ? " disabled" : "") + '>← Previous</button>' +
      '<span class="game-meta">' + (idx + 1) + " of " + list.length + "</span>" +
      '<button type="button" id="review-next"' + (idx >= list.length - 1 ? " disabled" : "") + '>Next →</button>' +
      "</div>"
    );
    var prev = document.getElementById("review-prev");
    var next = document.getElementById("review-next");
    if (prev) prev.addEventListener("click", function () { openReview(list[idx - 1], list); });
    if (next) next.addEventListener("click", function () { openReview(list[idx + 1], list); });
  }
  function listFor(el) {
    if (el.closest("#reviews-grid") && window.__tbjList) return window.__tbjList;
    if (el.closest("#favorites-grid"))
      return REVIEWS.filter(function (r) { return r.rating === 5; }).slice(0, 4).map(keyOf);
    if (el.closest("#latest-grid")) return REVIEWS.slice(0, 4).map(keyOf);
    if (el.closest("#year-recap") && window.__tbjYearList) return window.__tbjYearList;
    return null;
  }
  document.addEventListener("click", function (e) {
    var save = e.target.closest("[data-save]");
    if (save) { toggleSaved(save.getAttribute("data-save")); return; }
    var readBtn = e.target.closest("[data-read]");
    if (readBtn) { openReview(readBtn.getAttribute("data-read"), listFor(readBtn)); }
  });

  /* 20 a year in books — computed from the archive only */
  var picker = document.getElementById("year-picker");
  var recap = document.getElementById("year-recap");
  if (picker && recap) {
    var byYear = {};
    REVIEWS.forEach(function (r) {
      if (!r.date) return;
      var y = r.date.slice(0, 4);
      (byYear[y] = byYear[y] || []).push(r);
    });
    var years = Object.keys(byYear).sort().reverse();
    function showYear(y) {
      picker.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-year") === y));
      });
      var list = byYear[y] || [];
      window.__tbjYearList = list.map(keyOf);
      var five = list.filter(function (r) { return r.rating === 5; }).length;
      var rated = list.filter(function (r) { return r.rating != null; });
      var avg = rated.length
        ? (rated.reduce(function (a, r) { return a + r.rating; }, 0) / rated.length).toFixed(2) : null;
      recap.innerHTML =
        '<p class="year-summary"><strong>' + esc(y) + ":</strong> " + list.length +
        " review" + (list.length === 1 ? "" : "s") + " in the archive · " + five +
        " five-star" + (avg ? " · " + avg + " ★ average across the " + rated.length +
        " that state a rating" : "") + "</p>" +
        '<div class="year-titles">' + list.map(function (r) {
          return '<button type="button" data-read="' + esc(keyOf(r)) + '"' +
            (r.rating === 5 ? ' class="five"' : "") + ">" + esc(r.title) +
            (r.rating === 5 ? " ✦" : "") + "</button>";
        }).join("") + "</div>";
    }
    picker.innerHTML = years.map(function (y) {
      return '<button type="button" data-year="' + y + '" aria-pressed="false">' + y +
        " (" + byYear[y].length + ")</button>";
    }).join("");
    picker.addEventListener("click", function (e) {
      var b = e.target.closest("[data-year]");
      if (b) showYear(b.getAttribute("data-year"));
    });
    if (years.length) showYear(years[0]);
  }

  /* 24 The Midnight Library — hidden game behind the book stack.
     22 unchanged excerpts from the archive; five rounds; no timer;
     personal best stays in this browser. Dedication star is separate. */
  var stackBtn = document.getElementById("midnight-library-btn");
  if (stackBtn) {
    var eligible = REVIEWS.filter(function (r) {
      if (!r.excerpt || r.excerpt.length < 90) return false;
      var head = r.title.toLowerCase().split(":")[0];
      return r.excerpt.toLowerCase().indexOf(head) === -1;
    });
    var pool = [];
    if (eligible.length) {
      var step = eligible.length / 22;
      for (var i = 0; i < 22 && i * step < eligible.length; i++)
        pool.push(eligible[Math.floor(i * step)]);
    }
    var BOOK_COLORS = ["#4a2c6d", "#3e7d74", "#c96f7b", "#c99a3c", "#7c5cbf"];
    function shuffled(a) {
      a = a.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }
    function startGame() {
      var rounds = shuffled(pool).slice(0, 5);
      var round = 0, score = 0;
      function shelfHTML() {
        var out = "";
        for (var i = 0; i < score; i++)
          out += '<span class="game-book" style="height:' + (34 + (i % 3) * 5) +
            'px;background:' + BOOK_COLORS[i % BOOK_COLORS.length] + '"></span>';
        return out;
      }
      function starsRow() {
        var out = "";
        for (var i = 0; i < 5; i++)
          out += '<span class="' + (i < score ? "lit" : "") + '">★</span>';
        return out;
      }
      function showRound() {
        var r = rounds[round];
        var others = shuffled(pool.filter(function (x) { return x !== r; })).slice(0, 3);
        var options = shuffled([r].concat(others));
        openModal(
          '<span class="pick-label">the midnight library ☾</span>' +
          '<h2 id="modal-title">Whose review is this?</h2>' +
          '<div class="game-stars" aria-label="' + score + ' stars lit">' + starsRow() + "</div>" +
          '<div class="game-shelf" aria-hidden="true">' + shelfHTML() + "</div>" +
          '<p class="game-meta">Round ' + (round + 1) + " of 5 · no timer, just Jessica's words</p>" +
          '<blockquote class="game-passage">“' + esc(r.excerpt) + '”</blockquote>' +
          '<div class="game-options">' + options.map(function (o) {
            return '<button type="button" data-game="' + esc(keyOf(o)) + '">' + esc(o.title) +
              (o.author ? ' <span class="author">by ' + esc(o.author) + "</span>" : "") + "</button>";
          }).join("") + "</div>" +
          '<p class="game-feedback" id="game-feedback" aria-live="polite"></p>'
        );
        modalBody.querySelectorAll("[data-game]").forEach(function (b) {
          b.addEventListener("click", function () {
            var right = b.getAttribute("data-game") === keyOf(r);
            modalBody.querySelectorAll("[data-game]").forEach(function (x) {
              x.disabled = true;
              if (x.getAttribute("data-game") === keyOf(r)) x.classList.add("correct");
              else if (x === b) x.classList.add("wrong");
            });
            if (right) score++;
            var fb = document.getElementById("game-feedback");
            fb.innerHTML = (right ? "That's the one ✦ " : "Not quite — ") +
              "it's <em>" + esc(r.title) + "</em>" + (r.author ? " by " + esc(r.author) : "") +
              '. <button type="button" class="read-btn" id="game-next">' +
              (round === 4 ? "See your shelf →" : "Next round →") + "</button>";
            document.getElementById("game-next").addEventListener("click", function () {
              round++;
              if (round < 5) showRound(); else showScore();
            });
          });
        });
      }
      function showScore() {
        var best = parseInt(read("tbj-midnight-best") || "0", 10);
        if (score > best) { best = score; store("tbj-midnight-best", String(best)); }
        var title = score === 5 ? "Library Keeper ✦" :
          score >= 3 ? "Moonlit Reader ☾" : "Nightstand Browser";
        openModal(
          '<span class="pick-label">the midnight library ☾</span>' +
          '<h2 id="modal-title">' + title + "</h2>" +
          '<div class="game-stars" aria-label="' + score + ' of 5 stars lit">' + starsRow() + "</div>" +
          '<div class="game-shelf" aria-hidden="true">' + shelfHTML() + "</div>" +
          '<p class="modal-excerpt">You matched ' + score + " of 5 passages to their books. " +
          "Your personal best in this browser is " + best + " of 5.</p>" +
          '<p class="surprise-again"><button class="btn plum" id="game-again" type="button">Play again</button> ' +
          '<a class="btn ghost-dark" href="reviews.html?rating=5">Browse the five-star shelf</a></p>'
        );
        document.getElementById("game-again").addEventListener("click", startGame);
      }
      if (rounds.length === 5) showRound();
    }
    stackBtn.addEventListener("click", startGame);
  }
})();
