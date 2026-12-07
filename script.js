/* Idioma (PT/EN), galerias, lightbox navegável, scrollspy, cópia de e-mail, reveal e scroll stack. */
(function () {
  var root = document.documentElement;
  var TITLES = {
    pt: "Luan Fonseca Barros · Banco de dados e aplicações web",
    en: "Luan Fonseca Barros · Databases and web applications"
  };
  var OPEN_LABEL = { pt: "Ampliar imagem", en: "Enlarge image" };
  var PREV_LABEL = { pt: "Imagem anterior", en: "Previous image" };
  var NEXT_LABEL = { pt: "Próxima imagem", en: "Next image" };
  var COPY_LABEL = { pt: "Copiar e-mail", en: "Copy email" };

  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightbox-img");
  var lbCap = document.getElementById("lightbox-cap");
  var lbCount = document.getElementById("lightbox-count");
  var lbPrev = document.getElementById("lb-prev");
  var lbNext = document.getElementById("lb-next");

  var activeGallery = null;
  var activeIndex = 0;

  function lang() { return root.getAttribute("data-lang") === "en" ? "en" : "pt"; }

  function syncGallery(g) {
    var l = lang();
    var on = g.querySelector(".thumb.is-on") || g.querySelector(".thumb");
    if (!on) return;
    var cap = on.getAttribute("data-" + l) || "";
    g.querySelector(".shot-main").alt = cap;
    g.querySelector(".shot-cap").textContent = cap;
    g.querySelector(".shot-open").setAttribute("aria-label", OPEN_LABEL[l]);
    g.querySelectorAll(".thumb").forEach(function (t) {
      t.setAttribute("aria-label", t.getAttribute("data-" + l) || "");
    });
  }

  function selectThumb(g, thumb) {
    g.querySelectorAll(".thumb").forEach(function (t) {
      var isOn = t === thumb;
      t.classList.toggle("is-on", isOn);
      t.setAttribute("aria-pressed", String(isOn));
    });
    var main = g.querySelector(".shot-main");
    main.classList.remove("flash");
    void main.offsetWidth;
    main.src = thumb.getAttribute("data-full");
    main.classList.add("flash");
    g.querySelector(".shot-label").textContent = thumb.getAttribute("data-label");
    syncGallery(g);
  }

  function renderLightbox() {
    if (!activeGallery) return;
    var thumbs = Array.prototype.slice.call(activeGallery.querySelectorAll(".thumb"));
    if (!thumbs.length) return;
    activeIndex = (activeIndex + thumbs.length) % thumbs.length;
    var current = thumbs[activeIndex];
    var l = lang();
    var cap = current.getAttribute("data-" + l) || "";
    lbImg.src = current.getAttribute("data-full");
    lbImg.alt = cap;
    lbCap.textContent = cap;
    if (lbCount) lbCount.textContent = (activeIndex + 1) + " / " + thumbs.length;
    var hasMultiple = thumbs.length > 1;
    if (lbPrev) lbPrev.hidden = !hasMultiple;
    if (lbNext) lbNext.hidden = !hasMultiple;
    selectThumb(activeGallery, current);
  }

  function stepLightbox(delta) {
    if (!activeGallery || !lightbox || !lightbox.open) return;
    activeIndex += delta;
    renderLightbox();
  }

  function setLang(l) {
    root.setAttribute("data-lang", l);
    root.setAttribute("lang", l === "pt" ? "pt-BR" : "en");
    document.title = TITLES[l];
    document.getElementById("b-pt").setAttribute("aria-pressed", String(l === "pt"));
    document.getElementById("b-en").setAttribute("aria-pressed", String(l === "en"));
    if (lbPrev) lbPrev.setAttribute("aria-label", PREV_LABEL[l]);
    if (lbNext) lbNext.setAttribute("aria-label", NEXT_LABEL[l]);
    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.setAttribute("aria-label", COPY_LABEL[l]);
    });
    try { localStorage.setItem("lfb-lang", l); } catch (e) {}
    document.querySelectorAll("[data-gallery]").forEach(syncGallery);
    if (lightbox && lightbox.open && activeGallery) renderLightbox();
  }

  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-set")); });
  });

  document.querySelectorAll("[data-gallery]").forEach(function (g) {
    var thumbs = Array.prototype.slice.call(g.querySelectorAll(".thumb"));
    thumbs.forEach(function (t) {
      t.addEventListener("click", function () { selectThumb(g, t); });
    });
    g.querySelector(".shot-open").addEventListener("click", function () {
      if (!lightbox || typeof lightbox.showModal !== "function") return;
      activeGallery = g;
      var currentOn = g.querySelector(".thumb.is-on");
      activeIndex = Math.max(0, thumbs.indexOf(currentOn));
      renderLightbox();
      lightbox.showModal();
    });
  });

  if (lbPrev) lbPrev.addEventListener("click", function () { stepLightbox(-1); });
  if (lbNext) lbNext.addEventListener("click", function () { stepLightbox(1); });

  if (lightbox) {
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) lightbox.close(); });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.open) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); stepLightbox(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); stepLightbox(1); }
    });
  }

  setLang(lang());
})();

