/* =====================================================================
   INVERSIONES TECNO DIESEL · "Precisión en cada gota"
   app.js — Motor interactivo 100 % Vanilla JS (60fps GPU-acelerado)
   ---------------------------------------------------------------------
   · Preloader técnico calibrador (0% → 100%) + apertura de cortina
   · Scrollytelling 360° híbrido (scroll sticky + botones < > + arrastre)
   · Hotspots pulsantes + tarjeta flotante + línea conectora SVG CAD
   · Selector de flota en tiempo real (4, 6 y 8 cilindros)
   · Modal técnico paso a paso para los 4 servicios
   · Cotizador lateral con localStorage y orden directa a WhatsApp
   ===================================================================== */

(() => {
  'use strict';

  const DATA = window.TD_DATA;
  if (!DATA) return;

  const STORAGE_KEY = 'td_quote_v1';
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------------- Utilidades ---------------- */
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const fmtUSD = (n) => `$${Math.round(n).toLocaleString('es-VE')}`;
  const esc = (str = '') =>
    String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons({
        attrs: { 'stroke-width': 1.75 }
      });
    }
  }

  /* ---------------- Persistencia segura (file:// compatible) ---------------- */
  function loadSaved() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        orderCode: state.orderCode,
        fleetId: state.fleetId,
        cylinders: state.cylinders,
        delivery: state.delivery,
        phoneIdx: state.phoneIdx,
        items: state.items,
        name: state.name,
        place: state.place,
        notes: state.notes
      }));
    } catch (_) {
      /* Ignorar si el navegador restringe storage en file:// */
    }
  }

  function makeOrderCode() {
    const n = Math.floor(1000 + Math.random() * 9000);
    return `TD-${n}`;
  }

  /* ---------------- Estado global ---------------- */
  const saved = loadSaved();
  const initialFleet = DATA.fleets.find((f) => f.id === saved?.fleetId) || DATA.fleets[0];

  const state = {
    activeLevel: 0,
    fleetId: initialFleet.id,
    cylinders: Number(saved?.cylinders) || initialFleet.cylinders,
    delivery: saved?.delivery === 'completo' ? 'completo' : 'pieza',
    phoneIdx: saved?.phoneIdx === 1 ? 1 : 0,
    orderCode: saved?.orderCode || makeOrderCode(),
    items: Array.isArray(saved?.items) ? saved.items : [],
    name: saved?.name || '',
    place: saved?.place || '',
    notes: saved?.notes || '',
    // Hotspot activo
    openHs: null, // { levelIdx, hsIdx, el, mode: 'maint'|'rebuild', pinned: boolean }
    manualScrollUntil: 0
  };

  const getFleet = () => DATA.fleets.find((f) => f.id === state.fleetId) || DATA.fleets[0];

  function calcUnitPrice(basePrice, fleet = getFleet()) {
    return Math.round(basePrice * fleet.factor);
  }

  /* =====================================================================
     1. PRELOADER CALIBRADOR
     ===================================================================== */
  function initPreloader() {
    const preloader = $('#preloader');
    const pctEl = $('#pl-pct');
    const barEl = $('#pl-bar');
    const subEl = $('#pl-sub');
    if (!preloader) {
      document.body.classList.remove('is-loading');
      document.body.classList.add('hero-in');
      return;
    }

    // Precargar imágenes de los 4 niveles del visor 360°
    DATA.levels.forEach((lv) => {
      const img = new Image();
      img.src = lv.image;
    });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 350 : 1550;
    const steps = [
      [0, 'Purgando aire del circuito...'],
      [28, 'Presurizando riel común a 1.800 bar...'],
      [58, 'Sincronizando probetas digitales ±0.001 mm...'],
      [86, 'Banco Bosch calibrado · Listo']
    ];

    const start = performance.now();

    function finish() {
      if (pctEl) pctEl.textContent = '100%';
      if (barEl) barEl.style.transform = 'scaleX(1)';
      if (subEl) subEl.textContent = 'Banco Bosch calibrado · Listo';

      preloader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      requestAnimationFrame(() => {
        document.body.classList.add('hero-in');
      });

      window.setTimeout(() => {
        preloader.classList.add('is-gone');
      }, 1350);
    }

    function tick(now) {
      const raw = clamp((now - start) / duration, 0, 1);
      // Curva easeOutCubic para sensación de instrumento de precisión
      const eased = 1 - Math.pow(1 - raw, 3);
      const pct = Math.round(eased * 100);

      if (pctEl) pctEl.textContent = `${pct}%`;
      if (barEl) barEl.style.transform = `scaleX(${eased.toFixed(4)})`;
      if (subEl) {
        for (let i = steps.length - 1; i >= 0; i--) {
          if (pct >= steps[i][0]) {
            if (subEl.textContent !== steps[i][1]) subEl.textContent = steps[i][1];
            break;
          }
        }
      }

      if (raw < 1) {
        requestAnimationFrame(tick);
      } else {
        finish();
      }
    }

    requestAnimationFrame(tick);
  }

  /* =====================================================================
     2. MARQUEE TÉCNICO INFINITO
     ===================================================================== */
  function initMarquee() {
    const track = $('#marquee-track');
    if (!track) return;

    const buildHalf = (ariaHidden) => {
      const span = document.createElement('div');
      span.className = 'flex items-center';
      if (ariaHidden) span.setAttribute('aria-hidden', 'true');
      span.innerHTML = DATA.brands
        .map(
          (b) => `
          <span class="inline-flex items-center gap-5 px-5">
            <span>${esc(b)}</span>
            <span class="w-2 h-2 rounded-full bg-white/45"></span>
          </span>`
        )
        .join('');
      return span;
    };

    track.innerHTML = '';
    track.appendChild(buildHalf(false));
    track.appendChild(buildHalf(true));
  }

  /* =====================================================================
     3. VISOR 360° INTERACTIVO + HOTSPOTS + CONECTOR SVG
     ===================================================================== */
  const visorEls = {};
  let hsCloseTimer = null;
  let panelSwapTimer = null;

  function initVisor() {
    visorEls.section = $('#visor');
    visorEls.scrollWrap = $('#visor-scroll');
    visorEls.stageFrame = $('#stage-frame');
    visorEls.stageDrag = $('#stage-drag');
    visorEls.rail = $('#depth-rail');
    visorEls.railFill = $('#rail-fill');
    visorEls.tabs = $('#depth-tabs');
    visorEls.lvHead = $('#lv-head');
    visorEls.lvNum = $('#lv-num');
    visorEls.lvTag = $('#lv-tag');
    visorEls.lvTitle = $('#lv-title');
    visorEls.lvSub = $('#lv-sub');
    visorEls.roLayer = $('#ro-layer');
    visorEls.roZoom = $('#ro-zoom');
    visorEls.rotPrev = $('#rot-prev');
    visorEls.rotNext = $('#rot-next');
    visorEls.rotCount = $('#rot-count');
    visorEls.panelInfo = $('#panel-info');
    visorEls.piNum = $('#pi-num');
    visorEls.piTitle = $('#pi-title');
    visorEls.piDesc = $('#pi-desc');
    visorEls.panelParts = $('#panel-parts');
    visorEls.panelSpecs = $('#panel-specs');
    visorEls.fleetSelect = $('#fleet-select');
    visorEls.cylReadout = $('#cyl-readout');
    visorEls.fleetReadout = $('#fleet-readout');
    visorEls.hsCard = $('#hs-card');
    visorEls.hsConn = $('#hs-connector');
    visorEls.hsPath = $('#hs-path');
    visorEls.hsEnd = $('#hs-end');

    if (!visorEls.stageDrag) return;

    // 1) Construir capas del escenario 360°
    visorEls.stageDrag.innerHTML = DATA.levels
      .map((lv, lIdx) => {
        const hotspotsHTML = lv.hotspots
          .map((hs, hIdx) => {
            const part = DATA.parts[hs.part];
            if (!part) return '';
            const code = `${lv.num}.${hIdx + 1}`;
            return `
              <button
                type="button"
                class="hotspot"
                data-level="${lIdx}"
                data-hs="${hIdx}"
                data-part="${esc(hs.part)}"
                style="--x:${hs.x}%;--y:${hs.y}%;--d:${(0.08 + hIdx * 0.06).toFixed(2)}s"
                aria-label="${esc(part.name)} — ver ubicación y precios"
              >
                <span class="hs-ring"></span>
                <span class="hs-ring"></span>
                <span class="hs-core"></span>
                <span class="hs-num">${esc(code)}</span>
              </button>`;
          })
          .join('');

        return `
          <div class="layer${lIdx === 0 ? ' is-active' : ''}" data-layer="${lIdx}">
            <div class="layer-canvas" style="--focus:${lv.focus ?? 0.5}">
              <img
                src="${esc(lv.image)}"
                alt="${esc(lv.alt)}"
                ${lIdx === 0 ? 'loading="eager"' : 'loading="lazy"'}
                decoding="async"
                draggable="false"
              />
              ${hotspotsHTML}
            </div>
          </div>`;
      })
      .join('');

    // 2) Construir riel vertical (escritorio)
    if (visorEls.rail) {
      visorEls.rail.innerHTML = DATA.levels
        .map(
          (lv, idx) => `
          <li>
            <button type="button" class="rail-item${idx === 0 ? ' is-active' : ''}" data-goto-level="${idx}">
              <span class="rail-dot"></span>
              <span class="r-num">CAPA ${esc(lv.num)} · ${esc(lv.zoom)}</span>
              <span class="r-label">${esc(lv.short)}</span>
            </button>
          </li>`
        )
        .join('');
    }

    // 3) Construir pestañas horizontales (móvil/tablet)
    if (visorEls.tabs) {
      visorEls.tabs.innerHTML = DATA.levels
        .map(
          (lv, idx) => `
          <button
            type="button"
            role="tab"
            aria-selected="${idx === 0 ? 'true' : 'false'}"
            class="depth-tab${idx === 0 ? ' is-active' : ''} rounded-xl border border-transparent bg-white/55 px-2 py-2 text-left transition-colors"
            data-goto-level="${idx}"
          >
            <span class="block font-display text-[10px] tracking-[.16em] text-td-red font-bold">${esc(lv.num)}</span>
            <span class="block font-display text-[12px] font-semibold truncate">${esc(lv.short)}</span>
            <span class="dt-fill"></span>
          </button>`
        )
        .join('');
    }

    // 4) Eventos de navegación de niveles
    document.addEventListener('click', (e) => {
      const gotoBtn = e.target.closest('[data-goto-level]');
      if (gotoBtn) {
        const idx = Number(gotoBtn.dataset.gotoLevel);
        setLevel(idx, { syncScroll: true, scan: true });
        return;
      }
    });

    visorEls.rotPrev?.addEventListener('click', () => {
      const prev = (state.activeLevel - 1 + DATA.levels.length) % DATA.levels.length;
      setLevel(prev, { syncScroll: true, scan: true });
    });

    visorEls.rotNext?.addEventListener('click', () => {
      const next = (state.activeLevel + 1) % DATA.levels.length;
      setLevel(next, { syncScroll: true, scan: true });
    });

    // 5) Eventos de Hotspots (hover en escritorio + tap/click en móvil y escritorio)
    const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    $$('.hotspot', visorEls.stageDrag).forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        if (!finePointer()) return;
        const lIdx = Number(btn.dataset.level);
        const hIdx = Number(btn.dataset.hs);
        if (lIdx !== state.activeLevel) return;
        clearTimeout(hsCloseTimer);
        if (!state.openHs?.pinned) {
          openHotspotCard(lIdx, hIdx, btn, false);
        }
      });

      btn.addEventListener('mouseleave', () => {
        if (!finePointer()) return;
        if (state.openHs && !state.openHs.pinned) {
          scheduleCloseHotspot();
        }
      });

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const lIdx = Number(btn.dataset.level);
        const hIdx = Number(btn.dataset.hs);
        if (lIdx !== state.activeLevel) return;
        clearTimeout(hsCloseTimer);
        if (
          state.openHs &&
          state.openHs.levelIdx === lIdx &&
          state.openHs.hsIdx === hIdx &&
          state.openHs.pinned
        ) {
          closeHotspotCard();
        } else {
          openHotspotCard(lIdx, hIdx, btn, true);
        }
      });
    });

    if (visorEls.hsCard) {
      visorEls.hsCard.addEventListener('mouseenter', () => {
        clearTimeout(hsCloseTimer);
      });
      visorEls.hsCard.addEventListener('mouseleave', () => {
        if (finePointer() && state.openHs && !state.openHs.pinned) {
          scheduleCloseHotspot();
        }
      });
    }

    // Cerrar ficha flotante al tocar fuera
    document.addEventListener('pointerdown', (e) => {
      if (!state.openHs) return;
      if (e.target.closest('#hs-card') || e.target.closest('.hotspot') || e.target.closest('[data-focus-hs]')) {
        return;
      }
      closeHotspotCard();
    });

    // 6) Arrastre horizontal 360° (mouse / touch) sin bloquear scroll vertical en móvil
    initStageDrag();

    // 7) Render inicial del selector de flota y panel del nivel 0
    renderFleetSelectors();
    renderLevelPanel(0, false);
  }

  function initStageDrag() {
    const frame = visorEls.stageFrame;
    const dragLayer = visorEls.stageDrag;
    if (!frame || !dragLayer) return;

    let dragging = false;
    let lockedAxis = null; // 'x' | 'y'
    let startX = 0;
    let startY = 0;
    let lastDx = 0;
    let pointerId = null;

    frame.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      if (e.target.closest('.hotspot') || e.target.closest('#rot-prev') || e.target.closest('#rot-next')) return;
      dragging = true;
      lockedAxis = null;
      startX = e.clientX;
      startY = e.clientY;
      lastDx = 0;
      pointerId = e.pointerId;
    });

    frame.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!lockedAxis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        lockedAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        if (lockedAxis === 'x') {
          frame.classList.add('is-dragging');
          closeHotspotCard();
          try { frame.setPointerCapture(pointerId); } catch (_) {}
        } else {
          dragging = false;
          return;
        }
      }

      if (lockedAxis === 'x') {
        lastDx = dx;
        const shift = clamp(dx * 0.28, -72, 72);
        const scale = (1 - Math.min(Math.abs(dx) / 1600, 0.035)).toFixed(4);
        dragLayer.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0) scale(${scale})`;
      }
    });

    function endDrag(e) {
      if (!dragging) return;
      if (pointerId !== null && e.pointerId !== undefined && e.pointerId !== pointerId) return;

      const wasHoriz = lockedAxis === 'x';
      const dx = lastDx;
      dragging = false;
      lockedAxis = null;
      pointerId = null;

      frame.classList.remove('is-dragging');
      dragLayer.style.transform = '';

      if (wasHoriz && Math.abs(dx) > 46) {
        const dir = dx < 0 ? 1 : -1;
        const next = (state.activeLevel + dir + DATA.levels.length) % DATA.levels.length;
        setLevel(next, { syncScroll: true, scan: true });
      }
    }

    frame.addEventListener('pointerup', endDrag);
    frame.addEventListener('pointercancel', endDrag);
  }

  function isDesktopSticky() {
    return window.innerWidth >= 1024;
  }

  function triggerScanBeam() {
    const frame = visorEls.stageFrame;
    if (!frame) return;
    frame.classList.remove('is-scanning');
    void frame.offsetWidth;
    frame.classList.add('is-scanning');
  }

  function setLevel(nextIdx, opts = {}) {
    const idx = clamp(nextIdx, 0, DATA.levels.length - 1);
    const changed = idx !== state.activeLevel;

    if (opts.syncScroll && isDesktopSticky() && visorEls.scrollWrap) {
      const rect = visorEls.scrollWrap.getBoundingClientRect();
      const wrapTop = window.scrollY + rect.top;
      const scrollable = visorEls.scrollWrap.offsetHeight - window.innerHeight;
      if (scrollable > 40) {
        // Anclas cómodas dentro de cada cuarto del contenedor sticky
        const ratios = [0.03, 0.34, 0.63, 0.92];
        const targetY = wrapTop + scrollable * ratios[idx];
        state.manualScrollUntil = performance.now() + 900;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    }

    if (!changed && !opts.force) return;
    state.activeLevel = idx;
    closeHotspotCard();

    // Actualizar capas
    $$('.layer', visorEls.stageDrag).forEach((layerEl, lIdx) => {
      layerEl.classList.toggle('is-active', lIdx === idx);
      layerEl.classList.toggle('is-past', lIdx < idx);
    });

    // Actualizar riel escritorio
    $$('[data-goto-level]', visorEls.rail).forEach((btn) => {
      const bIdx = Number(btn.dataset.gotoLevel);
      btn.classList.toggle('is-active', bIdx === idx);
      btn.classList.toggle('is-done', bIdx < idx);
    });

    if (!isDesktopSticky() && visorEls.railFill) {
      visorEls.railFill.style.transform = `scaleY(${(idx / (DATA.levels.length - 1)).toFixed(3)})`;
    }

    // Actualizar pestañas móvil
    $$('[data-goto-level]', visorEls.tabs).forEach((tab) => {
      const tIdx = Number(tab.dataset.gotoLevel);
      const active = tIdx === idx;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (opts.scan !== false) triggerScanBeam();
    renderLevelPanel(idx, true);
  }

  function renderLevelPanel(idx, animate = true) {
    const lv = DATA.levels[idx];
    if (!lv) return;

    const swapTargets = [visorEls.lvHead, visorEls.panelInfo, visorEls.panelParts, visorEls.panelSpecs].filter(Boolean);

    const applyContent = () => {
      if (visorEls.lvNum) visorEls.lvNum.textContent = lv.num;
      if (visorEls.lvTag) visorEls.lvTag.textContent = lv.tag;
      if (visorEls.lvTitle) visorEls.lvTitle.textContent = lv.title;
      if (visorEls.lvSub) visorEls.lvSub.textContent = lv.subtitle;
      if (visorEls.roLayer) visorEls.roLayer.textContent = lv.num;
      if (visorEls.roZoom) visorEls.roZoom.textContent = `ZOOM ${lv.zoom}`;
      if (visorEls.rotCount) visorEls.rotCount.textContent = `${lv.num}/0${DATA.levels.length}`;
      if (visorEls.piNum) visorEls.piNum.textContent = `${lv.num} · ${lv.tag}`;
      if (visorEls.piTitle) visorEls.piTitle.textContent = lv.title;
      if (visorEls.piDesc) visorEls.piDesc.textContent = lv.desc;

      // Lista de piezas de esta vista
      const fleet = getFleet();
      if (visorEls.panelParts) {
        visorEls.panelParts.innerHTML = lv.hotspots
          .map((hs, hIdx) => {
            const part = DATA.parts[hs.part];
            if (!part) return '';
            const fromPrice = calcUnitPrice(part.maint.price, fleet);
            return `
              <li>
                <button
                  type="button"
                  class="part-chip w-full rounded-xl border border-td-line/80 bg-td-bg/80 px-3 py-2 flex items-center gap-2.5 text-left"
                  data-focus-hs="${hIdx}"
                >
                  <span class="w-7 h-7 rounded-lg bg-red-50 text-td-red grid place-items-center shrink-0">
                    <i data-lucide="${esc(part.icon)}"></i>
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class="block text-[13px] font-semibold truncate">${esc(part.short)}</span>
                    <span class="block text-[11px] text-td-graphite">Desde ${fmtUSD(fromPrice)} / ${esc(part.unit)}</span>
                  </span>
                  <span class="font-display text-[11px] font-bold text-td-red tabular">${esc(lv.num)}.${hIdx + 1}</span>
                </button>
              </li>`;
          })
          .join('');

        $$('[data-focus-hs]', visorEls.panelParts).forEach((chip) => {
          const hIdx = Number(chip.dataset.focusHs);
          const getHsBtn = () =>
            $(`.hotspot[data-level="${idx}"][data-hs="${hIdx}"]`, visorEls.stageDrag);

          chip.addEventListener('mouseenter', () => getHsBtn()?.classList.add('is-highlight'));
          chip.addEventListener('mouseleave', () => getHsBtn()?.classList.remove('is-highlight'));
          chip.addEventListener('click', (e) => {
            e.stopPropagation();
            const hsBtn = getHsBtn();
            if (hsBtn) openHotspotCard(idx, hIdx, hsBtn, true);
          });
        });
      }

      // Especificaciones técnicas del nivel
      if (visorEls.panelSpecs) {
        visorEls.panelSpecs.innerHTML = (lv.specs || [])
          .map(
            (sp) => `
            <div class="rounded-[20px] bg-white/85 border border-td-line p-3.5">
              <p class="font-display font-bold text-xl lg:text-2xl text-td-ink tabular">
                ${esc(sp.value)}<span class="text-[12px] font-semibold text-td-red ml-1">${esc(sp.unit)}</span>
              </p>
              <p class="text-[11px] text-td-graphite mt-0.5 leading-snug">${esc(sp.label)}</p>
            </div>`
          )
          .join('');
      }

      refreshIcons();
    };

    clearTimeout(panelSwapTimer);
    if (!animate) {
      applyContent();
      return;
    }

    swapTargets.forEach((el) => el.classList.add('is-swapping'));
    panelSwapTimer = window.setTimeout(() => {
      applyContent();
      requestAnimationFrame(() => {
        swapTargets.forEach((el) => el.classList.remove('is-swapping'));
      });
    }, 150);
  }

  /* ---------------- Tarjeta Técnica Flotante (#hs-card) ---------------- */
  function scheduleCloseHotspot() {
    clearTimeout(hsCloseTimer);
    hsCloseTimer = window.setTimeout(() => {
      closeHotspotCard();
    }, 230);
  }

  function openHotspotCard(levelIdx, hsIdx, btnEl, pinned = false) {
    const lv = DATA.levels[levelIdx];
    const hs = lv?.hotspots?.[hsIdx];
    const part = hs ? DATA.parts[hs.part] : null;
    if (!part || !visorEls.hsCard) return;

    $$('.hotspot.is-open', visorEls.stageDrag).forEach((b) => b.classList.remove('is-open'));
    btnEl.classList.add('is-open');

    const prevMode =
      state.openHs && state.openHs.partKey === hs.part ? state.openHs.mode : 'maint';

    state.openHs = {
      levelIdx,
      hsIdx,
      partKey: hs.part,
      el: btnEl,
      mode: prevMode,
      pinned
    };

    renderHotspotCardContent();
    visorEls.hsCard.classList.add('is-open');
    requestAnimationFrame(positionHotspotCard);
  }

  function renderHotspotCardContent() {
    if (!state.openHs || !visorEls.hsCard) return;
    const { levelIdx, hsIdx, partKey, mode } = state.openHs;
    const lv = DATA.levels[levelIdx];
    const hs = lv?.hotspots?.[hsIdx];
    const part = DATA.parts[partKey];
    if (!hs || !part) return;

    const fleet = getFleet();
    const qty = part.perCylinder ? state.cylinders : 1;
    const maintUnit = calcUnitPrice(part.maint.price, fleet);
    const rebuildUnit = calcUnitPrice(part.rebuild.price, fleet);
    const maintTotal = maintUnit * qty;
    const rebuildTotal = rebuildUnit * qty;
    const activeTotal = mode === 'rebuild' ? rebuildTotal : maintTotal;

    visorEls.hsCard.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="w-9 h-9 rounded-xl bg-red-50 text-td-red grid place-items-center shrink-0">
            <i data-lucide="${esc(part.icon)}"></i>
          </span>
          <div class="min-w-0">
            <p class="font-display text-[10px] tracking-[.2em] uppercase text-td-red font-bold">
              Pieza ${esc(lv.num)}.${hsIdx + 1} · ${esc(fleet.short)}
            </p>
            <h4 class="font-display font-bold text-[15px] leading-snug text-td-ink">${esc(part.name)}</h4>
          </div>
        </div>
        <button type="button" data-hs-close class="w-7 h-7 rounded-full border border-td-line bg-white hover:bg-td-steel grid place-items-center shrink-0 text-td-graphite" aria-label="Cerrar ficha">
          <i data-lucide="x" class="w-3.5 h-3.5"></i>
        </button>
      </div>

      <div class="mt-3 space-y-2 text-[12.5px] leading-relaxed">
        <p class="rounded-xl bg-td-steel/90 px-3 py-2 text-td-ink">
          <strong class="font-semibold text-td-red">Dónde va:</strong> ${esc(hs.where)}
        </p>
        <p class="text-td-graphite px-0.5">
          <strong class="font-semibold text-td-ink">Función:</strong> ${esc(part.func)}
        </p>
      </div>

      <div class="mt-3.5 space-y-2" role="group" aria-label="Modalidad de servicio">
        <button
          type="button"
          class="price-opt w-full text-left rounded-xl border border-td-line bg-white p-2.5 flex items-center justify-between gap-2"
          data-hs-mode="maint"
          aria-pressed="${mode === 'maint' ? 'true' : 'false'}"
        >
          <div class="min-w-0">
            <span class="block text-[10px] font-display font-bold uppercase tracking-[.14em] text-td-orange">Mantenimiento / Calibración</span>
            <span class="block text-[12px] font-medium text-td-ink truncate">${esc(part.maint.label)}</span>
          </div>
          <div class="text-right shrink-0">
            <span class="block font-display font-bold text-[15px] text-td-ink tabular">${fmtUSD(maintUnit)} <span class="text-[11px] font-normal text-td-graphite">/ ${esc(part.unit)}</span></span>
            ${part.perCylinder ? `<span class="block text-[10.5px] text-td-graphite tabular">Juego x${qty}: <b class="text-td-ink">${fmtUSD(maintTotal)}</b></span>` : ''}
          </div>
        </button>

        <button
          type="button"
          class="price-opt w-full text-left rounded-xl border border-td-line bg-white p-2.5 flex items-center justify-between gap-2"
          data-hs-mode="rebuild"
          aria-pressed="${mode === 'rebuild' ? 'true' : 'false'}"
        >
          <div class="min-w-0">
            <span class="block text-[10px] font-display font-bold uppercase tracking-[.14em] text-td-red">Reparación / Reconstrucción</span>
            <span class="block text-[12px] font-medium text-td-ink truncate">${esc(part.rebuild.label)}</span>
          </div>
          <div class="text-right shrink-0">
            <span class="block font-display font-bold text-[15px] text-td-ink tabular">${fmtUSD(rebuildUnit)} <span class="text-[11px] font-normal text-td-graphite">/ ${esc(part.unit)}</span></span>
            ${part.perCylinder ? `<span class="block text-[10.5px] text-td-graphite tabular">Juego x${qty}: <b class="text-td-ink">${fmtUSD(rebuildTotal)}</b></span>` : ''}
          </div>
        </button>
      </div>

      <button
        type="button"
        data-hs-add
        class="mt-3.5 w-full h-11 rounded-xl bg-td-red hover:bg-td-redh text-white text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-[0_12px_24px_-10px_rgba(220,38,38,.7)]"
      >
        <i data-lucide="plus"></i>
        <span>Agregar al Presupuesto · <b class="tabular">${fmtUSD(activeTotal)}</b></span>
      </button>
    `;

    visorEls.hsCard.querySelector('[data-hs-close]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeHotspotCard();
    });

    $$('[data-hs-mode]', visorEls.hsCard).forEach((optBtn) => {
      optBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!state.openHs) return;
        state.openHs.mode = optBtn.dataset.hsMode === 'rebuild' ? 'rebuild' : 'maint';
        state.openHs.pinned = true;
        renderHotspotCardContent();
        requestAnimationFrame(positionHotspotCard);
      });
    });

    visorEls.hsCard.querySelector('[data-hs-add]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!state.openHs) return;
      addPartToCart(state.openHs.partKey, state.openHs.mode);
    });

    refreshIcons();
  }

  function positionHotspotCard() {
    if (!state.openHs || !visorEls.hsCard) return;
    const card = visorEls.hsCard;
    const btn = state.openHs.el;

    // En móvil (<640px) styles.css lo fija como bottom-sheet legible
    if (window.innerWidth < 640) {
      card.style.left = '';
      card.style.top = '';
      visorEls.hsConn?.classList.remove('is-on');
      return;
    }

    const hsRect = btn.getBoundingClientRect();
    // Si el hotspot salió de pantalla por scroll, cerrar suavemente
    if (hsRect.bottom < 72 || hsRect.top > window.innerHeight - 20) {
      closeHotspotCard();
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cardW = card.offsetWidth || 340;
    const cardH = card.offsetHeight || 330;
    const gap = 32;

    const hx = hsRect.left + hsRect.width / 2;
    const hy = hsRect.top + hsRect.height / 2;

    // Preferir derecha si hay espacio, si no izquierda, si no centrado
    let left;
    let side = 'right';
    if (hx + gap + cardW <= vw - 16) {
      left = hx + gap;
      side = 'right';
    } else if (hx - gap - cardW >= 16) {
      left = hx - gap - cardW;
      side = 'left';
    } else {
      left = clamp(hx - cardW / 2, 16, vw - cardW - 16);
      side = hx < vw / 2 ? 'right' : 'left';
    }

    const top = clamp(hy - cardH * 0.38, 86, Math.max(86, vh - cardH - 16));
    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;

    // Dibujar línea conectora tipo plano de ingeniería (CAD)
    if (visorEls.hsConn && visorEls.hsPath && visorEls.hsEnd) {
      const anchorX = side === 'right' ? left : left + cardW;
      const anchorY = clamp(hy, top + 28, top + cardH - 28);
      const elbowX = side === 'right' ? hx + (anchorX - hx) * 0.45 : hx - (hx - anchorX) * 0.45;

      visorEls.hsPath.setAttribute(
        'd',
        `M ${hx.toFixed(1)} ${hy.toFixed(1)} L ${elbowX.toFixed(1)} ${anchorY.toFixed(1)} L ${anchorX.toFixed(1)} ${anchorY.toFixed(1)}`
      );
      visorEls.hsEnd.setAttribute('cx', anchorX.toFixed(1));
      visorEls.hsEnd.setAttribute('cy', anchorY.toFixed(1));
      visorEls.hsConn.classList.add('is-on');
    }
  }

  function closeHotspotCard() {
    clearTimeout(hsCloseTimer);
    if (state.openHs?.el) state.openHs.el.classList.remove('is-open');
    $$('.hotspot.is-open', visorEls.stageDrag).forEach((b) => b.classList.remove('is-open'));
    state.openHs = null;
    visorEls.hsCard?.classList.remove('is-open');
    visorEls.hsConn?.classList.remove('is-on');
  }

  /* =====================================================================
     4. SELECTOR DE FLOTA Y CILINDROS
     ===================================================================== */
  function setFleet(fleetId, customCylinders = null) {
    const fleet = DATA.fleets.find((f) => f.id === fleetId);
    if (!fleet) return;

    state.fleetId = fleet.id;
    state.cylinders = customCylinders || fleet.cylinders;

    // Sincronizar cantidades por cilindro en el presupuesto
    state.items.forEach((it) => {
      if (it.perCylinder) it.qty = state.cylinders;
    });

    saveState();
    renderFleetSelectors();
    renderLevelPanel(state.activeLevel, false);
    if (state.openHs) {
      renderHotspotCardContent();
      requestAnimationFrame(positionHotspotCard);
    }
    renderServices();
    renderCart();
    updateStaticWhatsAppLinks();
  }

  function setCylinders(cyl) {
    const n = clamp(Number(cyl) || 4, 1, 16);
    state.cylinders = n;
    state.items.forEach((it) => {
      if (it.perCylinder) it.qty = n;
    });
    saveState();
    renderFleetSelectors();
    if (state.openHs) {
      renderHotspotCardContent();
      requestAnimationFrame(positionHotspotCard);
    }
    renderServices();
    renderCart();
    updateStaticWhatsAppLinks();
  }

  function renderFleetSelectors() {
    const current = getFleet();

    // Selector bajo el visor 360°
    if (visorEls.fleetSelect) {
      visorEls.fleetSelect.innerHTML = DATA.fleets
        .map((f) => {
          const active = f.id === current.id;
          const cylText = active ? state.cylinders : f.cylinders;
          return `
            <button
              type="button"
              class="fleet-card rounded-2xl border border-td-line bg-white/75 px-3 py-2.5 text-left flex items-center gap-2.5"
              data-select-fleet="${esc(f.id)}"
              aria-pressed="${active ? 'true' : 'false'}"
            >
              <span class="fc-icon w-9 h-9 rounded-xl bg-td-steel text-td-ink grid place-items-center shrink-0 transition-colors">
                <i data-lucide="${esc(f.icon)}"></i>
              </span>
              <span class="min-w-0">
                <span class="block font-display font-semibold text-[12.5px] sm:text-[13.5px] leading-tight truncate">${esc(f.name)}</span>
                <span class="block text-[11px] text-td-graphite truncate">${cylText} cilindros · ${esc(f.short)}</span>
              </span>
            </button>`;
        })
        .join('');
    }

    if (visorEls.cylReadout) visorEls.cylReadout.textContent = `${state.cylinders} cilindros`;
    if (visorEls.fleetReadout) visorEls.fleetReadout.textContent = current.name;

    // Selector en el Drawer lateral
    const drawerFleet = $('#drawer-fleet');
    if (drawerFleet) {
      drawerFleet.innerHTML = DATA.fleets
        .map((f) => {
          const active = f.id === current.id;
          return `
            <button
              type="button"
              class="seg-btn rounded-xl border border-td-line bg-white px-2.5 py-2.5 text-center transition-colors"
              data-select-fleet="${esc(f.id)}"
              aria-pressed="${active ? 'true' : 'false'}"
            >
              <span class="block font-display font-semibold text-[12px] truncate">${esc(f.short)}</span>
              <span class="block text-[10.5px] opacity-75">${f.cylinders} cil. base</span>
            </button>`;
        })
        .join('');
    }

    // Selector rápido de cilindros en el Drawer (4, 6, 8)
    const drawerCyl = $('#drawer-cyl');
    if (drawerCyl) {
      drawerCyl.innerHTML = [4, 6, 8]
        .map((c) => {
          const active = state.cylinders === c;
          return `
            <button
              type="button"
              class="seg-btn rounded-xl border border-td-line bg-white h-10 font-display text-[13px] font-semibold transition-colors tabular"
              data-select-cyl="${c}"
              aria-pressed="${active ? 'true' : 'false'}"
            >
              ${c} cilindros
            </button>`;
        })
        .join('');
    }

    refreshIcons();
  }

  /* =====================================================================
     5. SERVICIOS ESPECIALIZADOS (4 TARJETAS CUADRADAS + MODAL TÉCNICO)
     ===================================================================== */
  let servicesRevealedOnce = false;

  function renderServices() {
    const grid = $('#services-grid');
    if (!grid) return;
    if ($('.service-card.is-in', grid)) servicesRevealedOnce = true;

    const fleet = getFleet();
    grid.innerHTML = DATA.services
      .map((srv, idx) => {
        const unitPrice = calcUnitPrice(srv.from, fleet);
        return `
          <article
            class="service-card group relative rounded-[26px] overflow-hidden bg-td-asphalt text-white aspect-square flex flex-col justify-between p-5 lg:p-6 cursor-pointer border border-td-line/20${servicesRevealedOnce ? ' is-in' : ''}"
            data-open-service="${esc(srv.id)}"
            ${servicesRevealedOnce ? '' : `data-reveal style="--delay:${(idx * 0.09).toFixed(2)}s"`}
            tabindex="0"
            role="button"
            aria-label="Ver proceso técnico de ${esc(srv.title)}"
          >
            <img
              src="${esc(srv.image)}"
              alt="${esc(srv.title)}"
              class="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
              decoding="async"
            />
            <div class="absolute inset-0" style="background:linear-gradient(180deg,rgba(15,23,42,.42) 0%,rgba(15,23,42,.08) 38%,rgba(15,23,42,.84) 70%,#0F172A 100%)"></div>

            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-2 rounded-full bg-td-asphalt/75 backdrop-blur border border-white/15 px-3 py-1 font-display text-[10px] font-semibold tracking-[.18em] uppercase">
                <span class="text-td-red font-bold">${esc(srv.num)}</span> · ${esc(srv.tag)}
              </span>
              <span class="sc-arrow w-10 h-10 rounded-full border border-white/25 bg-td-asphalt/60 backdrop-blur grid place-items-center shrink-0">
                <i data-lucide="arrow-right"></i>
              </span>
            </div>

            <div class="relative z-10 mt-auto pt-8">
              <div class="w-10 h-10 rounded-xl bg-white/10 backdrop-blur border border-white/15 grid place-items-center text-td-orange mb-3">
                <i data-lucide="${esc(srv.icon)}"></i>
              </div>
              <h3 class="font-display font-bold text-xl lg:text-[1.32rem] leading-snug">${esc(srv.title)}</h3>
              <p class="text-[13px] text-white/75 mt-1.5 leading-relaxed line-clamp-2">${esc(srv.short)}</p>
              <div class="mt-3.5 h-[2px] w-full bg-white/15 rounded-full overflow-hidden">
                <div class="sc-line h-full w-full bg-gradient-to-r from-td-red to-td-orange"></div>
              </div>
              <div class="mt-3 flex items-baseline justify-between gap-2 text-[12px]">
                <span class="text-white/70">Desde <b class="font-display text-white text-base tabular">${fmtUSD(unitPrice)}</b> / ${esc(srv.unit)}</span>
                <span class="font-display text-[11px] tracking-[.14em] uppercase text-white/90 group-hover:text-td-orange transition-colors">Ver proceso</span>
              </div>
            </div>
          </article>`;
      })
      .join('');

    // Si el observer ya corrió, asegurar visibilidad
    $$('[data-reveal]', grid).forEach((el) => revealObserver?.observe(el));
    refreshIcons();
  }

  function openServiceModal(serviceId) {
    const srv = DATA.services.find((s) => s.id === serviceId);
    const modal = $('#modal');
    const overlay = $('#modal-overlay');
    const box = $('#modal-box');
    if (!srv || !modal || !box) return;

    const fleet = getFleet();
    const unitPrice = calcUnitPrice(srv.from, fleet);
    const qty = srv.perCylinder ? state.cylinders : 1;
    const estTotal = unitPrice * qty;
    const phone = DATA.business.phones[state.phoneIdx] || DATA.business.phones[0];
    const directMsg = [
      DATA.business.waHeader,
      `Hola, deseo cotizar el servicio:`,
      `• *${srv.title}* (${srv.tag})`,
      `• Flota: ${fleet.name} (${state.cylinders} cilindros)`,
      `• Tarifa ref.: desde ${fmtUSD(unitPrice)} / ${srv.unit}`
    ].join('\n');
    const directWa = `https://wa.me/${phone.wa}?text=${encodeURIComponent(directMsg)}`;

    box.innerHTML = `
      <div class="relative h-56 sm:h-72 bg-td-asphalt overflow-hidden">
        <img src="${esc(srv.image)}" alt="${esc(srv.title)}" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-td-asphalt via-td-asphalt/55 to-td-asphalt/20"></div>

        <button
          type="button"
          data-close-modal
          class="absolute top-4 right-4 w-10 h-10 rounded-full bg-td-asphalt/75 hover:bg-td-red text-white border border-white/20 grid place-items-center transition-colors"
          aria-label="Cerrar ventana"
        >
          <i data-lucide="x"></i>
        </button>

        <div class="absolute inset-x-5 sm:inset-x-8 bottom-5 text-white">
          <div class="flex flex-wrap items-center gap-2 text-[11px] font-display tracking-[.18em] uppercase">
            <span class="rounded-full bg-td-red px-3 py-1 font-semibold">SERVICIO ${esc(srv.num)}</span>
            <span class="rounded-full bg-white/15 backdrop-blur px-3 py-1">${esc(srv.tag)}</span>
            <span class="rounded-full bg-white/15 backdrop-blur px-3 py-1 inline-flex items-center gap-1.5">
              <i data-lucide="clock" class="w-3.5 h-3.5 text-td-orange"></i> ${esc(srv.time)}
            </span>
          </div>
          <h3 id="modal-title" class="font-display font-bold text-2xl sm:text-3xl mt-2.5 leading-tight">${esc(srv.title)}</h3>
        </div>
      </div>

      <div class="p-5 sm:p-8 space-y-6">
        <div>
          <p class="text-td-graphite text-[15px] leading-relaxed">${esc(srv.desc)}</p>
          <div class="mt-4 flex flex-wrap gap-1.5">
            ${srv.chips
              .map(
                (c) =>
                  `<span class="rounded-full bg-td-steel border border-td-line px-3 py-1 text-[12px] font-semibold text-td-ink">${esc(c)}</span>`
              )
              .join('')}
          </div>
        </div>

        <div>
          <p class="font-display text-[11px] tracking-[.2em] uppercase text-td-red font-bold mb-4">
            Protocolo de laboratorio paso a paso
          </p>
          <ol class="space-y-4">
            ${srv.steps
              .map(
                (st, i) => `
                <li class="step-line relative flex items-start gap-3.5">
                  <span class="w-8 h-8 rounded-full bg-td-asphalt text-white font-display text-[12px] font-bold grid place-items-center shrink-0 tabular">
                    0${i + 1}
                  </span>
                  <div class="pt-0.5">
                    <h4 class="font-display font-semibold text-[15px] text-td-ink">${esc(st.title)}</h4>
                    <p class="text-[13.5px] text-td-graphite mt-0.5 leading-relaxed">${esc(st.text)}</p>
                  </div>
                </li>`
              )
              .join('')}
          </ol>
        </div>

        <div class="rounded-2xl bg-td-steel border border-td-line p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p class="font-display text-[10px] tracking-[.2em] uppercase text-td-graphite">
              Tarifa referencial · ${esc(fleet.name)}
            </p>
            <p class="font-display font-bold text-2xl text-td-ink mt-0.5 tabular">
              Desde ${fmtUSD(unitPrice)} <span class="text-sm font-normal text-td-graphite">/ ${esc(srv.unit)}</span>
            </p>
            ${
              srv.perCylinder
                ? `<p class="text-[12px] text-td-graphite">Estimado para ${qty} cilindros: <b class="text-td-ink tabular">${fmtUSD(estTotal)}</b></p>`
                : ''
            }
          </div>

          <div class="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              data-add-service="${esc(srv.id)}"
              class="h-12 px-5 rounded-xl bg-td-red hover:bg-td-redh text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <i data-lucide="plus"></i> Agregar al presupuesto
            </button>
            <a
              href="${esc(directWa)}"
              target="_blank"
              rel="noopener"
              class="h-12 px-5 rounded-xl bg-td-asphalt hover:bg-black text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <svg class="w-4 h-4"><use href="#i-wa" /></svg> WhatsApp directo
            </a>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    overlay?.classList.add('is-open');
    document.body.classList.add('is-locked');

    box.querySelector('[data-add-service]')?.addEventListener('click', () => {
      addServiceToCart(srv.id);
      closeServiceModal();
      openDrawer();
    });

    refreshIcons();
  }

  function closeServiceModal() {
    const modal = $('#modal');
    const overlay = $('#modal-overlay');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    overlay?.classList.remove('is-open');
    if (!$('#drawer')?.classList.contains('is-open')) {
      document.body.classList.remove('is-locked');
    }
  }

  /* =====================================================================
     6. COTIZADOR LATERAL (DRAWER) + LOCALSTORAGE + WHATSAPP
     ===================================================================== */
  function getItemPricing(item) {
    const fleet = getFleet();
    if (item.kind === 'part') {
      const part = DATA.parts[item.refId];
      if (!part) return null;
      const tier = item.mode === 'rebuild' ? part.rebuild : part.maint;
      const unitPrice = calcUnitPrice(tier.price, fleet);
      return {
        title: part.short || part.name,
        subtitle: tier.label,
        modeBadge: item.mode === 'rebuild' ? 'Reconstrucción' : 'Calibración / Mant.',
        unit: part.unit,
        unitPrice,
        subtotal: unitPrice * item.qty,
        canToggleMode: true
      };
    }

    const srv = DATA.services.find((s) => s.id === item.refId);
    if (!srv) return null;
    const unitPrice = calcUnitPrice(srv.from, fleet);
    return {
      title: srv.title,
      subtitle: srv.tag,
      modeBadge: 'Servicio de banco',
      unit: srv.unit,
      unitPrice,
      subtotal: unitPrice * item.qty,
      canToggleMode: false
    };
  }

  function addPartToCart(partKey, mode = 'maint') {
    const part = DATA.parts[partKey];
    if (!part) return;
    const cleanMode = mode === 'rebuild' ? 'rebuild' : 'maint';
    const id = `part:${partKey}:${cleanMode}`;
    const existing = state.items.find((it) => it.id === id);

    if (existing) {
      existing.qty = clamp(existing.qty + (part.perCylinder ? state.cylinders : 1), 1, 24);
    } else {
      state.items.push({
        id,
        kind: 'part',
        refId: partKey,
        mode: cleanMode,
        perCylinder: Boolean(part.perCylinder),
        qty: part.perCylinder ? state.cylinders : 1
      });
    }

    saveState();
    renderCart(true);
    showToast(`${part.short} agregado al presupuesto`);
  }

  function addServiceToCart(serviceId) {
    const srv = DATA.services.find((s) => s.id === serviceId);
    if (!srv) return;
    const id = `srv:${srv.id}`;
    const existing = state.items.find((it) => it.id === id);

    if (existing) {
      existing.qty = clamp(existing.qty + 1, 1, 24);
    } else {
      state.items.push({
        id,
        kind: 'service',
        refId: srv.id,
        mode: 'maint',
        perCylinder: Boolean(srv.perCylinder),
        qty: srv.perCylinder ? state.cylinders : 1
      });
    }

    saveState();
    renderCart(true);
    showToast(`${srv.title} agregado`);
  }

  function renderCart(bumpBadges = false) {
    const listEl = $('#cart-list');
    const emptyEl = $('#cart-empty');
    const clearBtn = $('#clear-cart');
    const orderCodeEl = $('#order-code');
    if (orderCodeEl) orderCodeEl.textContent = state.orderCode;

    let totalUSD = 0;
    const validItems = [];

    state.items.forEach((it) => {
      const info = getItemPricing(it);
      if (!info) return;
      totalUSD += info.subtotal;
      validItems.push({ item: it, info });
    });

    // Actualizar contadores y totales en toda la interfaz
    const itemCount = validItems.length;
    $$('[data-cart-count]').forEach((el) => {
      el.textContent = String(itemCount);
      if (bumpBadges) {
        el.classList.remove('bump');
        void el.offsetWidth;
        el.classList.add('bump');
      }
    });
    $$('[data-cart-total]').forEach((el) => {
      el.textContent = fmtUSD(totalUSD);
    });

    if (!listEl || !emptyEl) return;

    if (validItems.length === 0) {
      listEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
      if (clearBtn) clearBtn.classList.add('hidden');
    } else {
      emptyEl.classList.add('hidden');
      if (clearBtn) clearBtn.classList.remove('hidden');

      listEl.innerHTML = validItems
        .map(({ item, info }) => `
          <li class="cart-item rounded-2xl border border-td-line bg-white p-3.5">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <span class="inline-block font-display text-[10px] font-bold uppercase tracking-[.14em] ${item.mode === 'rebuild' ? 'text-td-red' : 'text-td-orange'}">
                  ${esc(info.modeBadge)}
                </span>
                <h4 class="font-display font-semibold text-[14.5px] text-td-ink leading-snug">${esc(info.title)}</h4>
                <p class="text-[12px] text-td-graphite truncate">${esc(info.subtitle)} · ${fmtUSD(info.unitPrice)}/${esc(info.unit)}</p>
              </div>
              <button
                type="button"
                data-cart-remove="${esc(item.id)}"
                class="w-7 h-7 rounded-lg hover:bg-red-50 text-td-graphite hover:text-td-red grid place-items-center shrink-0 transition-colors"
                aria-label="Quitar ${esc(info.title)}"
              >
                <i data-lucide="x" class="w-4 h-4"></i>
              </button>
            </div>

            <div class="mt-3 pt-2.5 border-t border-td-line/70 flex items-center justify-between gap-2">
              <div class="inline-flex items-center rounded-xl border border-td-line bg-td-bg p-0.5">
                <button type="button" data-cart-dec="${esc(item.id)}" class="w-7 h-7 rounded-lg hover:bg-white grid place-items-center font-bold" aria-label="Disminuir cantidad">−</button>
                <span class="px-2.5 font-display text-[12.5px] font-semibold tabular">${item.qty} ${esc(info.unit)}${item.qty > 1 ? 's' : ''}</span>
                <button type="button" data-cart-inc="${esc(item.id)}" class="w-7 h-7 rounded-lg hover:bg-white grid place-items-center font-bold" aria-label="Aumentar cantidad">+</button>
              </div>

              <div class="flex items-center gap-2">
                ${
                  info.canToggleMode
                    ? `<button type="button" data-cart-toggle="${esc(item.id)}" class="text-[11px] font-semibold text-td-graphite hover:text-td-red underline underline-offset-2">
                        Cambiar a ${item.mode === 'rebuild' ? 'Mant.' : 'Reconst.'}
                       </button>`
                    : ''
                }
                <span class="font-display font-bold text-base text-td-ink tabular">${fmtUSD(info.subtotal)}</span>
              </div>
            </div>
          </li>`)
        .join('');
    }

    // Estado visual de entrega (pieza vs vehículo completo)
    $$('[data-delivery]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.delivery === state.delivery ? 'true' : 'false');
    });

    // Líneas de WhatsApp
    const lineOpts = $('#line-opts');
    if (lineOpts) {
      lineOpts.innerHTML = DATA.business.phones
        .map((ph, idx) => {
          const active = state.phoneIdx === idx;
          return `
            <button
              type="button"
              class="radio-card text-left rounded-2xl border border-td-line bg-white p-3 transition-colors"
              data-select-line="${idx}"
              aria-pressed="${active ? 'true' : 'false'}"
            >
              <div class="flex items-center justify-between">
                <span class="font-display text-[10px] tracking-[.16em] uppercase text-td-graphite">Línea 0${idx + 1}</span>
                <span class="rc-dot w-4 h-4 rounded-full border-2 border-td-line"></span>
              </div>
              <p class="font-display font-bold text-[14px] mt-1 tabular">${esc(ph.label)}</p>
            </button>`;
        })
        .join('');
    }

    refreshIcons();
  }

  function openDrawer() {
    const drawer = $('#drawer');
    const overlay = $('#drawer-overlay');
    if (!drawer) return;
    closeHotspotCard();
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    overlay?.classList.add('is-open');
    document.body.classList.add('is-locked');
  }

  function closeDrawer() {
    const drawer = $('#drawer');
    const overlay = $('#drawer-overlay');
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    overlay?.classList.remove('is-open');
    if (!$('#modal')?.classList.contains('is-open')) {
      document.body.classList.remove('is-locked');
    }
  }

  function buildWhatsAppOrderURL() {
    const fleet = getFleet();
    const phone = DATA.business.phones[state.phoneIdx] || DATA.business.phones[0];
    const deliveryText =
      state.delivery === 'completo'
        ? 'Llevaré el vehículo / tractor completo al taller'
        : 'Llevaré la pieza desmontada al laboratorio';

    const lines = [
      DATA.business.waHeader,
      `Hola 👋 Quiero gestionar la orden *${state.orderCode}* desde el Laboratorio Web:`,
      '',
      `*Flota:* ${fleet.name} (${state.cylinders} cilindros)`,
      `*Modalidad:* ${deliveryText}`
    ];

    if (state.name.trim()) lines.push(`*Cliente:* ${state.name.trim()}`);
    if (state.place.trim()) lines.push(`*Motor / Ubicación:* ${state.place.trim()}`);

    let total = 0;
    const priced = state.items
      .map((it) => ({ it, info: getItemPricing(it) }))
      .filter((x) => x.info);

    if (priced.length > 0) {
      lines.push('', '*Piezas / Servicios seleccionados:*');
      priced.forEach(({ it, info }, i) => {
        total += info.subtotal;
        lines.push(
          `${i + 1}. *${info.title}* (${info.modeBadge}) — ${it.qty} × ${fmtUSD(info.unitPrice)} = *${fmtUSD(info.subtotal)}*`
        );
      });
      lines.push('', `*Total estimado referencial:* ${fmtUSD(total)} USD`);
    } else {
      lines.push('', 'Deseo asesoría y diagnóstico para mi sistema de inyección diésel.');
    }

    if (state.notes.trim()) {
      lines.push('', `*Síntomas / Notas:* ${state.notes.trim()}`);
    }

    lines.push('', 'Quedo atento a disponibilidad en Acarigua-Araure. ¡Gracias!');
    return `https://wa.me/${phone.wa}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function updateStaticWhatsAppLinks() {
    const phone = DATA.business.phones[state.phoneIdx] || DATA.business.phones[0];
    const fleet = getFleet();

    const diagMsg = `${DATA.business.waHeader}\nHola, deseo agendar un diagnóstico en laboratorio para mi *${fleet.name}* (${state.cylinders} cilindros) en Acarigua-Araure.`;
    const genMsg = `${DATA.business.waHeader}\nHola, vengo de su web interactiva y deseo cotizar un servicio de inyección diésel (${fleet.name}).`;

    $$('[data-wa="diagnostico"]').forEach((a) => {
      a.href = `https://wa.me/${phone.wa}?text=${encodeURIComponent(diagMsg)}`;
    });
    $$('[data-wa="general"]').forEach((a) => {
      a.href = `https://wa.me/${phone.wa}?text=${encodeURIComponent(genMsg)}`;
    });
  }

  /* =====================================================================
     7. CONTACTO, HORARIO EN VIVO (VENEZUELA) Y TELEMETRÍA EN VIVO
     ===================================================================== */
  function initContactAndHours() {
    const phoneList = $('#phone-list');
    if (phoneList) {
      phoneList.innerHTML = `
        <span class="w-11 h-11 rounded-xl bg-td-red/20 text-td-red grid place-items-center shrink-0">
          <svg class="w-5 h-5"><use href="#i-wa" /></svg>
        </span>
        <div class="min-w-0 flex-1">
          <span class="block text-[12px] text-white/50">WhatsApp y atención directa</span>
          <div class="mt-1 flex flex-wrap gap-2">
            ${DATA.business.phones
              .map(
                (p) => `
                <a
                  href="https://wa.me/${esc(p.wa)}?text=${encodeURIComponent(`${DATA.business.waHeader}\nHola, deseo consultar un servicio diésel.`)}"
                  target="_blank"
                  rel="noopener"
                  class="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-td-red px-2.5 py-1 font-display font-semibold text-[13.5px] transition-colors tabular"
                >
                  <span>${esc(p.label)}</span>
                  <i data-lucide="arrow-up-right" class="w-3.5 h-3.5 opacity-75"></i>
                </a>`
              )
              .join('')}
          </div>
        </div>
      `;
    }

    const hoursList = $('#hours-list');
    if (hoursList) {
      hoursList.innerHTML = DATA.business.hoursText
        .map(
          ([day, hrs]) => `
          <div class="flex items-baseline justify-between gap-3">
            <dt class="text-white/70">${esc(day)}</dt>
            <dd class="font-display font-medium text-white text-right tabular">${esc(hrs)}</dd>
          </div>`
        )
        .join('');
    }

    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    updateLiveHoursBadge();
    window.setInterval(updateLiveHoursBadge, 60000);
  }

  function updateLiveHoursBadge() {
    const dot = $('#hours-dot');
    const txt = $('#hours-text');
    if (!dot || !txt) return;

    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: DATA.business.timezone || 'America/Caracas',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);

      const map = {};
      parts.forEach((p) => { map[p.type] = p.value; });
      const dayIdx = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[map.weekday] ?? now.getDay();
      const mins = (Number(map.hour) % 24) * 60 + Number(map.minute);

      const ranges = DATA.business.hours[dayIdx] || [];
      const toMin = (hhmm) => {
        const [h, m] = hhmm.split(':').map(Number);
        return h * 60 + m;
      };

      const isOpen = ranges.some(([start, end]) => mins >= toMin(start) && mins < toMin(end));

      dot.classList.toggle('live-dot--green', isOpen);
      dot.classList.toggle('live-dot--off', !isOpen);
      txt.textContent = isOpen
        ? 'Abierto ahora en Acarigua-Araure · Banco activo'
        : 'Cerrado ahora · Recibimos tu presupuesto por WhatsApp';
    } catch (_) {
      txt.textContent = 'Lun–Vie 7:30 a.m. – 5:30 p.m. · Sáb 8:00 a.m. – 12:00 m';
    }
  }

  function initLabTelemetryAndCounters() {
    const flowEl = $('#live-flow');
    const barEl = $('#live-bar');

    if (flowEl && barEl) {
      window.setInterval(() => {
        if (document.hidden) return;
        const flow = (42.3 + Math.random() * 0.6).toFixed(1);
        const bar = Math.round(1596 + Math.random() * 12).toLocaleString('es-VE');
        flowEl.textContent = flow;
        barEl.textContent = bar;
      }, 1500);
    }

    const counters = $$('[data-count]');
    if (!counters.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          io.unobserve(el);
          animateCounter(el);
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach((c) => io.observe(c));
  }

  function animateCounter(el) {
    const target = Number(el.dataset.count) || 0;
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1200;
    const start = performance.now();

    function frame(now) {
      const p = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(eased * target);
      el.textContent = `${prefix}${val}${suffix}`;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* =====================================================================
     8. COREOGRAFÍA DE SCROLL (60FPS · SOLO TRANSFORM & OPACITY)
     ===================================================================== */
  let revealObserver = null;

  function initScrollChoreography() {
    const navbar = $('#navbar');
    const heroMedia = $('#hero-media');
    const parallaxEls = $$('[data-parallax]');
    const navLinks = $$('[data-nav]');
    const sections = ['inicio', 'visor', 'servicios', 'laboratorio', 'contacto']
      .map((id) => ({ id, el: document.getElementById(id) }))
      .filter((s) => s.el);

    // IntersectionObserver para revelados escalonados
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    $$('[data-reveal]').forEach((el) => revealObserver.observe(el));

    let ticking = false;

    function updateOnFrame() {
      ticking = false;
      const sy = window.scrollY;
      const vh = window.innerHeight;

      // 1) Navbar inteligente
      if (navbar) {
        navbar.classList.toggle('is-scrolled', sy > 36);
      }

      // 2) Sección activa en navbar
      let activeSection = 'inicio';
      const probe = sy + vh * 0.34;
      for (const s of sections) {
        const top = s.el.offsetTop;
        if (probe >= top) activeSection = s.id;
      }
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.nav === activeSection);
      });

      // 3) Hero Parallax
      if (heroMedia && sy < vh * 1.3) {
        const y = (sy * 0.2).toFixed(1);
        heroMedia.style.transform = `translate3d(0, ${y}px, 0)`;
      }

      // 4) Elementos técnicos flotantes con parallax
      for (const el of parallaxEls) {
        const speed = Number(el.dataset.parallax) || 0;
        if (!speed) continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -220 || rect.top > vh + 220) continue;
        const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
        const py = (centerOffset * speed).toFixed(1);
        el.style.transform = `translate3d(0, ${py}px, 0)`;
      }

      // 5) Scrollytelling 360° en contenedor sticky (escritorio)
      if (isDesktopSticky() && visorEls.scrollWrap) {
        const rect = visorEls.scrollWrap.getBoundingClientRect();
        const scrollable = visorEls.scrollWrap.offsetHeight - vh;
        if (scrollable > 40) {
          const progress = clamp(-rect.top / scrollable, 0, 1);
          if (visorEls.railFill) {
            visorEls.railFill.style.transform = `scaleY(${progress.toFixed(4)})`;
          }

          // Solo cambiar nivel por scroll cuando el visor está en pantalla y sin lock manual activo
          if (rect.top <= 40 && rect.bottom >= vh - 40 && performance.now() > state.manualScrollUntil) {
            // Histéresis suave para evitar parpadeo en fronteras
            const rawIdx = Math.min(DATA.levels.length - 1, Math.floor(progress * DATA.levels.length));
            if (rawIdx !== state.activeLevel) {
              const boundary = Math.max(rawIdx, state.activeLevel) / DATA.levels.length;
              if (Math.abs(progress - boundary) > 0.018 || progress <= 0.01 || progress >= 0.99) {
                setLevel(rawIdx, { syncScroll: false, scan: true });
              }
            }
          }
        }
      }

      // 6) Mantener alineada la ficha flotante del hotspot
      if (state.openHs) {
        positionHotspotCard();
      }
    }

    function requestTick() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateOnFrame);
      }
    }

    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', requestTick, { passive: true });
    requestTick();
  }

  /* =====================================================================
     9. EVENTOS GLOBALES DE UI (DRAWER, MENÚ MÓVIL, INPUTS, TOAST)
     ===================================================================== */
  let toastTimer = null;
  function showToast(msg) {
    const toast = $('#toast');
    const txt = $('#toast-text');
    if (!toast || !txt) return;
    txt.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-on');
    }, 2400);
  }

  function initGlobalEvents() {
    // Menú móvil
    const menuBtn = $('#menu-btn');
    const mobileMenu = $('#mobile-menu');

    function closeMobileMenu() {
      if (!mobileMenu || !menuBtn) return;
      mobileMenu.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }

    menuBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = mobileMenu.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    $$('a', mobileMenu).forEach((a) => a.addEventListener('click', closeMobileMenu));

    // Delegación global de clics
    document.addEventListener('click', (e) => {
      if (mobileMenu?.classList.contains('is-open') && !e.target.closest('#mobile-menu') && !e.target.closest('#menu-btn')) {
        closeMobileMenu();
      }

      if (e.target.closest('[data-open-drawer]')) {
        openDrawer();
        return;
      }

      if (e.target.closest('[data-close-drawer]')) {
        closeDrawer();
        return;
      }

      if (e.target.closest('[data-close-modal]')) {
        closeServiceModal();
        return;
      }

      const srvCard = e.target.closest('[data-open-service]');
      if (srvCard) {
        openServiceModal(srvCard.dataset.openService);
        return;
      }

      const fleetBtn = e.target.closest('[data-select-fleet]');
      if (fleetBtn) {
        setFleet(fleetBtn.dataset.selectFleet);
        return;
      }

      const cylBtn = e.target.closest('[data-select-cyl]');
      if (cylBtn) {
        setCylinders(Number(cylBtn.dataset.selectCyl));
        return;
      }

      const delBtn = e.target.closest('[data-delivery]');
      if (delBtn) {
        state.delivery = delBtn.dataset.delivery === 'completo' ? 'completo' : 'pieza';
        saveState();
        renderCart();
        return;
      }

      const lineBtn = e.target.closest('[data-select-line]');
      if (lineBtn) {
        state.phoneIdx = Number(lineBtn.dataset.selectLine) === 1 ? 1 : 0;
        saveState();
        renderCart();
        updateStaticWhatsAppLinks();
        return;
      }

      // Acciones dentro de items del carrito
      const decBtn = e.target.closest('[data-cart-dec]');
      if (decBtn) {
        const it = state.items.find((x) => x.id === decBtn.dataset.cartDec);
        if (it) {
          if (it.qty <= 1) {
            state.items = state.items.filter((x) => x.id !== it.id);
          } else {
            it.qty -= 1;
          }
          saveState();
          renderCart();
        }
        return;
      }

      const incBtn = e.target.closest('[data-cart-inc]');
      if (incBtn) {
        const it = state.items.find((x) => x.id === incBtn.dataset.cartInc);
        if (it) {
          it.qty = clamp(it.qty + 1, 1, 24);
          saveState();
          renderCart();
        }
        return;
      }

      const remBtn = e.target.closest('[data-cart-remove]');
      if (remBtn) {
        state.items = state.items.filter((x) => x.id !== remBtn.dataset.cartRemove);
        saveState();
        renderCart();
        return;
      }

      const togBtn = e.target.closest('[data-cart-toggle]');
      if (togBtn) {
        const it = state.items.find((x) => x.id === togBtn.dataset.cartToggle);
        if (it && it.kind === 'part') {
          const nextMode = it.mode === 'rebuild' ? 'maint' : 'rebuild';
          const nextId = `part:${it.refId}:${nextMode}`;
          const dup = state.items.find((x) => x.id === nextId);
          if (dup) {
            dup.qty = clamp(dup.qty + it.qty, 1, 24);
            state.items = state.items.filter((x) => x.id !== it.id);
          } else {
            it.mode = nextMode;
            it.id = nextId;
          }
          saveState();
          renderCart();
        }
      }
    });

    // Soporte de teclado (Enter en tarjetas + Escape + flechas en visor)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const srvCard = document.activeElement?.closest?.('[data-open-service]');
        if (srvCard) {
          e.preventDefault();
          openServiceModal(srvCard.dataset.openService);
          return;
        }
      }

      if (e.key === 'Escape') {
        if (state.openHs) closeHotspotCard();
        if ($('#modal')?.classList.contains('is-open')) closeServiceModal();
        if ($('#drawer')?.classList.contains('is-open')) closeDrawer();
        closeMobileMenu();
        return;
      }

      if (
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
        !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName || '') &&
        !$('#drawer')?.classList.contains('is-open') &&
        !$('#modal')?.classList.contains('is-open')
      ) {
        const vRect = visorEls.stageFrame?.getBoundingClientRect();
        if (vRect && vRect.top < window.innerHeight * 0.75 && vRect.bottom > window.innerHeight * 0.25) {
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const next = (state.activeLevel + dir + DATA.levels.length) % DATA.levels.length;
          setLevel(next, { syncScroll: true, scan: true });
        }
      }
    });

    // Vaciar carrito
    $('#clear-cart')?.addEventListener('click', () => {
      state.items = [];
      saveState();
      renderCart();
      showToast('Presupuesto vaciado');
    });

    // Inputs del formulario del drawer
    const bindField = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = state[key] || '';
      el.addEventListener('input', () => {
        state[key] = el.value;
        saveState();
      });
    };
    bindField('f-name', 'name');
    bindField('f-place', 'place');
    bindField('f-notes', 'notes');

    // Enviar orden por WhatsApp
    $('#send-wa')?.addEventListener('click', () => {
      const url = buildWhatsAppOrderURL();
      window.open(url, '_blank', 'noopener');
    });
  }

  /* =====================================================================
     ARRANQUE
     ===================================================================== */
  function boot() {
    initPreloader();
    initMarquee();
    initVisor();
    renderServices();
    initContactAndHours();
    renderCart(false);
    updateStaticWhatsAppLinks();
    initGlobalEvents();
    initLabTelemetryAndCounters();
    initScrollChoreography();
    refreshIcons();
    window.addEventListener('load', refreshIcons, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
