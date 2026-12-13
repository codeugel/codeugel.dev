/* ============================================================
   codeugel.dev — Lógica de interfaz (sin dependencias externas)
   - Filtros de proyectos/experiencia con aria-pressed
   - Copiar correo con Clipboard API + respaldo
   - Alternancia accesible entre caso destacado y matriz de competencias
   - Año dinámico del pie
   ============================================================ */
(function () {
  "use strict";

  var WA_NUMBER = "584148013225";

  /* ---------- Matriz de competencias en SVG ---------- */
  function buildRadar() {
    var svg = document.getElementById("radarSvg");
    if (!svg) return;

    var data = [
      { label: "Backend", value: 95 },
      { label: "IA & LLM", value: 92 },
      { label: "DevOps", value: 88 },
      { label: "Frontend", value: 80 },
      { label: "Databases", value: 86 },
      { label: "Seguridad", value: 82 }
    ];
    var NS = "http://www.w3.org/2000/svg";
    var cx = 130, cy = 105, maxR = 66;

    function point(index, value) {
      var angle = (Math.PI * 2 * index) / data.length - Math.PI / 2;
      var radius = (value / 100) * maxR;
      return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
    }
    function polygon(points) {
      return points.map(function (item) { return item.x.toFixed(1) + "," + item.y.toFixed(1); }).join(" ");
    }
    function element(name, attributes) {
      var node = document.createElementNS(NS, name);
      Object.keys(attributes).forEach(function (key) { node.setAttribute(key, attributes[key]); });
      return node;
    }

    [20, 40, 60, 80, 100].forEach(function (ring) {
      svg.appendChild(element("polygon", {
        points: polygon(data.map(function (_, index) { return point(index, ring); })),
        fill: "none", stroke: "#1f293d", "stroke-width": "1"
      }));
    });
    data.forEach(function (_, index) {
      var endpoint = point(index, 100);
      svg.appendChild(element("line", {
        x1: cx, y1: cy, x2: endpoint.x.toFixed(1), y2: endpoint.y.toFixed(1),
        stroke: "#1f293d", "stroke-width": "1"
      }));
    });

    var series = data.map(function (item, index) { return point(index, item.value); });
    svg.appendChild(element("polygon", {
      points: polygon(series), fill: "rgba(99,102,241,0.25)", stroke: "#818cf8",
      "stroke-width": "2", "stroke-linejoin": "round"
    }));
    series.forEach(function (item) {
      svg.appendChild(element("circle", {
        cx: item.x.toFixed(1), cy: item.y.toFixed(1), r: "3.5",
        fill: "#818cf8", stroke: "#090d16", "stroke-width": "1.5"
      }));
    });
    data.forEach(function (item, index) {
      var position = point(index, 126);
      var anchor = position.x < cx - 10 ? "end" : (position.x > cx + 10 ? "start" : "middle");
      var text = element("text", {
        x: position.x.toFixed(1), y: position.y.toFixed(1),
        "text-anchor": anchor, "dominant-baseline": "middle", fill: "#94a3b8",
        "font-size": "10", "font-family": "SFMono-Regular, Consolas, monospace"
      });
      text.textContent = item.label;
      svg.appendChild(text);
    });
  }

  /* ---------- Alternancia accesible entre caso, video y matriz ---------- */
  function initHeroCardRotator() {
    var rotator = document.getElementById("heroCardRotator");
    if (!rotator) return;

    var slides = Array.prototype.slice.call(rotator.querySelectorAll("[data-hero-slide]"));
    var indicators = Array.prototype.slice.call(rotator.querySelectorAll("[data-hero-slide-to]"));
    var toggle = document.getElementById("heroCardToggle");
    if (slides.length < 2 || !indicators.length || !toggle) return;

    var slideNames = slides.map(function (slide) {
      return slide.getAttribute("data-hero-slide");
    });
    var video = rotator.querySelector("video");
    var videoSlide = video ? video.closest("[data-hero-slide]") : null;
    var videoSlideName = videoSlide ? videoSlide.getAttribute("data-hero-slide") : null;
    var videoPausedByUser = false;

    var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var activeSlide = slides[0].getAttribute("data-hero-slide");
    var pausedByUser = false;
    var focused = false;
    var inView = true;
    var timer = null;
    var interval = Number(rotator.getAttribute("data-interval")) || 8000;
    if (interval < 5000) interval = 5000;

    function clearTimer() {
      if (timer) window.clearTimeout(timer);
      timer = null;
    }

    function canRotate() {
      return !reducedMotion && !pausedByUser && !focused && inView && !document.hidden;
    }

    function ensureVideoSource() {
      if (!video) return;
      var src = video.getAttribute("data-src");
      if (!src || video.getAttribute("src")) return;
      video.setAttribute("src", src);
      if (video.preload === "none") video.preload = "metadata";
      video.load();
    }

    function playVideo() {
      if (!video) return;
      ensureVideoSource();
      var promise = video.play();
      if (promise && typeof promise.catch === "function") promise.catch(function () {});
    }

    function syncVideo(name) {
      if (!video) return;
      if (videoSlideName === name) {
        if (!reducedMotion && !videoPausedByUser) playVideo();
      } else if (!video.paused) {
        video.pause();
      }
    }

    function showSlide(name) {
      activeSlide = name;
      slides.forEach(function (slide) {
        var active = slide.getAttribute("data-hero-slide") === name;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
        if (active) slide.removeAttribute("inert");
        else slide.setAttribute("inert", "");
      });
      indicators.forEach(function (button) {
        var active = button.getAttribute("data-hero-slide-to") === name;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
      });
      syncVideo(name);
    }

    function updateToggle() {
      var label = pausedByUser ? "Reanudar alternancia automática" : "Pausar alternancia automática";
      toggle.setAttribute("aria-label", label);
      toggle.setAttribute("title", label);
      toggle.setAttribute("aria-pressed", pausedByUser ? "true" : "false");
      var icon = toggle.querySelector("use");
      if (icon) icon.setAttribute("href", pausedByUser ? "#i-play" : "#i-pause");
      var screenReaderLabel = toggle.querySelector(".visually-hidden");
      if (screenReaderLabel) screenReaderLabel.textContent = label;
    }

    function scheduleNext() {
      clearTimer();
      if (!canRotate()) return;
      timer = window.setTimeout(function () {
        var index = slideNames.indexOf(activeSlide);
        showSlide(slideNames[(index + 1) % slideNames.length]);
        scheduleNext();
      }, interval);
    }

    indicators.forEach(function (button) {
      button.addEventListener("click", function () {
        showSlide(button.getAttribute("data-hero-slide-to"));
        scheduleNext();
      });
    });
    toggle.addEventListener("click", function () {
      pausedByUser = !pausedByUser;
      updateToggle();
      scheduleNext();
    });
    rotator.addEventListener("focusin", function () { focused = true; scheduleNext(); });
    rotator.addEventListener("focusout", function (event) {
      if (!rotator.contains(event.relatedTarget)) {
        focused = false;
        scheduleNext();
      }
    });
    document.addEventListener("visibilitychange", scheduleNext);

    if (window.IntersectionObserver) {
      var observer = new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) ensureVideoSource();
        scheduleNext();
      }, { threshold: 0.15 });
      observer.observe(rotator);
    }

    if (video) {
      var updateVideoState = function () {
        var paused = video.paused;
        video.classList.toggle("is-paused", paused);
        video.setAttribute("aria-pressed", paused ? "false" : "true");
        video.setAttribute("aria-label", paused
          ? "Reproducir video de demostración del trabajo de CodEugel"
          : "Pausar video de demostración del trabajo de CodEugel");
      };
      var toggleVideo = function () {
        if (video.paused) {
          videoPausedByUser = false;
          playVideo();
        } else {
          videoPausedByUser = true;
          video.pause();
        }
        updateVideoState();
      };
      video.classList.add("is-paused");
      video.addEventListener("click", toggleVideo);
      video.addEventListener("keydown", function (event) {
        if (event.key === " " || event.key === "Enter" || event.key === "Spacebar") {
          event.preventDefault();
          toggleVideo();
        }
      });
      video.addEventListener("play", updateVideoState);
      video.addEventListener("pause", updateVideoState);
      video.addEventListener("playing", updateVideoState);
      if (reducedMotion) {
        video.preload = "auto";
        ensureVideoSource();
      }
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          if (!video.paused) video.pause();
        } else {
          syncVideo(activeSlide);
        }
      });
    }

    showSlide(activeSlide);
    if (reducedMotion) toggle.hidden = true;
    updateToggle();
    scheduleNext();
  }

  /* ---------- Búsqueda, filtros y vistas ---------- */
  function normalize(value) {
    return String(value || "").toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  }

  function initFilters() {
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
    var viewButtons = Array.prototype.slice.call(document.querySelectorAll(".view-btn"));
    var items = Array.prototype.slice.call(document.querySelectorAll("#proyectos [data-category]"));
    var projects = document.getElementById("proyectos");
    var search = document.getElementById("projectSearch");
    var countEl = document.getElementById("filterCount");
    var emptyEl = document.getElementById("emptyState");
    var activeFilter = "all";
    var originalOrder = items.slice();
    if (!items.length || !projects) return null;

    function applyFilters() {
      var query = normalize(search ? search.value : "");
      var visible = 0;
      items.forEach(function (item) {
        var categories = (item.getAttribute("data-category") || "").split(/\s+/);
        var text = normalize(item.textContent);
        var matchesFilter = activeFilter === "all" || categories.indexOf(activeFilter) !== -1;
        var matchesQuery = !query || text.indexOf(query) !== -1;
        var show = matchesFilter && matchesQuery;
        item.hidden = !show;
        if (show) visible += 1;
      });
      if (countEl) countEl.textContent = visible + " de " + items.length + " elementos";
      if (emptyEl) {
        emptyEl.classList.toggle("is-visible", visible === 0);
        emptyEl.textContent = query ? "No encontré coincidencias para «" + search.value.trim() + "». Prueba otro término." : "No hay elementos en esta categoría. Prueba con «Todo».";
      }
    }

    function setFilter(category) {
      activeFilter = category || "all";
      filterButtons.forEach(function (button) {
        button.setAttribute("aria-pressed", button.getAttribute("data-filter") === activeFilter ? "true" : "false");
      });
      applyFilters();
    }

    function setView(view) {
      var selected = view || "list";
      projects.setAttribute("data-view", selected);
      viewButtons.forEach(function (button) {
        button.setAttribute("aria-pressed", button.getAttribute("data-view") === selected ? "true" : "false");
      });

      var ordered = originalOrder.slice();
      if (selected === "timeline") {
        ordered.sort(function (a, b) {
          var aKind = a.getAttribute("data-kind") || "experience";
          var bKind = b.getAttribute("data-kind") || "experience";
          if (aKind !== bKind) return aKind === "project" ? -1 : 1;
          return Number(b.getAttribute("data-start-year") || 0) - Number(a.getAttribute("data-start-year") || 0);
        });
      }
      ordered.forEach(function (item) { projects.insertBefore(item, emptyEl); });
    }

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () { setFilter(button.getAttribute("data-filter")); });
    });
    viewButtons.forEach(function (button) {
      button.addEventListener("click", function () { setView(button.getAttribute("data-view")); });
    });
    if (search) search.addEventListener("input", applyFilters);
    setView("list");
    setFilter("all");
    return { setFilter: setFilter, setView: setView, refresh: applyFilters };
  }

  /* ---------- Paleta de comandos y atajos ---------- */
  function initCommandPalette(explorer) {
    var trigger = document.getElementById("commandTrigger");
    var dialog = document.getElementById("commandPalette");
    var input = document.getElementById("commandSearch");
    var empty = document.getElementById("commandEmpty");
    var search = document.getElementById("projectSearch");
    if (!trigger || !dialog || !input || !explorer || typeof dialog.showModal !== "function") return;

    var options = Array.prototype.slice.call(dialog.querySelectorAll(".command-option"));
    function visibleOptions() { return options.filter(function (option) { return !option.hidden; }); }
    function filterOptions() {
      var query = normalize(input.value);
      var visible = 0;
      options.forEach(function (option) {
        var terms = normalize(option.textContent + " " + (option.getAttribute("data-command-terms") || ""));
        option.hidden = query && terms.indexOf(query) === -1;
        if (!option.hidden) visible += 1;
      });
      if (empty) empty.hidden = visible > 0;
    }
    function openPalette() {
      if (!dialog.open) dialog.showModal();
      input.value = "";
      filterOptions();
      input.focus();
    }
    function goTo(targetSelector) {
      if (!targetSelector) return;
      var target = document.querySelector(targetSelector);
      if (!target) return;
      window.requestAnimationFrame(function () {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        if (!target.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) target.setAttribute("tabindex", "-1");
        if (target.focus) target.focus({ preventScroll: true });
      });
    }

    trigger.addEventListener("click", openPalette);
    input.addEventListener("input", filterOptions);
    options.forEach(function (option) {
      option.addEventListener("click", function () {
        if (search && (option.hasAttribute("data-command-filter") || option.hasAttribute("data-command-view"))) search.value = "";
        if (option.hasAttribute("data-command-filter")) explorer.setFilter(option.getAttribute("data-command-filter"));
        if (option.hasAttribute("data-command-view")) {
          explorer.setView(option.getAttribute("data-command-view"));
          explorer.refresh();
        }
        var target = option.getAttribute("data-command-target");
        var action = option.getAttribute("data-command-action");
        dialog.close();
        if (action === "print") window.setTimeout(function () { window.print(); }, 0);
        else goTo(target);
      });
    });

    dialog.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
        if (event.key === "Enter" && event.target === input) {
          var first = visibleOptions()[0];
          if (first) { event.preventDefault(); first.click(); }
        }
        return;
      }
      var visible = visibleOptions();
      if (!visible.length) return;
      event.preventDefault();
      var current = visible.indexOf(document.activeElement);
      var direction = event.key === "ArrowDown" ? 1 : -1;
      var next = current < 0 ? (direction > 0 ? 0 : visible.length - 1) : (current + direction + visible.length) % visible.length;
      visible[next].focus();
    });

    document.addEventListener("keydown", function (event) {
      var target = event.target;
      var isEditing = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.open) dialog.close(); else openPalette();
        return;
      }
      if (dialog.open || isEditing || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === "/" && search) {
        event.preventDefault();
        search.focus();
      } else if (event.key === "1") explorer.setView("list");
      else if (event.key === "2") explorer.setView("grid");
      else if (event.key === "3") explorer.setView("timeline");
    });
  }

  /* ---------- Entrada suave al recorrer ---------- */
  function initScrollReveal() {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var elements = document.querySelectorAll("#proyectos .project-card, .layout-grid > .stack > .panel, .contact-card");
    if (!elements.length) return;
    document.documentElement.classList.add("has-reveal");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in-view");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    elements.forEach(function (element) {
      element.classList.add("reveal-item");
      observer.observe(element);
    });
  }

  /* ---------- Copiar correo ---------- */
  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2000);
  }

  function fallbackCopy(text) {
    var input = document.createElement("input");
    input.type = "text";
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    try { document.execCommand("copy"); } catch (e) { /* sin portapapeles */ }
    document.body.removeChild(input);
  }

  function initCopy() {
    var buttons = document.querySelectorAll("[data-email]");
    if (!buttons.length) return;

    buttons.forEach(function (btn) {
      var email = btn.getAttribute("data-email") || "codeugel@gmail.com";
      btn.addEventListener("click", function () {
        function done() { showToast("Correo copiado al portapapeles"); }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(done, function () {
            fallbackCopy(email);
            done();
          });
        } else {
          fallbackCopy(email);
          done();
        }
      });
    });
  }

  /* ---------- Giro interactivo del retrato al logo ---------- */
  function initAvatarFlip() {
    var smallScreen = window.matchMedia("(max-width: 639px)");

    document.querySelectorAll("[data-avatar-flip]").forEach(function (button) {
      var portrait = button.querySelector(".avatar-face--portrait");
      var logo = button.querySelector(".avatar-face--logo");

      function syncState() {
        var staticMobile = smallScreen.matches;
        if (staticMobile) button.classList.remove("is-flipped");
        var flipped = !staticMobile && button.classList.contains("is-flipped");

        button.disabled = staticMobile;
        if (staticMobile) {
          button.setAttribute("aria-label", "Retrato de Eugel Brito");
          button.removeAttribute("aria-pressed");
        } else {
          button.setAttribute("aria-pressed", flipped ? "true" : "false");
          button.setAttribute("aria-label", flipped ? "Mostrar foto de perfil" : "Mostrar logo CodEugel");
        }
        if (portrait) portrait.setAttribute("aria-hidden", flipped ? "true" : "false");
        if (logo) logo.setAttribute("aria-hidden", flipped ? "false" : "true");
      }

      button.addEventListener("click", function () {
        if (smallScreen.matches) return;
        button.classList.toggle("is-flipped");
        syncState();
      });
      syncState();
      if (typeof smallScreen.addEventListener === "function") {
        smallScreen.addEventListener("change", syncState);
      } else if (typeof smallScreen.addListener === "function") {
        smallScreen.addListener(syncState);
      }
    });
  }

  /* ---------- Avatar con respaldo tipográfico ---------- */
  function initAvatarFallback() {
    document.querySelectorAll("img[data-avatar]").forEach(function (img) {
      img.addEventListener("error", function () {
        img.remove();
      }, { once: true });
    });
  }

  /* ---------- Reproductores de video de casos de estudio ---------- */
  function initCaseVideos() {
    var dialog = document.getElementById("caseVideoDialog");
    if (!dialog) return;

    var title = document.getElementById("caseVideoTitle");
    var player = dialog.querySelector("video");
    var source = player && player.querySelector("source");
    var closeButton = dialog.querySelector("[data-video-close]");
    if (!player || !source || !title) return;

    document.querySelectorAll(".case-details-row").forEach(function (row) {
      var details = row.querySelector("details");
      if (!details) return;
      function syncExpandedState() { row.classList.toggle("is-open", details.open); }
      details.addEventListener("toggle", syncExpandedState);
      syncExpandedState();
    });

    function stopAndReset() {
      player.pause();
      source.removeAttribute("src");
      player.load();
    }

    document.querySelectorAll("[data-video-src][data-video-title]").forEach(function (button) {
      button.addEventListener("click", function () {
        var videoSrc = button.getAttribute("data-video-src");
        if (!videoSrc) return;
        title.textContent = button.getAttribute("data-video-title") || "Video del caso";
        source.setAttribute("src", videoSrc);
        player.load();
        if (typeof dialog.showModal === "function") dialog.showModal();
        var playRequest = player.play();
        if (playRequest && typeof playRequest.catch === "function") {
          playRequest.catch(function () { /* El visitante puede iniciar el video con los controles. */ });
        }
      });
    });

    if (closeButton) closeButton.addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("close", stopAndReset);
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        var bounds = dialog.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
          dialog.close();
        }
      }
    });
  }

  /* ---------- Año dinámico ---------- */
  function initYear() {
    var el = document.getElementById("year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  /* ---------- Enlaces de WhatsApp con mensaje por defecto ---------- */
  function initWhatsApp() {
    document.querySelectorAll("[data-wa]").forEach(function (link) {
      var msg = link.getAttribute("data-wa") || "";
      var href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
      link.setAttribute("href", href);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    buildRadar();
    initHeroCardRotator();
    var explorer = initFilters();
    initCommandPalette(explorer);
    initScrollReveal();
    initCopy();
    initAvatarFlip();
    initCaseVideos();
    initAvatarFallback();
    initYear();
    initWhatsApp();
  });
})();
