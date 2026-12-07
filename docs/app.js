(function () {
  "use strict";

  var FALLBACK_CATALOG = {
    gerado_de: "conteudo/",
    notas: [
      {
        title: "Como anotar neste caderno",
        slug: "como-anotar",
        domain: "caderno",
        type: "article",
        date: "2026-12-01",
        status: "published",
        summary: "Domínio, tipo, pastas e a ordem das seis seções. É o método, não uma nota de estudo.",
        arquivo: "conteudo/posts/como-anotar/index.md"
      }
    ],
    projetos: [
      {
        nome: "Projeto-Poo",
        dominios: ["java", "dados"],
        tecnologias: ["Java", "PostgreSQL"],
        descricao: "Histórico de vacinação de pets e lembretes, em Java e PostgreSQL.",
        url: "https://github.com/MelissaMacedo/Projeto-Poo"
      },
      {
        nome: "homepage-menu",
        dominios: ["interfaces"],
        tecnologias: ["HTML", "CSS", "JavaScript"],
        descricao: "Homepage do site gestão na web, gerido por Gilberto Artur. HTML, CSS e JavaScript.",
        url: "https://github.com/MelissaMacedo/homepage-menu"
      },
      {
        nome: "Card-NFT",
        dominios: ["interfaces"],
        tecnologias: ["HTML", "CSS"],
        descricao: "Cartão NFT do Frontend Mentor, em HTML e CSS.",
        url: "https://github.com/MelissaMacedo/Card-NFT"
      },
      {
        nome: "Projeto-Frontend-Mentor",
        dominios: ["interfaces"],
        tecnologias: [],
        descricao: "Primeiro projeto de página para web.",
        url: "https://github.com/MelissaMacedo/Projeto-Frontend-Mentor"
      },
      {
        nome: "pagina-login",
        dominios: ["interfaces"],
        tecnologias: [],
        descricao: "Página de login.",
        url: "https://github.com/MelissaMacedo/pagina-login"
      }
    ]
  };

  var DOMAIN_LABELS = {
    java: "Java",
    interfaces: "Interfaces",
    dados: "Dados",
    caderno: "Caderno"
  };

  var prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function scrollSmooth(target) {
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  }

  function formatDate(iso, style) {
    if (!iso) return "";
    var parts = String(iso).split("-");
    var date = parts.length === 3
      ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
      : new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    try {
      return new Intl.DateTimeFormat("pt-BR", {
        day: "numeric",
        month: style === "long" ? "long" : "short",
        year: "numeric"
      }).format(date);
    } catch (_) {
      return iso;
    }
  }

  function createSvg(pathMarkup, viewBox, size) {
    var dim = String(size || 16);
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", dim);
    svg.setAttribute("height", dim);
    svg.setAttribute("viewBox", viewBox || "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = pathMarkup;
    return svg;
  }

  function loadCatalog() {
    if (typeof fetch !== "function" || window.location.protocol === "file:") {
      return Promise.resolve(FALLBACK_CATALOG);
    }
    return fetch("catalogo.json?v=3", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("Falha ao carregar catálogo");
        return res.json();
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.notas) || !Array.isArray(data.projetos)) {
          return FALLBACK_CATALOG;
        }
        return data;
      })
      .catch(function () {
        return FALLBACK_CATALOG;
      });
  }

  /* ── Mobile Navigation Drawer ─────────────────────────────────────── */
  function initMobileMenu() {
    var toggle = document.querySelector("[data-menu]");
    var drawer = document.querySelector("[data-drawer]");
    if (!toggle || !drawer) return;

    function setOpen(open, restoreFocus) {
      drawer.hidden = !open;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fechar menu de navegação" : "Abrir menu de navegação");
      if (!open && restoreFocus) {
        toggle.focus();
      }
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true", false);
    });

    drawer.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false, false);
    });

    document.addEventListener("click", function (event) {
      if (drawer.hidden) return;
      if (!drawer.contains(event.target) && !toggle.contains(event.target)) {
        setOpen(false, false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !drawer.hidden) {
        setOpen(false, true);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 760 && !drawer.hidden) {
        setOpen(false, false);
      }
    });
  }

  /* ── Scroll-spy for Home Navbar ───────────────────────────────────── */
  function initHomeScrollSpy() {
    var navLinks = Array.prototype.slice.call(document.querySelectorAll("[data-nav-section]"));
    if (!navLinks.length || typeof IntersectionObserver !== "function") return;

    var sections = ["assuntos", "notas", "projetos", "documentos"]
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    if (!sections.length) return;

    function setActive(id) {
      navLinks.forEach(function (link) {
        var isCurrent = link.getAttribute("data-nav-section") === id;
        link.classList.toggle("is-active", isCurrent);
      });
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
    );

    sections.forEach(function (sec) { observer.observe(sec); });
  }

  /* ── Home Catalog & Interactive Filters ───────────────────────────── */
  function initHomeCatalog() {
    var notesListEl = document.querySelector("[data-notes-list]");
    var projectsListEl = document.querySelector("[data-projects-list]");
    if (!notesListEl || !projectsListEl) return;

    var notesStatusEl = document.querySelector("[data-notes-status]");
    var projectsStatusEl = document.querySelector("[data-projects-status]");
    var searchInput = document.querySelector("[data-notes-search]");
    var searchClearBtn = document.querySelector("[data-search-clear]");
    var domainTriggers = Array.prototype.slice.call(document.querySelectorAll("[data-domain-trigger]"));
    var techTriggers = Array.prototype.slice.call(document.querySelectorAll("[data-tech-trigger]"));
    var clearButtons = Array.prototype.slice.call(document.querySelectorAll("[data-clear-filters]"));

    var catalog = FALLBACK_CATALOG;
    var state = {
      domain: "todos",
      tech: "",
      query: ""
    };

    function readUrlState() {
      try {
        var params = new URLSearchParams(window.location.search);
        var dom = params.get("dominio");
        var tech = params.get("tech");
        if (dom && DOMAIN_LABELS[dom]) state.domain = dom;
        if (tech) state.tech = tech;
      } catch (_) {
        /* ignore URLSearchParams errors */
      }
    }

    function syncUrlState() {
      try {
        var url = new URL(window.location.href);
        if (state.domain !== "todos") {
          url.searchParams.set("dominio", state.domain);
        } else {
          url.searchParams.delete("dominio");
        }
        if (state.tech) {
          url.searchParams.set("tech", state.tech);
        } else {
          url.searchParams.delete("tech");
        }
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      } catch (_) {
        /* ignore history errors */
      }
    }

    function updateDomainCounts() {
      Object.keys(DOMAIN_LABELS).forEach(function (domain) {
        var noteCount = catalog.notas.filter(function (n) { return n.domain === domain; }).length;
        var projectCount = catalog.projetos.filter(function (p) {
          return Array.isArray(p.dominios) && p.dominios.indexOf(domain) !== -1;
        }).length;
        var total = noteCount + projectCount;

        var countEl = document.querySelector('[data-count-domain="' + domain + '"]');
        if (countEl) countEl.textContent = String(total);

        var summaryEl = document.querySelector('[data-domain-summary="' + domain + '"]');
        if (summaryEl) {
          var parts = [];
          if (projectCount > 0) parts.push(projectCount + (projectCount === 1 ? " projeto" : " projetos"));
          if (noteCount > 0) parts.push(noteCount + (noteCount === 1 ? " nota" : " notas"));
          summaryEl.textContent = parts.length ? parts.join(" · ") : "Em breve";
        }
      });
    }

    function updatePressedStates() {
      var hasActiveFilter = state.domain !== "todos" || Boolean(state.tech) || Boolean(state.query.trim());

      domainTriggers.forEach(function (btn) {
        var dom = btn.getAttribute("data-domain-trigger");
        var active = dom === state.domain;
        btn.setAttribute("aria-pressed", active ? "true" : "false");

        var foot = btn.querySelector("[data-domain-action]");
        if (foot) {
          var label = DOMAIN_LABELS[dom] || dom;
          foot.textContent = active ? "Filtrando · clique para limpar" : "Filtrar por " + label + " →";
        }
      });

      techTriggers.forEach(function (btn) {
        var tech = btn.getAttribute("data-tech-trigger");
        btn.setAttribute("aria-pressed", tech === state.tech ? "true" : "false");
      });

      clearButtons.forEach(function (btn) {
        btn.hidden = !hasActiveFilter;
      });

      if (searchClearBtn) {
        searchClearBtn.hidden = !state.query.length;
      }
    }

    function buildEmptyState(titleText, bodyText, actionLabel) {
      var box = document.createElement("div");
      box.className = "empty-state";

      var mark = document.createElement("span");
      mark.className = "empty-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.appendChild(createSvg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', "0 0 24 24", 18));

      var body = document.createElement("div");
      body.className = "empty-body";

      var heading = document.createElement("h3");
      heading.textContent = titleText;

      var desc = document.createElement("p");
      desc.textContent = bodyText;

      var actions = document.createElement("div");
      actions.className = "empty-actions";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-secondary";
      btn.textContent = actionLabel || "Limpar filtro";
      btn.addEventListener("click", clearAllFilters);

      actions.appendChild(btn);
      body.appendChild(heading);
      body.appendChild(desc);
      body.appendChild(actions);
      box.appendChild(mark);
      box.appendChild(body);
      return box;
    }

    function renderNotes() {
      var queryNorm = state.query.trim().toLowerCase();
      var filtered = catalog.notas.filter(function (nota) {
        var matchDomain = state.domain === "todos" || nota.domain === state.domain;
        if (!matchDomain) return false;
        if (!queryNorm) return true;
        var haystack = [nota.title, nota.summary, nota.domain, nota.type].join(" ").toLowerCase();
        return haystack.indexOf(queryNorm) !== -1;
      });

      notesListEl.textContent = "";

      if (notesStatusEl) {
        notesStatusEl.textContent = "";
        var statusSpan = document.createElement("span");
        var label = filtered.length === 1 ? "1 nota" : filtered.length + " notas";
        var suffix = "";
        if (state.domain !== "todos") suffix += " em " + (DOMAIN_LABELS[state.domain] || state.domain);
        if (queryNorm) suffix += ' para “' + state.query.trim() + "”";
        statusSpan.appendChild(document.createTextNode("Exibindo "));
        var strong = document.createElement("strong");
        strong.textContent = label;
        statusSpan.appendChild(strong);
        statusSpan.appendChild(document.createTextNode(suffix + "."));
        notesStatusEl.appendChild(statusSpan);
      }

      if (!filtered.length) {
        var domName = DOMAIN_LABELS[state.domain] || state.domain;
        var title = queryNorm
          ? "Nenhuma nota encontrada para essa busca"
          : "Ainda não há nota publicada em " + domName;
        var desc = queryNorm
          ? "Tente outro termo ou limpe o filtro para ver todas as notas do caderno."
          : "As anotações entram no site apenas quando estão escritas nas seis seções. Limpe o filtro para ler a nota publicada.";
        notesListEl.appendChild(buildEmptyState(title, desc, "Limpar filtro"));
        return;
      }

      filtered.forEach(function (nota) {
        var link = document.createElement("a");
        link.className = "entry-card";
        link.href = nota.slug && nota.slug !== "como-anotar"
          ? "nota.html?slug=" + encodeURIComponent(nota.slug)
          : "nota.html";

        var meta = document.createElement("div");
        meta.className = "entry-meta";

        var domainTag = document.createElement("span");
        domainTag.className = "tag tag-domain";
        domainTag.textContent = nota.domain;
        meta.appendChild(domainTag);

        var typeTag = document.createElement("span");
        typeTag.className = "tag tag-type";
        typeTag.textContent = nota.type;
        meta.appendChild(typeTag);

        if (nota.date) {
          var time = document.createElement("time");
          time.setAttribute("datetime", nota.date);
          time.textContent = formatDate(nota.date, "short");
          meta.appendChild(time);
        }

        var h3 = document.createElement("h3");
        h3.textContent = nota.title;

        var p = document.createElement("p");
        p.textContent = nota.summary;

        var action = document.createElement("span");
        action.className = "entry-action";
        action.appendChild(document.createTextNode("Abrir nota "));
        action.appendChild(createSvg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'));

        link.appendChild(meta);
        link.appendChild(h3);
        link.appendChild(p);
        link.appendChild(action);
        notesListEl.appendChild(link);
      });
    }

    function renderProjects() {
      var filtered = catalog.projetos.filter(function (proj) {
        var doms = Array.isArray(proj.dominios) ? proj.dominios : [];
        var techs = Array.isArray(proj.tecnologias) ? proj.tecnologias : [];
        var matchDomain = state.domain === "todos" || doms.indexOf(state.domain) !== -1;
        var matchTech = !state.tech || techs.indexOf(state.tech) !== -1;
        return matchDomain && matchTech;
      });

      projectsListEl.textContent = "";

      if (projectsStatusEl) {
        projectsStatusEl.textContent = "";
        var statusSpan = document.createElement("span");
        statusSpan.appendChild(document.createTextNode("Exibindo "));
        var strong = document.createElement("strong");
        strong.textContent = filtered.length + " de " + catalog.projetos.length;
        statusSpan.appendChild(strong);
        var desc = " projetos públicos";
        if (state.domain !== "todos") desc += " em " + (DOMAIN_LABELS[state.domain] || state.domain);
        if (state.tech) desc += " com " + state.tech;
        statusSpan.appendChild(document.createTextNode(desc + "."));
        projectsStatusEl.appendChild(statusSpan);
      }

      if (!filtered.length) {
        var emptyBox = buildEmptyState(
          "Nenhum repositório neste recorte",
          state.domain === "caderno"
            ? "O domínio Caderno reúne as notas sobre o método de anotação — veja a seção Notas acima ou limpe o filtro para ver os cinco repositórios."
            : "Não há repositório público combinando esse domínio e tecnologia.",
          "Ver todos os projetos"
        );
        emptyBox.style.gridColumn = "1 / -1";
        projectsListEl.appendChild(emptyBox);
        return;
      }

      filtered.forEach(function (proj) {
        var card = document.createElement("article");
        card.className = "project-card";

        var tags = document.createElement("div");
        tags.className = "project-tags";

        (proj.dominios || []).forEach(function (dom) {
          var t = document.createElement("span");
          t.className = "tag tag-domain";
          t.textContent = dom;
          tags.appendChild(t);
        });

        (proj.tecnologias || []).forEach(function (tech) {
          var t = document.createElement("span");
          t.className = "tag tag-tech";
          t.textContent = tech;
          tags.appendChild(t);
        });

        var h3 = document.createElement("h3");
        h3.textContent = proj.nome;

        var p = document.createElement("p");
        p.textContent = proj.descricao;

        var link = document.createElement("a");
        link.className = "project-link";
        link.href = proj.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.appendChild(document.createTextNode("Abrir no GitHub "));
        link.appendChild(createSvg('<path d="M7 17 17 7"/><path d="M7 7h10v10"/>'));

        card.appendChild(tags);
        card.appendChild(h3);
        card.appendChild(p);
        card.appendChild(link);
        projectsListEl.appendChild(card);
      });
    }

    function renderAll() {
      updatePressedStates();
      renderNotes();
      renderProjects();
      syncUrlState();
    }

    function clearAllFilters() {
      state.domain = "todos";
      state.tech = "";
      state.query = "";
      if (searchInput) searchInput.value = "";
      renderAll();
    }

    domainTriggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dom = btn.getAttribute("data-domain-trigger");
        var isCardOrMap = btn.classList.contains("domain-card") || btn.classList.contains("map-node");
        if (dom === "todos") {
          state.domain = "todos";
        } else if (isCardOrMap && state.domain === dom) {
          state.domain = "todos";
        } else {
          state.domain = dom;
        }
        state.tech = "";
        renderAll();

        var scrollTargetId = btn.getAttribute("data-scroll-target");
        if (scrollTargetId && state.domain !== "todos") {
          scrollSmooth(document.getElementById(scrollTargetId));
        }
      });
    });

    techTriggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tech = btn.getAttribute("data-tech-trigger");
        state.tech = state.tech === tech ? "" : tech;
        state.domain = "todos";
        renderAll();
        if (state.tech) {
          scrollSmooth(document.getElementById("projetos"));
        }
      });
    });

    clearButtons.forEach(function (btn) {
      btn.addEventListener("click", clearAllFilters);
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.query = searchInput.value || "";
        updatePressedStates();
        renderNotes();
      });
    }

    if (searchClearBtn && searchInput) {
      searchClearBtn.addEventListener("click", function () {
        state.query = "";
        searchInput.value = "";
        updatePressedStates();
        renderNotes();
        searchInput.focus();
      });
    }

    readUrlState();
    updateDomainCounts();
    renderAll();

    loadCatalog().then(function (loaded) {
      catalog = loaded;
      updateDomainCounts();
      renderAll();
    });
  }

  /* ── Note Page: Reading Progress, Sticky TOC & Back to Top ────────── */
  function initNotePage() {
    var progressBar = document.querySelector("[data-reading-progress]");
    var tocLinks = Array.prototype.slice.call(document.querySelectorAll("[data-toc-links] a"));
    var sections = Array.prototype.slice.call(document.querySelectorAll("[data-toc-section]"));
    var topButtons = Array.prototype.slice.call(document.querySelectorAll("[data-scroll-top]"));

    if (progressBar) {
      var ticking = false;
      function updateProgress() {
        ticking = false;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
        progressBar.style.width = (ratio * 100).toFixed(1) + "%";
      }
      function onScroll() {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateProgress);
        }
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      updateProgress();
    }

    if (tocLinks.length && sections.length && typeof IntersectionObserver === "function") {
      function setActiveToc(id) {
        tocLinks.forEach(function (link) {
          var active = link.getAttribute("href") === "#" + id;
          link.classList.toggle("is-active", active);
          if (active) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      }

      var tocObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveToc(entry.target.id);
            }
          });
        },
        { rootMargin: "-18% 0px -65% 0px", threshold: 0 }
      );

      sections.forEach(function (sec) { tocObserver.observe(sec); });

      window.addEventListener("scroll", function () {
        if (window.scrollY < 80) {
          setActiveToc(sections[0].id);
        } else if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
          setActiveToc(sections[sections.length - 1].id);
        }
      }, { passive: true });
    }

    topButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    });

    if (document.querySelector("[data-note-article]")) {
      loadCatalog().then(function (data) {
        if (!data.notas || !data.notas.length) return;
        var slug = "como-anotar";
        try {
          slug = new URLSearchParams(window.location.search).get("slug") || "como-anotar";
        } catch (_) {
          /* default slug */
        }
        var found = data.notas.find(function (n) { return n.slug === slug; }) || data.notas[0];
        if (!found) return;
        var titleEl = document.querySelector("[data-note-title]");
        var summaryEl = document.querySelector("[data-note-summary]");
        var domainEl = document.querySelector("[data-note-domain]");
        var typeEl = document.querySelector("[data-note-type]");
        var dateEl = document.querySelector("[data-note-date]");
        if (titleEl && found.title) titleEl.textContent = found.title;
        if (summaryEl && found.summary) summaryEl.textContent = found.summary;
        if (domainEl && found.domain) domainEl.textContent = found.domain;
        if (typeEl && found.type) typeEl.textContent = found.type;
        if (dateEl && found.date) {
          dateEl.setAttribute("datetime", found.date);
          dateEl.textContent = formatDate(found.date, "long");
        }
      });
    }
  }

  initMobileMenu();
  initHomeScrollSpy();
  initHomeCatalog();
  initNotePage();
})();
