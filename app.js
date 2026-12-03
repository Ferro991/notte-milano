(function () {
  "use strict";
  document.documentElement.classList.add("js");
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (!location.hash) window.scrollTo(0, 0);
  setTimeout(function () {
    document.documentElement.classList.remove("intro-lock");
    if (!location.hash) window.scrollTo(0, 0);
  }, 2800);
  window.addEventListener("pageshow", function (e) { if (e.persisted && !location.hash) window.scrollTo(0, 0); });

  var P = window.NM_PERFUMES || [];
  var BY_ID = {};
  P.forEach(function (p) { BY_ID[p.id] = p; });

  var IG = "https://ig.me/m/nottemilano_bulgaria";
  var VIBER = "viber://chat?number=%2B359884336437";
  var G = { w: "Дамски", m: "Мъжки", u: "Унисекс", k: "Детски" };
  var F = { fresh: "Свеж", floral: "Цветен", sweet: "Сладък", orient: "Топъл, дървесен" };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function shortName(p) {
    var s = p.name.replace(/\s+(?:Унисекс\s+)?(?:[Лл]уксозен\s+)?(?:Мъжки\s+)?[Пп]арфюм.*$/, "").trim();
    return s || p.name;
  }
  function num(p) { return /^\d+$/.test(p.n) ? "№ " + ("00" + p.n).slice(-3) : p.n; }
  function orderText(p) { return "Notte Milano " + num(p) + " – " + shortName(p); }
  function tags(p) {
    var t = "";
    if (p.best) t += '<span class="tag best">Бестселър</span>';
    if (p.line === "luxury") t += '<span class="tag lux">Luxury</span>';
    return t ? '<span class="ptags">' + t + "</span>" : "";
  }
  function card(p, extra) {
    return '<button type="button" class="pcard" data-id="' + esc(p.id) + '">' +
      '<span class="pimg"><img src="img/p-' + esc(p.img) + '.webp" width="640" height="640" loading="lazy" alt="' + esc(shortName(p)) + '">' + tags(p) + (extra || "") + "</span>" +
      '<span class="pinfo"><span class="pnum">' + esc(num(p)) + '</span><h3>' + esc(shortName(p)) + '</h3>' +
      '<span class="pmeta">' + G[p.g] + " · " + F[p.f] + "</span>" +
      '<span class="pnotes">' + esc([p.top, p.heart].filter(Boolean).join(", ")) + "</span></span></button>";
  }

  /* bestsellers */
  var bestRow = document.getElementById("bestRow");
  bestRow.innerHTML = (window.NM_BEST_ORDER || []).map(function (id) { return BY_ID[id]; }).filter(Boolean).map(function (p) { return card(p); }).join("");

  /* catalog */
  var grid = document.getElementById("grid");
  var countEl = document.getElementById("count");
  var moreBtn = document.getElementById("moreBtn");
  var famSel = document.getElementById("famFilter");
  var search = document.getElementById("search");
  var state = { g: "all", f: "all", q: "", shown: 12 };
  var STEP = 12;

  function filtered() {
    var q = state.q.toLowerCase().replace(/^№\s*/, "").trim();
    var qn = /^\d+$/.test(q) ? String(parseInt(q, 10)) : null;
    return P.filter(function (p) {
      if (state.g === "best" && !p.best) return false;
      if (state.g !== "all" && state.g !== "best" && p.g !== state.g) return false;
      if (state.f !== "all" && p.f !== state.f) return false;
      if (!q) return true;
      if (qn && /^\d+$/.test(p.n) && String(parseInt(p.n, 10)) === qn) return true;
      return (p.n + " " + p.name + " " + p.top + " " + p.heart + " " + p.base).toLowerCase().indexOf(q) !== -1;
    });
  }
  function renderGrid() {
    var list = filtered();
    var shown = list.slice(0, state.shown);
    grid.innerHTML = shown.length ? shown.map(function (p) { return card(p); }).join("") :
      '<p class="empty">Няма аромат с тези филтри. Пиши ни в Instagram – ще ти предложим подобен.</p>';
    countEl.textContent = list.length ? "Показани " + shown.length + " от " + list.length + " аромата" : "";
    moreBtn.parentNode.hidden = shown.length >= list.length;
  }
  document.querySelectorAll("[data-g]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("[data-g]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      state.g = b.dataset.g; state.shown = STEP; renderGrid();
    });
  });
  famSel.addEventListener("change", function () { state.f = famSel.value; state.shown = STEP; renderGrid(); });
  var t;
  search.addEventListener("input", function () {
    clearTimeout(t);
    t = setTimeout(function () { state.q = search.value; state.shown = STEP; renderGrid(); }, 150);
  });
  moreBtn.addEventListener("click", function () { state.shown += STEP; renderGrid(); });
  renderGrid();

  /* night collection */
  var nightGrid = document.getElementById("nightGrid");
  var NIGHT = (window.NM_NIGHT || []).map(function (id) { return BY_ID[id]; }).filter(Boolean);
  function ncard(p) {
    var notes = (p.heart + ", " + p.base).split(/,\s*/).slice(0, 4);
    return '<button type="button" class="ncard" data-id="' + esc(p.id) + '">' +
      '<span class="pimg"><img src="img/p-' + esc(p.img) + '.webp" width="640" height="640" loading="lazy" alt=""></span>' +
      '<span><span class="pnum">' + esc(num(p)) + " · " + G[p.g] + '</span><h3>' + esc(shortName(p)) + '</h3>' +
      '<span class="notes">' + notes.map(function (n) { return "<span>" + esc(n) + "</span>"; }).join("") + "</span></span></button>";
  }
  function renderNight(g) {
    nightGrid.innerHTML = NIGHT.filter(function (p) { return g === "all" || p.g === g; }).map(ncard).join("");
  }
  document.querySelectorAll("[data-n]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("[data-n]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      renderNight(b.dataset.n);
    });
  });
  renderNight("all");

  /* modal */
  var modal = document.getElementById("pmodal");
  var pmBody = document.getElementById("pmBody");
  function openModal(p) {
    var sizes = (p.sizes || []).map(function (s) { return "<span>" + s + " мл" + (s === 3 ? " · мостра" : "") + "</span>"; }).join("");
    pmBody.innerHTML =
      '<div class="pm-img"><img src="img/p-' + esc(p.img) + '.webp" width="640" height="640" alt="' + esc(shortName(p)) + '"></div>' +
      '<div class="pm-info"><span class="pnum">' + esc(num(p)) + " · " + G[p.g] + " · " + F[p.f] + "</span>" +
      '<h2 id="pm-title">' + esc(shortName(p)) + "</h2>" +
      '<p class="pm-full">' + esc(p.name) + "</p>" +
      '<ul class="pyramid">' +
      (p.top ? "<li><b>Връхни</b><span>" + esc(p.top) + "</span></li>" : "") +
      (p.heart ? "<li><b>Средни</b><span>" + esc(p.heart) + "</span></li>" : "") +
      (p.base ? "<li><b>Базови</b><span>" + esc(p.base) + "</span></li>" : "") +
      "</ul>" +
      (sizes ? '<div class="sizes">' + sizes + "</div>" : "") +
      '<div class="pm-actions">' +
      '<a class="btn btn-gold order-link" data-name="' + esc(orderText(p)) + '" href="' + IG + '" target="_blank" rel="noopener">Поръчай в Instagram</a>' +
      '<a class="btn btn-ghost order-link" data-name="' + esc(orderText(p)) + '" href="' + VIBER + '">Viber</a>' +
      "</div>" +
      '<p class="pm-hint">Копираме името на аромата – просто го постави в чата.</p></div>';
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
  }
  function closeModal() { if (modal.open) modal.close ? modal.close() : modal.removeAttribute("open"); }
  modal.querySelector(".pm-close").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });

  document.addEventListener("click", function (e) {
    var c = e.target.closest(".pcard, .ncard");
    if (c && BY_ID[c.dataset.id]) { openModal(BY_ID[c.dataset.id]); return; }
    var o = e.target.closest(".order-link");
    if (o && o.dataset.name) copy(o.dataset.name);
  });

  /* toast + clipboard */
  var toast = document.getElementById("toast");
  var tt;
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("show"); }, 3200);
  }
  function copy(text) {
    var done = function () { showToast("Копирахме „" + text + "“ – постави го в чата."); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () {});
    } else {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); done();
      } catch (err) {}
    }
  }

  /* quiz */
  var form = document.getElementById("quizForm");
  var qErr = document.getElementById("quizError");
  var qRes = document.getElementById("quizResult");
  var rGrid = document.getElementById("resultGrid");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var g = fd.get("g"), f = fd.get("f"), tm = fd.get("t");
    if (!g || !f || !tm) { qErr.textContent = "Отговори на трите въпроса."; return; }
    qErr.textContent = "";
    var scored = P.filter(function (p) { return p.g !== "k"; }).map(function (p) {
      var s = 0;
      if (g === "any") s += p.g === "u" ? 3 : 1;
      else if (p.g === g) s += 3;
      else if (p.g === "u") s += 2;
      else s -= 10;
      if (p.f === f) s += 3;
      if (tm === "night" && (p.line === "luxury" || p.f === "orient" || p.f === "sweet")) s += 1;
      if (tm === "day" && (p.f === "fresh" || p.f === "floral")) s += 1;
      if (p.best) s += 1;
      return { p: p, s: s };
    }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3);
    var labels = ["Най-добро съвпадение", "Подходящ", "Подходящ"];
    rGrid.innerHTML = scored.map(function (x, i) { return card(x.p, '<span class="match">' + labels[i] + "</span>"); }).join("");
    qRes.hidden = false;
    qRes.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* header, menu */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  var mbar = document.querySelector(".mobile-bar");
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 30);
    if (mbar) mbar.classList.toggle("is-visible", window.scrollY > 240);
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* reveal */
  var rev = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add("is-in"); });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
