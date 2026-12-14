/* ==========================================================================
   PATRIMONIO NATURAL Y CULTURAL DE SAN MIGUEL CENTRO, EL SALVADOR
   JavaScript Vanilla: Mundos ambientales, Animaciones, Galería curatorial,
   Filtros, Códigos QR y Visor directo de Entregables (PDF / Word)
   ========================================================================== */

(() => {
  "use strict";

  document.documentElement.classList.add("js-ready");

  /* ------------------------------------------------------------------------
     0. Polyfill condicional de Popover API (solo si el navegador lo requiere)
     ------------------------------------------------------------------------ */
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    const polyfillScript = document.createElement("script");
    polyfillScript.src = "https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js";
    polyfillScript.defer = true;
    document.head.appendChild(polyfillScript);
  }

  /* ------------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------------ */
  const normalizeText = (value) =>
    (value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  let toastTimer = null;
  const showToast = (message) => {
    const toast = document.getElementById("toast-status");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  };

  /* ------------------------------------------------------------------------
     1. Cambio ambiental dinámico al recorrer cada mundo (Inicio / Cuevas / Museo)
     ------------------------------------------------------------------------ */
  const initAmbientWorlds = () => {
    const zones = Array.from(document.querySelectorAll("[data-ambient-zone]"));
    const indicator = document.getElementById("indicador-mundo");
    if (zones.length === 0) return;

    const labels = {
      inicio: "Catálogo Patrimonial",
      natural: "Agua y Cuevas · Moncagua",
      cultural: "Arqueología e Historia · Museo",
      hallazgos: "Hallazgos de Campo",
      conservacion: "Propuestas de Conservación",
      fuentes: "Fuentes y Créditos",
      entregables: "Entregables por Etapa"
    };

    const applyAmbient = (zoneName) => {
      const themeKey = zoneName === "natural" || zoneName === "cultural" ? zoneName : "inicio";
      document.body.dataset.ambient = themeKey;
      if (indicator && labels[zoneName]) {
        indicator.textContent = labels[zoneName];
      }
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible.length > 0) {
            const zoneName = visible[0].target.dataset.ambientZone || "inicio";
            applyAmbient(zoneName);
          }
        },
        {
          rootMargin: "-25% 0px -55% 0px",
          threshold: [0.05, 0.2, 0.45]
        }
      );

      for (const zone of zones) {
        observer.observe(zone);
      }
    }
  };

  /* ------------------------------------------------------------------------
     2. Animaciones fluidas: fallback para barra de progreso y reveal al scroll
     ------------------------------------------------------------------------ */
  const initFluidMotion = () => {
    const prefersMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

    // Fallback de barra de progreso si el navegador no soporta animation-timeline: scroll()
    const progressBar = document.getElementById("barra-progreso");
    if (progressBar && (!CSS.supports("animation-timeline", "scroll()") || !prefersMotion)) {
      let ticking = false;
      const updateProgress = () => {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        progressBar.style.setProperty("--scroll-progress", ratio.toFixed(4));
        ticking = false;
      };
      updateProgress();
      window.addEventListener(
        "scroll",
        () => {
          if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateProgress);
          }
        },
        { passive: true }
      );
    }

    // Fallback de reveals para navegadores sin animation-timeline: view()
    const supportsViewTimeline = CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
    const revealItems = Array.from(document.querySelectorAll(".reveal-item"));

    if (!supportsViewTimeline && prefersMotion && "IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );

      for (const item of revealItems) {
        revealObserver.observe(item);
      }
    } else {
      for (const item of revealItems) {
        item.classList.add("is-visible");
      }
    }
  };

  /* ------------------------------------------------------------------------
     3. Navegación fija superior adaptativa + Scrollspy
     ------------------------------------------------------------------------ */
  const initNavigation = () => {
    const header = document.getElementById("encabezado-sitio");
    const inner = header?.querySelector(".header-inner");
    const menu = document.getElementById("site-menu");
    if (!header || !inner || !menu) return;

    const dropdowns = Array.from(menu.querySelectorAll(".nav-dropdown")).map((item) => ({
      item,
      trigger: item.querySelector(".dropdown-trigger"),
      submenu: item.querySelector(".dropdown-list"),
      isHoverPreview: false
    })).filter((d) => d.trigger && d.submenu);

    let lastHeaderWidth = 0;

    const syncSubmenusState = (wide) => {
      for (const d of dropdowns) {
        if (wide) {
          d.submenu.setAttribute("popover", "auto");
          d.submenu.hidden = false;
        } else {
          d.submenu.removeAttribute("popover");
          d.submenu.hidden = true;
        }
        d.trigger.setAttribute("aria-expanded", "false");
        d.isHoverPreview = false;
      }
    };

    const updateNavLayout = (forceMeasure = false) => {
      const currentWidth = header.clientWidth;
      const isWideNow = header.classList.contains("is-wide");

      if (!forceMeasure && !isWideNow && currentWidth <= lastHeaderWidth) {
        return;
      }
      lastHeaderWidth = currentWidth;

      const wasOpen =
        !isWideNow &&
        typeof menu.matches === "function" &&
        (() => {
          try {
            return menu.matches(":popover-open");
          } catch {
            return false;
          }
        })();

      header.classList.add("is-measuring");
      header.classList.add("is-wide");
      menu.removeAttribute("popover");
      for (const d of dropdowns) d.submenu.hidden = true;

      const fitsInline = inner.scrollWidth <= inner.clientWidth + 1;

      if (fitsInline) {
        header.classList.add("is-wide");
        menu.removeAttribute("popover");
        syncSubmenusState(true);
      } else {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        syncSubmenusState(false);
        if (wasOpen && typeof menu.showPopover === "function") {
          try {
            menu.showPopover();
          } catch {
            // Ignorar si aún carga el polyfill
          }
        }
      }

      window.requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
      });
    };

    updateNavLayout(true);

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(() => updateNavLayout(false));
      observer.observe(header);
      observer.observe(menu);
    } else {
      window.addEventListener("resize", () => updateNavLayout(true));
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => updateNavLayout(true));
    }

    // Interacción para cada submenú desplegable (Patrimonio y Entregables)
    for (const d of dropdowns) {
      d.trigger.addEventListener("click", (event) => {
        if (!header.classList.contains("is-wide")) {
          event.preventDefault();
          d.submenu.hidden = !d.submenu.hidden;
          d.trigger.setAttribute("aria-expanded", String(!d.submenu.hidden));
        } else if (d.isHoverPreview) {
          d.isHoverPreview = false;
          event.preventDefault();
        }
      });

      d.submenu.addEventListener("toggle", (event) => {
        if (!header.classList.contains("is-wide")) return;
        const opened = event.newState === "open";
        d.trigger.setAttribute("aria-expanded", String(opened));
        if (!opened) {
          d.isHoverPreview = false;
          return;
        }
        if (!CSS.supports("position-area", "block-end")) {
          const triggerRect = d.trigger.getBoundingClientRect();
          const menuRect = d.submenu.getBoundingClientRect();
          let top = triggerRect.bottom + 8;
          if (top + menuRect.height > window.innerHeight - 12) {
            top = Math.max(12, triggerRect.top - menuRect.height - 8);
          }
          const left = Math.max(12, Math.min(triggerRect.right - menuRect.width, window.innerWidth - menuRect.width - 12));
          d.submenu.style.top = `${top}px`;
          d.submenu.style.left = `${left}px`;
        }
      });

      d.item.addEventListener("pointerenter", (event) => {
        if (!header.classList.contains("is-wide")) return;
        if (!window.matchMedia("(hover: hover)").matches || event.pointerType === "touch") return;
        if (typeof d.submenu.showPopover === "function" && !d.submenu.matches(":popover-open")) {
          try {
            d.isHoverPreview = true;
            d.submenu.showPopover({ source: d.trigger });
          } catch {
            try {
              d.submenu.showPopover();
            } catch {
              // Ignorar
            }
          }
        }
      });

      d.item.addEventListener("pointerleave", () => {
        if (!header.classList.contains("is-wide") || !d.isHoverPreview) return;
        d.isHoverPreview = false;
        if (typeof d.submenu.hidePopover === "function") {
          try {
            d.submenu.hidePopover();
          } catch {
            // Ya cerrado
          }
        }
      });

      d.item.addEventListener("focusout", (event) => {
        if (!header.classList.contains("is-wide")) return;
        if (event.relatedTarget && !d.item.contains(event.relatedTarget)) {
          if (typeof d.submenu.hidePopover === "function" && d.submenu.matches(":popover-open")) {
            try {
              d.submenu.hidePopover();
            } catch {
              // Ignorar
            }
          }
        }
      });
    }

    menu.addEventListener("click", (event) => {
      const link = event.target.closest("a.nav-link, a.dropdown-link");
      if (!link) return;
      if (header.classList.contains("is-wide")) {
        for (const d of dropdowns) {
          if (typeof d.submenu.hidePopover === "function") {
            try {
              d.submenu.hidePopover();
            } catch {
              // Ya cerrado
            }
          }
        }
      } else if (typeof menu.hidePopover === "function") {
        try {
          menu.hidePopover();
        } catch {
          // Ya cerrado
        }
      }
    });

    const navLinks = Array.from(menu.querySelectorAll("a.nav-link"));
    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute("href")?.slice(1);
        const section = id ? document.getElementById(id) : null;
        return section ? { link, section } : null;
      })
      .filter(Boolean);

    const setActiveLink = (activeLink) => {
      for (const { link } of sections) {
        if (link === activeLink) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    };

    if ("IntersectionObserver" in window && sections.length > 0) {
      const spy = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible.length > 0) {
            const match = sections.find((item) => item.section === visible[0].target);
            if (match) setActiveLink(match.link);
          }
        },
        {
          rootMargin: "-20% 0px -65% 0px",
          threshold: [0.05, 0.25, 0.5]
        }
      );

      for (const { section } of sections) {
        spy.observe(section);
      }
    }
  };

  /* ------------------------------------------------------------------------
     4. Fallback inteligente de imágenes (.jpg -> .jpeg -> fondo ambiental o tarjeta)
     ------------------------------------------------------------------------ */
  const createPlaceholderNode = (img) => {
    const theme = img.dataset.theme === "natural" ? "natural" : img.dataset.theme === "cultural" ? "cultural" : "default";
    const title = img.dataset.placeholderTitle || "Fotografía de trabajo de campo";
    const expectedFile = img.dataset.placeholderFile || img.getAttribute("src") || "img/fotografia.jpg";

    const wrapper = document.createElement("div");
    wrapper.className = `img-placeholder img-placeholder--${theme}`;
    wrapper.setAttribute("role", "img");
    wrapper.setAttribute("aria-label", `${title}. Coloca la fotografía en ${expectedFile}`);

    wrapper.innerHTML = `
      <span class="img-placeholder__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
          <circle cx="12" cy="13" r="4"/>
        </svg>
      </span>
      <span class="img-placeholder__title"></span>
      <span class="img-placeholder__file"></span>
    `;

    wrapper.querySelector(".img-placeholder__title").textContent = title;
    wrapper.querySelector(".img-placeholder__file").textContent = expectedFile;
    return wrapper;
  };

  const initImageFallbacks = () => {
    const managedImages = document.querySelectorAll("img[data-placeholder-file], img[data-ambient-fallback]");

    const handleImageError = (img) => {
      // 1) Probar extensión .jpeg si existe
      const jpegFallback = img.dataset.fallbackJpeg;
      if (jpegFallback && !img.dataset.triedJpeg) {
        img.dataset.triedJpeg = "true";
        img.src = jpegFallback;
        return;
      }

      // 2) En portales de inicio, usar fotografía ambiental si aún no se subió la foto de campo
      const ambientFallback = img.dataset.ambientFallback;
      if (ambientFallback && !img.dataset.triedAmbient) {
        img.dataset.triedAmbient = "true";
        img.src = ambientFallback;
        return;
      }

      // 3) En galerías de evidencia, mostrar tarjeta visual elegante con la ruta esperada
      if (img.dataset.placeholderApplied === "true") return;
      img.dataset.placeholderApplied = "true";

      const parentButton = img.closest(".gallery-item");
      if (parentButton) {
        parentButton.classList.add("is-placeholder");
        parentButton.setAttribute("aria-disabled", "true");
      }

      const placeholder = createPlaceholderNode(img);
      img.replaceWith(placeholder);
    };

    for (const img of managedImages) {
      img.addEventListener("error", () => handleImageError(img));
      if (img.complete && img.naturalWidth === 0) {
        handleImageError(img);
      }
    }
  };

  /* ------------------------------------------------------------------------
     5. Galería curatorial por temática (Museo Regional de Oriente)
     ------------------------------------------------------------------------ */
  const initCuratedGallery = () => {
    const tabs = Array.from(document.querySelectorAll(".gallery-tab[data-gallery-filter]"));
    const cards = Array.from(document.querySelectorAll("#galeria-museo .gallery-card"));
    if (tabs.length === 0 || cards.length === 0) return;

    const applyGalleryFilter = (category) => {
      let visibleIndex = 0;
      for (const card of cards) {
        const categories = (card.dataset.galleryCat || "").split(/\s+/).filter(Boolean);
        const show =
          category === "destacadas"
            ? card.dataset.featured === "true"
            : categories.includes(category);
        card.classList.remove("is-entering");
        card.classList.toggle("is-gallery-hidden", !show);
        if (show) {
          card.style.setProperty("--card-idx", String(visibleIndex));
          visibleIndex += 1;
          void card.offsetWidth;
          card.classList.add("is-entering");
        }
      }
    };

    for (const tab of tabs) {
      tab.addEventListener("click", () => {
        const selected = tab.dataset.galleryFilter || "destacadas";
        for (const btn of tabs) {
          const isCurrent = btn === tab;
          btn.classList.toggle("is-active", isCurrent);
          btn.setAttribute("aria-pressed", String(isCurrent));
        }
        applyGalleryFilter(selected);
      });
    }
  };

  /* ------------------------------------------------------------------------
     6. Buscador y filtros globales del catálogo
     ------------------------------------------------------------------------ */
  const initCatalogFilters = () => {
    const filterButtons = Array.from(document.querySelectorAll(".filter-pill[data-filter]"));
    const searchInput = document.getElementById("buscador-fichas");
    const clearButton = document.getElementById("limpiar-busqueda");
    const resetButton = document.getElementById("restablecer-filtros");
    const statusText = document.getElementById("estado-busqueda");
    const emptyState = document.getElementById("sin-resultados");
    const catalogItems = Array.from(document.querySelectorAll("[data-catalog-item]"));
    const summaryCards = Array.from(document.querySelectorAll("#tarjetas-resumen [data-catalog-item]"));

    if (!searchInput || catalogItems.length === 0) return;

    let activeFilter = "todos";

    const applyFilters = () => {
      const query = normalizeText(searchInput.value);
      if (clearButton) {
        clearButton.hidden = query.length === 0 && activeFilter === "todos";
      }

      for (const item of catalogItems) {
        const type = item.dataset.type || "";
        const searchable = normalizeText(`${item.dataset.keywords || ""} ${item.textContent || ""}`);
        const matchesType = activeFilter === "todos" || type === activeFilter;
        const matchesQuery = query.length === 0 || searchable.includes(query);

        item.classList.toggle("is-filtered-out", !(matchesType && matchesQuery));
      }

      const visibleCount = summaryCards.filter((card) => !card.classList.contains("is-filtered-out")).length;

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }

      if (statusText) {
        const filterLabel =
          activeFilter === "natural"
            ? "en Patrimonio Natural"
            : activeFilter === "cultural"
              ? "en Patrimonio Cultural"
              : "en todo el catálogo";
        const querySuffix = query ? ` para «${searchInput.value.trim()}»` : "";
        statusText.textContent = `Mostrando ${visibleCount} de ${summaryCards.length} fichas ${filterLabel}${querySuffix}.`;
      }
    };

    for (const button of filterButtons) {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter || "todos";
        for (const btn of filterButtons) {
          const isSelected = btn === button;
          btn.classList.toggle("is-active", isSelected);
          btn.setAttribute("aria-pressed", String(isSelected));
        }
        applyFilters();
      });
    }

    searchInput.addEventListener("input", applyFilters);

    const resetAll = () => {
      activeFilter = "todos";
      searchInput.value = "";
      for (const btn of filterButtons) {
        const isAll = btn.dataset.filter === "todos";
        btn.classList.toggle("is-active", isAll);
        btn.setAttribute("aria-pressed", String(isAll));
      }
      applyFilters();
      searchInput.focus();
    };

    clearButton?.addEventListener("click", resetAll);
    resetButton?.addEventListener("click", resetAll);

    document.addEventListener("click", (event) => {
      const tag = event.target.closest(".keyword-tag[data-keyword-search]");
      if (!tag) return;
      const keyword = tag.dataset.keywordSearch || "";
      activeFilter = "todos";
      for (const btn of filterButtons) {
        const isAll = btn.dataset.filter === "todos";
        btn.classList.toggle("is-active", isAll);
        btn.setAttribute("aria-pressed", String(isAll));
      }
      searchInput.value = keyword;
      applyFilters();
      document.querySelector(".catalog-search-bar")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    applyFilters();
  };

  /* ------------------------------------------------------------------------
     7. Generación automática de códigos QR por ficha + copiado de enlace
     ------------------------------------------------------------------------ */
  const initQrCodes = () => {
    const qrContainers = document.querySelectorAll(".qr-canvas[data-qr-target]");
    const baseUrl = window.location.href.split("#")[0];

    for (const container of qrContainers) {
      const targetId = container.dataset.qrTarget;
      const code = container.dataset.qrCode || targetId;
      const targetUrl = targetId === "page" ? baseUrl : `${baseUrl}#${targetId}`;

      if (typeof window.qrcode === "function") {
        try {
          const qr = window.qrcode(0, "M");
          qr.addData(targetUrl);
          qr.make();
          container.innerHTML = qr.createSvgTag({ scalable: true, margin: 2 });
          const svg = container.querySelector("svg");
          if (svg) {
            svg.setAttribute("role", "img");
            svg.setAttribute("aria-label", `Código QR hacia la ficha ${code}`);
          }
        } catch {
          container.textContent = code;
        }
      } else {
        container.innerHTML = `<span style="font-size:0.75rem;text-align:center;color:#475569;padding:0.5rem;">QR disponible con conexión (${code})</span>`;
      }
    }

    document.addEventListener("click", async (event) => {
      const copyBtn = event.target.closest(".qr-copy-btn[data-copy-anchor]");
      if (!copyBtn) return;
      const anchor = copyBtn.dataset.copyAnchor;
      const fullUrl = anchor === "page" ? window.location.href.split("#")[0] : `${window.location.href.split("#")[0]}#${anchor}`;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(fullUrl);
        } else {
          const temp = document.createElement("textarea");
          temp.value = fullUrl;
          temp.setAttribute("readonly", "");
          temp.style.position = "absolute";
          temp.style.left = "-9999px";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          temp.remove();
        }
        showToast("Enlace directo de la ficha copiado al portapapeles.");
      } catch {
        showToast("No fue posible copiar automáticamente; puedes usar la barra de direcciones.");
      }
    });
  };

  /* ------------------------------------------------------------------------
     9. Previsualización directa en página de Entregables (PDF y Word .docx)
     ------------------------------------------------------------------------ */
  const initInlineDeliverables = () => {
    const viewers = Array.from(document.querySelectorAll("[data-inline-doc]"));

    // Detectar automáticamente la URL real publicada en GitHub Pages / Netlify para Etapa 4
    const webUrlText = document.getElementById("texto-enlace-web");
    const webUrlLink = document.getElementById("enlace-github-pages");
    if (window.location.protocol.startsWith("http") && webUrlText && webUrlLink) {
      const liveSiteUrl = new URL("index.html", window.location.href).href;
      webUrlText.innerHTML = `<code>${liveSiteUrl}</code>`;
      webUrlLink.href = liveSiteUrl;
    }

    // Botón de impresión/exportación PDF para la Tabla de Autoevaluación
    document.getElementById("btn-imprimir-autoeval")?.addEventListener("click", () => {
      window.print();
    });

    // Botón de video de Etapa 6
    const videoBtn = document.getElementById("btn-enlace-video");
    videoBtn?.addEventListener("click", () => {
      const url = videoBtn.dataset.videoUrl?.trim();
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        showToast("Cuando suban el video a YouTube o Drive, agrega el enlace en data-video-url.");
      }
    });

    if (viewers.length === 0) return;

    const updateParentLinks = (viewer, url) => {
      const block = viewer.closest("article, section");
      if (!block || !url) return;
      const openA = block.querySelector("[data-doc-open]");
      const dlA = block.querySelector("[data-doc-download]");
      if (openA) openA.href = url;
      if (dlA) dlA.href = url;
    };

    const renderPdfInline = (viewer, url, label) => {
      viewer.innerHTML = "";
      viewer.classList.add("is-loaded");
      const iframe = document.createElement("iframe");
      iframe.className = "inline-doc-iframe";
      iframe.title = label || "Previsualización de documento PDF";
      iframe.loading = "lazy";
      iframe.src = `${url}#view=FitH`;
      viewer.appendChild(iframe);
    };

    const renderDocxInline = async (viewer, arrayBuffer) => {
      if (!window.docx || typeof window.docx.renderAsync !== "function") return false;
      viewer.innerHTML = "";
      viewer.classList.add("is-loaded");
      const host = document.createElement("div");
      host.className = "inline-doc-docx";
      viewer.appendChild(host);
      try {
        await window.docx.renderAsync(arrayBuffer, host, null, {
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          breakPages: true
        });
        return true;
      } catch {
        viewer.classList.remove("is-loaded");
        return false;
      }
    };

    const renderPendingSlot = (viewer, pdfPath, docxPath, label, isFileProtocol) => {
      viewer.classList.remove("is-loaded");
      viewer.innerHTML = "";

      const box = document.createElement("div");
      box.className = "inline-doc-empty";

      const textWrap = document.createElement("div");
      textWrap.className = "inline-doc-empty__text";
      textWrap.innerHTML = isFileProtocol
        ? `<strong>Documento listo para mostrarse aquí (${label})</strong>
           Guarda tu archivo en <code>${pdfPath}</code> (o <code>${docxPath}</code>). Al publicarlo en GitHub Pages o Netlify se previsualizará automáticamente, o puedes cargarlo ahora desde tu equipo:`
        : `<strong>Documento pendiente en la carpeta del proyecto</strong>
           Sube tu archivo como <code>${pdfPath}</code> o <code>${docxPath}</code> para que aparezca visible directamente aquí.`;

      const actions = document.createElement("div");
      actions.className = "inline-doc-empty__actions";

      if (isFileProtocol && pdfPath) {
        const tryBtn = document.createElement("button");
        tryBtn.type = "button";
        tryBtn.className = "btn btn-primary btn-xs";
        tryBtn.textContent = "Mostrar PDF de la carpeta";
        tryBtn.addEventListener("click", () => {
          renderPdfInline(viewer, pdfPath, label);
          updateParentLinks(viewer, pdfPath);
        });
        actions.appendChild(tryBtn);
      }

      const pickerLabel = document.createElement("label");
      pickerLabel.className = "btn btn-outline btn-xs doc-local-picker";
      pickerLabel.textContent = "Ver PDF / Word local aquí";
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      fileInput.hidden = true;

      fileInput.addEventListener("change", async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        const lower = file.name.toLowerCase();
        if (lower.endsWith(".pdf")) {
          const blobUrl = URL.createObjectURL(file);
          renderPdfInline(viewer, blobUrl, file.name);
          updateParentLinks(viewer, blobUrl);
        } else if (lower.endsWith(".docx")) {
          const buffer = await file.arrayBuffer();
          const ok = await renderDocxInline(viewer, buffer);
          if (!ok) {
            showToast("Se requiere conexión a internet para renderizar Word (.docx) en el navegador.");
          } else {
            const blobUrl = URL.createObjectURL(file);
            updateParentLinks(viewer, blobUrl);
          }
        }
        fileInput.value = "";
      });

      pickerLabel.appendChild(fileInput);
      actions.appendChild(pickerLabel);
      box.appendChild(textWrap);
      box.appendChild(actions);
      viewer.appendChild(box);
    };

    const base64ToArrayBuffer = (base64) => {
      const binary = window.atob(base64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes.buffer;
    };

    const hydrateViewer = async (viewer) => {
      if (viewer.dataset.hydrated === "true") return;
      viewer.dataset.hydrated = "true";

      const readyType = viewer.dataset.ready || "";
      const pdfUrl = viewer.dataset.docPdf || "";
      const docxUrl = viewer.dataset.docDocx || "";
      const localKey = viewer.dataset.localKey || "";
      const label = viewer.dataset.docLabel || "Documento del proyecto";

      // PDF ya embebido directamente en el HTML (funciona al instante en file:// y https://)
      if (readyType === "pdf") {
        return;
      }

      // DOCX ya vinculado en la carpeta: intentar fetch (HTTP/HTTPS) o respaldo local (file://)
      if (readyType === "docx") {
        if (window.location.protocol.startsWith("http") && docxUrl) {
          try {
            const res = await fetch(docxUrl, { cache: "no-store" });
            if (res.ok) {
              const buffer = await res.arrayBuffer();
              const ok = await renderDocxInline(viewer, buffer);
              if (ok) return;
            }
          } catch {
            // Usar respaldo local si falla
          }
        }

        const localB64 = localKey && window.LOCAL_DOCX_PREVIEWS ? window.LOCAL_DOCX_PREVIEWS[localKey] : "";
        if (localB64) {
          const ok = await renderDocxInline(viewer, base64ToArrayBuffer(localB64));
          if (ok) return;
        }
      }

      // En servidor HTTP/HTTPS (GitHub Pages / Netlify / servidor local): carga automática directa
      if (window.location.protocol.startsWith("http")) {
        if (pdfUrl) {
          try {
            const res = await fetch(pdfUrl, { method: "HEAD", cache: "no-store" });
            if (res.ok) {
              renderPdfInline(viewer, pdfUrl, label);
              updateParentLinks(viewer, pdfUrl);
              return;
            }
          } catch {
            // Probar .docx
          }
        }

        if (docxUrl) {
          try {
            const res = await fetch(docxUrl, { cache: "no-store" });
            if (res.ok) {
              const buffer = await res.arrayBuffer();
              const ok = await renderDocxInline(viewer, buffer);
              if (ok) {
                updateParentLinks(viewer, docxUrl);
                return;
              }
            }
          } catch {
            // Mostrar aviso limpio
          }
        }

        renderPendingSlot(viewer, pdfUrl, docxUrl, label, false);
        return;
      }

      // En apertura directa file:// sin servidor: evitar iframes rotos si aún no existen los archivos
      renderPendingSlot(viewer, pdfUrl, docxUrl, label, true);
    };

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries, observer) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              hydrateViewer(entry.target);
              observer.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "250px 0px" }
      );
      for (const v of viewers) obs.observe(v);
    } else {
      for (const v of viewers) hydrateViewer(v);
    }
  };

  /* ------------------------------------------------------------------------
     10. Refracción interactiva de agua (Natural) y foco de galería (Cultural)
     ------------------------------------------------------------------------ */
  const initInteractiveWorldGlow = () => {
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
      return;
    }

    let rafId = 0;
    let activeCard = null;
    let lastX = 0;
    let lastY = 0;

    document.addEventListener(
      "pointermove",
      (event) => {
        const card = event.target.closest(".page-natural .field-item--natural, .page-cultural .field-item--cultural");
        if (!card) return;
        activeCard = card;
        lastX = event.clientX;
        lastY = event.clientY;
        if (rafId) return;
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          if (!activeCard) return;
          const rect = activeCard.getBoundingClientRect();
          activeCard.style.setProperty("--mx", `${(lastX - rect.left).toFixed(0)}px`);
          activeCard.style.setProperty("--my", `${(lastY - rect.top).toFixed(0)}px`);
        });
      },
      { passive: true }
    );
  };

  /* ------------------------------------------------------------------------
     10. Corriente sutil de manantial al desplazarse en Patrimonio Natural
     ------------------------------------------------------------------------ */
  const initNaturalSpringCurrent = () => {
    const band = document.getElementById("banda-natural");
    const bottomCurrent = document.getElementById("corriente-natural");
    if (!band || !bottomCurrent) return;

    const prefersMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    let ticking = false;

    const syncStream = () => {
      ticking = false;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      // Mostrar la corriente inferior solo al adentrarse en los bloques (sin duplicar las olas del Hero ni cubrir el footer)
      const pastHero = scrollY > 210;
      const nearFooter = scrollY > maxScroll - 90;
      bottomCurrent.classList.toggle("is-active", pastHero && !nearFooter);

      if (prefersMotion) {
        // Desplazamiento laminar suave proporcional al scroll (-55px a +55px cíclico suave)
        const drift = Math.sin(scrollY / 260) * 48;
        band.style.setProperty("--stream-scroll-x", `${drift.toFixed(1)}px`);
      }
    };

    syncStream();
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(syncStream);
        }
      },
      { passive: true }
    );
  };

  /* ------------------------------------------------------------------------
     Inicialización
     ------------------------------------------------------------------------ */
  const boot = () => {
    initAmbientWorlds();
    initFluidMotion();
    initNavigation();
    initImageFallbacks();
    initCuratedGallery();
    initCatalogFilters();
    initQrCodes();
    initInlineDeliverables();
    initInteractiveWorldGlow();
    initNaturalSpringCurrent();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
