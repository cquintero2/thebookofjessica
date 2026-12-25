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
    return '<article class="card">' + coverHTML(r, idx) +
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
