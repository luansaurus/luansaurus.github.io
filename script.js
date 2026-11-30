/* Idioma (PT/EN), galerias, lightbox navegável, scrollspy, cópia de e-mail e animações. */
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
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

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
    void main.offsetWidth; /* reinicia a animação de troca */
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

    /* inclinação 3D leve da janela com o mouse */
    if (finePointer && !reduce) {
      var win = g.querySelector(".win");
      g.addEventListener("pointermove", function (e) {
        var r = g.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        win.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
        win.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
      });
      g.addEventListener("pointerleave", function () {
        win.style.setProperty("--ry", "0deg");
        win.style.setProperty("--rx", "0deg");
      });
    }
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

/* barra de progresso de rolagem */
(function () {
  var bar = document.getElementById("progress");
  if (!bar) return;
  var ticking = false;
  function update() {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0);
    ticking = false;
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();

/* scrollspy no menu principal */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav nav a[data-nav]"));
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

/* botão de copiar e-mail */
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

/* brilho que segue o cursor */
(function () {
  var glow = document.getElementById("glow");
  if (!glow || !matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var x = 0, y = 0, raf = 0;
  addEventListener("pointermove", function (e) {
    x = e.clientX; y = e.clientY;
    glow.classList.add("on");
    if (!raf) raf = requestAnimationFrame(function () {
      glow.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      raf = 0;
    });
  }, { passive: true });
  document.addEventListener("pointerleave", function () { glow.classList.remove("on"); });
})();

/* revelação ao rolar, com escalonamento, e contadores */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var counters = document.querySelectorAll("[data-count]");

  function count(el) {
    var to = parseInt(el.getAttribute("data-count"), 10);
    if (reduce || isNaN(to)) { el.textContent = to; return; }
    var t0 = performance.now(), dur = 1400;
    (function tick(t) {
      var k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  /* números do topo começam quando o título termina de entrar */
  setTimeout(function () { counters.forEach(count); }, 650);

  if (!("IntersectionObserver" in window) || reduce) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".project, .col, .section-head, .career li").forEach(function (el) {
    el.classList.add("reveal");
    if (el.classList.contains("col") || el.matches(".career li")) {
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty("--d", (idx * 0.08).toFixed(2) + "s");
    }
    io.observe(el);
  });
})();

/* modal do perfil (bolinha com a foto) */
(function () {
  var btn = document.getElementById("avatar");
  var dlg = document.getElementById("profile");
  if (!btn || !dlg || typeof dlg.showModal !== "function") return;
  btn.addEventListener("click", function () { dlg.showModal(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
})();