document.getElementById("year").textContent = new Date().getFullYear();

/* Barra de progresso */
(function () {
  var bar = document.getElementById("progress");
  if (!bar) return;
  var ticking = false;
  function update() {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0);
    ticking = false;
  }
  addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();

/* Scrollspy */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll(".topbar nav a[data-nav]"));
  var sections = links.map(function (a) { return document.getElementById(a.getAttribute("data-nav")); }).filter(Boolean);
  if (!sections.length) return;
  var ticking = false;

  function updateActive() {
    var offset = scrollY + innerHeight * 0.3;
    var activeId = "";
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= offset) activeId = sections[i].id;
    }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 24) {
      activeId = sections[sections.length - 1].id;
    }
    links.forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("data-nav") === activeId);
    });
    ticking = false;
  }

  addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateActive); }
  }, { passive: true });
  updateActive();
})();

/* Copiar e-mail */
(function () {
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var timer = 0;
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      if (!text) return;
      var done = function () {
        btn.classList.add("is-copied");
        clearTimeout(timer);
        timer = setTimeout(function () { btn.classList.remove("is-copied"); }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });
})();

/* Reveal ao rolar */
(function () {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(".editorial-list li, .spec-row, .career li, .contact-card").forEach(function (el) {
    el.classList.add("reveal");
    if (el.matches(".editorial-list li, .spec-row, .career li")) {
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty("--d", (idx * 0.05).toFixed(2) + "s");
    }
    io.observe(el);
  });
})();

/* Modal de perfil */
(function () {
  var btn = document.getElementById("avatar");
  var dlg = document.getElementById("profile");
  if (!btn || !dlg || typeof dlg.showModal !== "function") return;
  btn.addEventListener("click", function () { dlg.showModal(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
})();

/* Scroll Stack nos projetos */
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll(".project"));
  if (!cards.length) return;

  cards.forEach(function (card, i) {
    card.style.setProperty("--stack-i", String(i));
  });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var ticking = false;
  function updateStack() {
    var isDesktop = innerWidth > 880;
    cards.forEach(function (card, i) {
      if (!isDesktop || i === cards.length - 1) {
        card.style.setProperty("--stack-scale", "1");
        card.style.setProperty("--stack-dim", "1");
        return;
      }

      var next = cards[i + 1];
      var nextTop = next.getBoundingClientRect().top;
      var start = innerHeight * 0.85;
      var end = 84 + (i + 1) * 18;
      var progress = Math.max(0, Math.min(1, (start - nextTop) / (start - end)));

      var scale = 1 - progress * 0.045;
      var dim = 1 - progress * 0.28;

      card.style.setProperty("--stack-scale", scale.toFixed(4));
      card.style.setProperty("--stack-dim", dim.toFixed(4));
    });
    ticking = false;
  }

  addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateStack); }
  }, { passive: true });
  addEventListener("resize", updateStack, { passive: true });
  updateStack();
})();