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
    return '<div class="stars-row" aria-label="' + rating + ' out of 5 stars">' + out + ' <span class="rating-num">' + rating + "</span></div>";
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
    return '<article class="card" data-book="' + window.REVIEWS.indexOf(r) + '">' + coverHTML(r, idx) +
      '<div class="body"><h3>' + esc(r.title) + "</h3>" +
      (r.author ? '<p class="author">by ' + esc(r.author) + "</p>" : "") +
      stars(r.rating) +
      (r.excerpt ? '<p class="excerpt">' + esc(r.excerpt) + "</p>" : '<p class="excerpt"></p>') +
      (tags ? '<div class="tags">' + tags + "</div>" : "") +
      '<div class="meta"><span>' + fmtDate(r.date) +
      (r.book_number ? ' · <span class="badge">Book #' + r.book_number + " of the year</span>" : "") +
      "</span><span>" + sourceLinks(r) + "</span></div></div></article>";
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
    function apply() {
      var term = (q.value || "").toLowerCase().trim();
      var list = REVIEWS.filter(function (r) {
        if (yearSel.value && (!r.date || r.date.slice(0, 4) !== yearSel.value)) return false;
        if (ratingSel.value === "5" && r.rating !== 5) return false;
        if (ratingSel.value === "4plus" && !(r.rating >= 4)) return false;
        if (ratingSel.value === "rated" && r.rating == null) return false;
        if (term) {
          var hay = (r.title + " " + (r.author || "") + " " + (r.excerpt || "") + " " + (r.review || "") +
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
      renderInto("reviews-grid", list); document.dispatchEvent(new Event("shelfchange"));
      note.textContent = "Showing " + list.length + " of " + REVIEWS.length + " reviews";
    }
    [q, yearSel, ratingSel, sortSel].forEach(function (el) {
      el.addEventListener("input", apply);
      el.addEventListener("change", apply);
    });
    var params = new URLSearchParams(location.search);
    if (params.get("rating")) ratingSel.value = params.get("rating");
    if (params.get("year")) yearSel.value = params.get("year");
    if (params.get("q")) q.value = params.get("q");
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
    return '<div class="stars-row" aria-label="' + rating + ' out of 5 stars">' + out + ' <span class="rating-num">' + rating + "</span></div>";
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
  var hero = document.querySelector(".scene .sky");
  if (hero && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (var i = 0; i < 3; i++) {
      var s = document.createElement("span");
      s.className = "shooting-star";
      s.setAttribute("aria-hidden", "true");
      s.style.left = [65, 59, 68][i] + "%";
      s.style.top = [13, 21, 23][i] + "%";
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
    if (saved !== "grid") setView(true);
  }
})();

/* Preview v2: reading-journal stats, computed from real archive data.
   Ratings average covers rated reviews only (86 of 158 state no rating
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
