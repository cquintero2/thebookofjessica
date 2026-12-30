function details(r) { return window.BOOK_DETAILS?.[bookId(r)] || {}; }
function preview(r) { return (r.excerpt || r.review || '').slice(0, 280); }
function bookId(r) {
  return [r.title, r.author, r.date].filter(Boolean).join(" ").toLowerCase()
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
}
function bookUrl(r) {
  return details(r).page || "book.html?id=" + bookId(r);
}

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
    return '<div class="stars-row" aria-label="' + rating + ' out of 5 stars">★ ' + rating + ' / 5</div>';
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
      return '<div class="cover"><img loading="lazy" src="' + esc(details(r).cover || r.cover) +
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
      if (!["goodreads","facebook"].includes(s.platform)) return;
      var label = s.platform === "goodreads" ? "Goodreads year in books" : "Facebook";
      links.push('<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + label + " ↗</a>");
    });
    return links.join(" · ");
  }
  const article = document.getElementById("book-review");
  if (article) {
    const id = article.dataset.id || new URLSearchParams(location.search).get("id");
    article.dataset.id = id || "";
    const index = REVIEWS.findIndex(r => bookId(r) === id);
    const book = REVIEWS[index];
    if (book) {
      document.title = book.title + " · The Book of Jessica";
      document.querySelector('meta[name="description"]').content = preview(book);
      const search = encodeURIComponent([book.title, book.author].filter(Boolean).join(" "));
      const links = sourceLinks(book);
      article.innerHTML = coverHTML(book, index) +
        '<div class="eyebrow">From Jessica’s journal</div><h1>' + esc(book.title) + '</h1>' +
        '<p class="book-byline">' + esc(book.author) + '<br>' + esc(fmtDate(book.date)) +
        (book.rating != null ? ' · ' + book.rating + ' / 5 ★' : '') + '</p>' +
        '<button class="tone" type="button"></button>' +
        '<button id="share">Share review</button>' +
        (book.review ? '' : '<h2>Review summary</h2>') +
        '<p class="review-text">' + esc(book.review || book.excerpt) + '</p>' +
        (details(book).untitled ? '' : '<div class="stores">' + Object.entries({
          'Bookshop.org':'https://bookshop.org/search?keywords=' + search,
          'Amazon':'https://www.amazon.com/s?k=' + search + '&i=stripbooks',
          'Barnes & Noble':'https://www.barnesandnoble.com/s/' + search,
          ...details(book).stores
        }).filter(([,url])=>/^https:\/\//.test(url)).map(([name,url]) =>
          '<a target="_blank" rel="noopener" href="' + esc(url) + '">' +
          (details(book).stores?.[name] ? 'Buy on ' : 'Search ') + esc(name) + '</a>').join('') + '</div>') +
        (links ? '<p>' + links + '</p>' : '') +
        '<nav aria-label="More reviews">' +
        (index ? '<a href="' + bookUrl(REVIEWS[index-1]) + '">← Previous</a>' : '') +
        (index+1 < REVIEWS.length ? '<a href="' + bookUrl(REVIEWS[index+1]) + '">Next →</a>' : '') + '</nav>';
    }
  }

  if (article && article.querySelector('#share')) {
    const share = article.querySelector('#share');
    share.onclick = async () => {
      try {
        if (navigator.share) return await navigator.share({title:document.title,url:location.href});
        await navigator.clipboard.writeText(location.href);
        share.textContent = "Link copied";
      } catch (e) { if (e.name !== "AbortError") prompt("Copy this link", location.href); }
    };
    if (document.referrer && new URL(document.referrer).origin===location.origin && new URL(document.referrer).pathname.endsWith('/reviews.html') && history.length>1) {
      const back = document.querySelector('.reader > a');
      back.textContent='← Back to results';
      back.href=document.referrer;
      back.onclick=e=>{if(!e.metaKey && !e.ctrlKey){e.preventDefault();history.back()}};
    }
  }
  function cardHTML(r, idx) {
    var tags = (r.tags || []).map(function (t) {
      return '<span class="tag">' + esc(t) + "</span>";
    }).join("");
    return '<article class="card" data-book="' + window.REVIEWS.indexOf(r) + '">' + coverHTML(r, idx) +
      '<div class="body"><h3><a href="' + bookUrl(r) + '">' + esc(r.title) + "</a></h3>" +
      (r.author ? '<p class="author">by ' + esc(r.author) + "</p>" : "") +
      stars(r.rating) +
      '<p class="excerpt">' + esc(preview(r)) + '</p>' +
      '<div class="card-actions"><a href="'+bookUrl(r)+'">'+(r.review?'Read review':'View book')+' →</a>' + '</div>' +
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
  if (document.getElementById("latest-grid")) {
    const pool = REVIEWS.filter(r=>r.title!=="Yesteryear");
    const latest = pool.slice(0,4);
    renderInto("latest-grid", latest);
    renderInto("favorites-grid", pool.filter(r=>r.rating===5 && !latest.includes(r)).slice(0,4));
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
    const genre=document.querySelector('#genre'), more=document.querySelector('#more');
    [...new Set(REVIEWS.map(r=>r.genre || details(r).genre || 'Unclassified'))].sort().forEach(g=>genre.add(new Option(g,g)));
    const params=new URLSearchParams(location.search);
    let limit=Math.max(12,Math.min(REVIEWS.length,Number(params.get("count")) || 12));
    function apply() {
      var term = (q.value || "").toLowerCase().trim();
      var list = REVIEWS.filter(function (r) {
        if (genre.value && (r.genre || details(r).genre || 'Unclassified')!==genre.value) return false;
        if (yearSel.value && (!r.date || r.date.slice(0, 4) !== yearSel.value)) return false;
        if (ratingSel.value === "5" && r.rating !== 5) return false;
        if (ratingSel.value === "4plus" && !(r.rating >= 4)) return false;
        if (ratingSel.value === "rated" && r.rating == null) return false;
        if (term) {
          var hay = (r.title + " " + (r.author || "") + " " + (r.review || r.excerpt || "") +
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
      renderInto("reviews-grid", list.slice(0,limit));
      document.dispatchEvent(new Event("shelfchange"));
      more.hidden = list.length<=limit;
      note.textContent = list.length ? "Showing "+Math.min(limit,list.length)+" of "+list.length+" reviews" : "No matching reviews";
      const url=new URL(location.href);
      for (const [key,value] of Object.entries({q:q.value,genre:genre.value,year:yearSel.value,rating:ratingSel.value,sort:sortSel.value==="newest"?"":sortSel.value,count:limit>12?limit:""}))
        value ? url.searchParams.set(key,value) : url.searchParams.delete(key);
      history.replaceState(history.state,"",url);
    }
    more.onclick=()=>{
      const first=limit;
      limit+=12; apply();
      grid.children[first]?.querySelector('a')?.focus({preventScroll:true});
    };
    const up=document.querySelector('#up');
    window.addEventListener('scroll',()=>{up.hidden=scrollY<650},{passive:true});
    up.onclick=()=>{window.scrollTo(0,0);q.focus({preventScroll:true})};
    for (const [key,field] of Object.entries({q,genre,year:yearSel,rating:ratingSel,sort:sortSel})) {
      if(params.has(key)) field.value=params.get(key);
      if(field.selectedIndex===-1)field.selectedIndex=0;
    }
    for (const field of [q,genre,yearSel,ratingSel,sortSel])
      field.addEventListener(field===q?'input':'change',()=>{limit=12;apply()});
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
    if (r.cover) return '<div class="cover"><img loading="lazy" src="' + esc(details(r).cover || r.cover) +
      '" alt="Cover of ' + esc(r.title) + '" onerror="this.remove()"></div>';
    return '<div class="cover"><div class="typo"><div class="orn">✦ ☾ ✦</div>' +
      '<div class="t">' + esc(r.title) + '</div>' +
      (r.author ? '<div class="a">' + esc(r.author) + "</div>" : "") + "</div></div>";
  }
  function starsHTML(rating) {
    return rating == null ? "" : '<div class="stars-row">★ ' + rating + ' / 5</div>';
  }

  /* ---------- Jessica's Pick (real five-star review) ---------- */
  var pickEl = document.getElementById("pick-card");
  if (pickEl) {
    var pick = REVIEWS.filter(function (r) {
      return r.title === "Yesteryear" && r.rating === 5;
    })[0] || REVIEWS.filter(function (r) { return r.rating === 5; })[0];
    if (pick) {
      pickEl.innerHTML =
        '<span class="pick-label">Jessica\'s pick ✦</span>' +
        '<div class="feature-inner"><div class="feature-cover">' + coverHTML(pick) + "</div>" +
        '<div class="feature-body"><h3>' + esc(pick.title) + "</h3>" +
        (pick.author ? '<p class="author">by ' + esc(pick.author) + "</p>" : "") +
        starsHTML(pick.rating) +
        (pick.excerpt ? '<p class="excerpt">' + esc(preview(pick)) + '</p>' : "") +
        '<p class="reading-note"><a href="' + bookUrl(pick) + '">' + (pick.review ? "Read my review" : "View book") + ' →</a></p>' +
        "</div></div>";
    }
  }

  /* ---------- Surprise Me and dedication modal ---------- */
  var backdrop = document.getElementById("modal-backdrop");
  var modalBody = document.getElementById("modal-body");
  var lastFocus = null;
  function openModal(html) {
    if (!backdrop) return;
    lastFocus = document.activeElement;
    modalBody.innerHTML = html;
    backdrop.hidden = false;
    modalBody.parentElement.scrollTop = 0;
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
  var previousPick;
  function surprise() {
    var five = REVIEWS.filter(function (r) { return r.rating === 5; });
    if (!five.length) return;
    if (five.length>1) five=five.filter(r=>r!==previousPick);
    var r = previousPick = five[Math.floor(Math.random() * five.length)];
    openModal(
      '<span class="pick-label">A five-star pick</span>' +
      '<div class="feature-inner"><div class="feature-cover">' + coverHTML(r) + "</div>" +
      '<div class="feature-body"><h2 id="modal-title">' + esc(r.title) + "</h2>" +
      (r.author ? '<p class="author">by ' + esc(r.author) + "</p>" : "") +
      starsHTML(r.rating) +
      "</div></div>" +
      (r.excerpt ? '<p class="excerpt modal-excerpt">' + esc(r.review || r.excerpt) + '</p>' : "") +
      '<p class="surprise-again"><a href="' + bookUrl(r) + '">View book page →</a> <button class="btn plum" id="surprise-again" type="button">✦ Another one</button></p>'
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
    if (saved === "shelf") setView(true);
  }
})();

/* Reading journal statistics */
(function () {
  "use strict";
  var el = document.getElementById("journal-stats");
  if (!el) return;
  var REVIEWS = window.REVIEWS || [];
  var rated = REVIEWS.filter(function (r) { return r.rating != null; });
  var five = REVIEWS.filter(function (r) { return r.rating === 5; });
  var avg = rated.length
    ? (rated.reduce(function (a, r) { return a + r.rating; }, 0) / rated.length) : null;
  var latest = REVIEWS.map(r=>r.date?.slice(0,4)).filter(Boolean).sort().pop();
  function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
  var cards = [
    {num: REVIEWS.length, lbl:"reviews"},
    {num: five.length, lbl:"five-star reviews"}
  ];
  if (avg != null) cards.push({num:avg.toFixed(2)+" ★",lbl:"average across "+rated.length+" rated reviews"});
  if (latest) cards.push({num:REVIEWS.filter(r=>r.date?.startsWith(latest)).length,lbl:"reviews in "+latest});
  var authorCounts={}; REVIEWS.forEach(function(r){if(r.author)authorCounts[r.author]=(authorCounts[r.author]||0)+1;});
  var topAuthor=Object.entries(authorCounts).sort(function(a,b){return b[1]-a[1];})[0];
  if(topAuthor)cards.push({num:topAuthor[1],lbl:"reviews of "+topAuthor[0]+", most-reviewed author"});
  el.innerHTML = cards.map(function (c) {
    return '<div class="journal-stat"><div class="num">' + esc(c.num) + '</div>' +
      '<div class="lbl">' + esc(c.lbl) + "</div></div>";
  }).join("");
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
