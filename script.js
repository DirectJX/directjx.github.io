(function () {
  "use strict";

  var grid = document.getElementById("iso-grid");
  var searchInput = document.getElementById("search");
  var countEl = document.getElementById("result-count");
  var emptyEl = document.getElementById("empty");
  var errorEl = document.getElementById("load-error");
  var statTotal = document.getElementById("stat-total");
  var statHash = document.getElementById("stat-hash");
  var navToggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("nav");
  var yearEl = document.getElementById("year");

  var isos = [];

  /* ---------- utilidades ---------- */
  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function isSafeUrl(url) {
    return typeof url === "string" && /^https:\/\//i.test(url);
  }

  function isHexColor(value) {
    return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  /* ---------- tarjetas ---------- */
  function createHashRow(sha256) {
    var wrap = el("div", "hash");
    if (!sha256) {
      wrap.appendChild(el("span", "pending", "Pendiente de publicar"));
      return wrap;
    }
    var code = el("code", null, sha256);
    code.title = sha256;
    var btn = el("button", "copy-btn", "Copiar");
    btn.type = "button";
    btn.addEventListener("click", function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(sha256).then(function () {
        btn.textContent = "¡Copiado!";
        setTimeout(function () {
          btn.textContent = "Copiar";
        }, 1500);
      });
    });
    wrap.appendChild(code);
    wrap.appendChild(btn);
    return wrap;
  }

  function createCard(iso) {
    var card = el("article", "iso-card");

    var cover = el("div", "iso-cover");
    var colors = Array.isArray(iso.colors) ? iso.colors : [];
    if (isHexColor(colors[0]) && isHexColor(colors[1])) {
      cover.style.background =
        "linear-gradient(135deg, " + colors[0] + ", " + colors[1] + ")";
    } else {
      cover.style.background = "linear-gradient(135deg, #2f8f46, #49b265)";
    }
    var emoji = el("span", null, iso.emoji || "💿");
    emoji.setAttribute("aria-hidden", "true");
    cover.appendChild(emoji);
    cover.appendChild(
      el("span", "badge", iso.source === "release" ? "Alojada aquí" : "Enlace oficial")
    );
    card.appendChild(cover);

    var content = el("div", "iso-content");
    content.appendChild(el("h3", null, iso.name));
    if (iso.version) content.appendChild(el("div", "version", iso.version));
    content.appendChild(el("p", null, iso.description));

    var meta = el("dl", "meta");
    meta.appendChild(el("dt", null, "Tamaño"));
    var sizeDd = el("dd");
    if (iso.size) {
      sizeDd.textContent = iso.size;
    } else {
      sizeDd.appendChild(el("span", "pending", "Sin indicar"));
    }
    meta.appendChild(sizeDd);
    meta.appendChild(el("dt", null, "SHA256"));
    var hashDd = el("dd");
    hashDd.appendChild(createHashRow(iso.sha256));
    meta.appendChild(hashDd);
    content.appendChild(meta);

    var link = el(
      "a",
      "download",
      iso.source === "release" ? "Descargar" : "Ir a la descarga oficial"
    );
    if (isSafeUrl(iso.url)) {
      link.href = iso.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    content.appendChild(link);

    card.appendChild(content);
    return card;
  }

  /* ---------- render y búsqueda ---------- */
  function render(list) {
    grid.replaceChildren();
    list.forEach(function (iso) {
      grid.appendChild(createCard(iso));
    });
    emptyEl.hidden = list.length > 0 || isos.length === 0;
    countEl.textContent =
      isos.length === 0
        ? ""
        : list.length === isos.length
        ? isos.length + (isos.length === 1 ? " ISO disponible" : " ISOs disponibles")
        : list.length + " de " + isos.length + " ISOs";
  }

  function applyFilter() {
    var query = normalize(searchInput.value).trim();
    if (!query) {
      render(isos);
      return;
    }
    var words = query.split(/\s+/);
    var filtered = isos.filter(function (iso) {
      var haystack = normalize(
        [iso.name, iso.version, iso.description, (iso.tags || []).join(" ")].join(" ")
      );
      return words.every(function (w) {
        return haystack.indexOf(w) !== -1;
      });
    });
    render(filtered);
  }

  function updateStats() {
    statTotal.textContent = String(isos.length);
    statHash.textContent = String(
      isos.filter(function (i) {
        return Boolean(i.sha256);
      }).length
    );
  }

  /* ---------- carga de datos ---------- */
  function load() {
    fetch("isos.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        isos = Array.isArray(data) ? data : [];
        updateStats();
        applyFilter();
      })
      .catch(function () {
        errorEl.hidden = false;
        countEl.textContent = "";
      });
  }

  /* ---------- menú móvil ---------- */
  function setMenu(open) {
    nav.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  }

  navToggle.addEventListener("click", function () {
    setMenu(!nav.classList.contains("open"));
  });

  nav.addEventListener("click", function (event) {
    if (event.target.tagName === "A") setMenu(false);
  });

  /* ---------- inicio ---------- */
  searchInput.addEventListener("input", applyFilter);
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  load();
})();
