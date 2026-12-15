/**
 * FGC Open Scorebars — Casters Studio Panel Module
 * Lets operators upload a custom PNG (1920x1080) and visually position/style
 * 1 or more casters (Name + optional @Handle) with drag-and-drop, snap guides,
 * max-width resizing, quick layouts, and live OBS synchronization.
 */
(function () {
  'use strict';

  const DEFAULT_BOX = {
    x: 110, y: 745, maxWidth: 440, fontSize: 78, align: 'left',
    fontFamily: '', fontWeight: 700, color: '#ffffff',
    letterSpacing: 1, textTransform: 'uppercase',
    strokeWidth: 0, strokeColor: '#000000', shadow: true, rotation: 0
  };

  const FONT_OPTIONS = [
    ['', '— Use Global Casters Font —'],
    ['Akira Expanded', 'Akira Expanded (Valquiria Display)'],
    ['Montserrat', 'Montserrat (Valquiria Brand)'],
    ['Bebas Neue', 'Bebas Neue (Valquiria Condensed)'],
    ['Uni Sans', 'Uni Sans (Valquiria Subtitles)'],
    ['Barlow Condensed', 'Barlow Condensed (Broadcast Pro)'],
    ['Chakra Petch', 'Chakra Petch (Cyber Tekken)'],
    ['Orbitron', 'Orbitron (Futuristic Sci-Fi)'],
    ['Teko', 'Teko (Aggressive Fighting)'],
    ['Rajdhani', 'Rajdhani (Tactical HUD)'],
    ['Russo One', 'Russo One (Heavy Block)'],
    ['Oswald', 'Oswald (TV Esports)'],
    ['Anton', 'Anton (Heavy Street)'],
    ['Exo 2', 'Exo 2 (Modern Dynamic)'],
    ['Black Ops One', 'Black Ops One (Military Stencil)']
  ];

  const GLOBAL_FONT_OPTIONS = FONT_OPTIONS.slice(1);

  let mounted = false;
  let rootEl = null;
  let previewFrame = null;
  let previewBg = 'checker';
  let dragEnabled = true;
  let snapEnabled = true;
  let linkPairDrag = false;
  let showFrames = false;
  let previewPinned = false;
  let selectedCasterId = 'caster_1';
  let selectedField = 'name'; // 'name' | 'handle'
  let galleryItems = [];
  let galleryLoaded = false;

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const panelApi = () => window.__FGC_PANEL__ || null;
  const tr = (s) => (window.FGC_I18N ? window.FGC_I18N.t(s) : s);

  function getCastersState() {
    const st = panelApi()?.getState?.();
    const cs = st?.castersScreen;
    if (cs && typeof cs === 'object' && Array.isArray(cs.casters) && cs.casters.length) {
      return cs;
    }
    return {
      visible: true,
      introNonce: 0,
      bgImageUrl: '',
      bgFit: 'cover',
      bgOpacity: 100,
      bgVisible: true,
      anim: 'slide-down',
      fontFamily: 'Bebas Neue',
      casters: [
        makeCaster('caster_1', 'CASTER 1', '@caster1', 110, 745, 440, 'left'),
        makeCaster('caster_2', 'CASTER 2', '@caster2', 1370, 745, 440, 'right')
      ]
    };
  }

  function makeCaster(id, name, handle, x, y, maxWidth, align) {
    return {
      id,
      visible: true,
      name,
      handle,
      showHandle: true,
      nameBox: { ...DEFAULT_BOX, x, y, maxWidth, fontSize: 78, align, textTransform: 'uppercase' },
      handleBox: {
        ...DEFAULT_BOX,
        x: align === 'right' ? Math.round(x + (maxWidth - Math.min(maxWidth, 380))) : x,
        y: y + 86,
        maxWidth: Math.min(maxWidth, 380),
        fontSize: 30,
        align,
        fontWeight: 600,
        textTransform: 'none'
      }
    };
  }

  function ensureSelection(cs) {
    const list = cs?.casters || [];
    if (!list.length) return null;
    let found = list.find(c => c.id === selectedCasterId);
    if (!found) {
      found = list[0];
      selectedCasterId = found.id;
    }
    if (selectedField !== 'name' && selectedField !== 'handle') {
      selectedField = 'name';
    }
    return found;
  }

  function commitCasters(patch, immediate = false) {
    const api = panelApi();
    if (!api?.commitState) return;
    api.commitState({ castersScreen: patch }, immediate);
  }

  function mutateCastersList(mutator, immediate = true) {
    const cs = getCastersState();
    const cloned = structuredClone(cs.casters);
    const result = mutator(cloned, cs);
    if (result === false) return;
    commitCasters({ casters: cloned }, immediate);
  }

  function buildFontSelectHtml(isGlobal) {
    const opts = isGlobal ? GLOBAL_FONT_OPTIONS : FONT_OPTIONS;
    if (window.FGC_CUSTOM_FONTS?.buildSelectOptionsHtml) {
      return window.FGC_CUSTOM_FONTS.buildSelectOptionsHtml(opts);
    }
    return opts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('');
  }

  function pushPreview() {
    if (!previewFrame?.contentWindow) return;
    const st = panelApi()?.getState?.();
    const fonts = window.FGC_CUSTOM_FONTS?.getFonts?.() || [];
    previewFrame.contentWindow.postMessage({ type: 'fonts-update', fonts }, '*');
    previewFrame.contentWindow.postMessage({
      type: 'casters-preview-config',
      bg: previewBg,
      drag: dragEnabled,
      snap: snapEnabled,
      linkPair: linkPairDrag,
      showFrames,
      selected: { casterId: selectedCasterId, field: selectedField }
    }, '*');
    if (st) {
      previewFrame.contentWindow.postMessage({ type: 'state-update', state: st }, '*');
    }
  }

  function triggerIntro() {
    const cs = getCastersState();
    commitCasters({ introNonce: Number(cs.introNonce || 0) + 1 }, true);
    try { previewFrame?.contentWindow?.postMessage({ type: 'test-casters-entry' }, '*'); } catch {}
  }

  async function refreshGallery() {
    const api = panelApi();
    if (!api?.isHttp) return;
    try {
      const r = await fetch('/api/media/casters-art', { cache: 'no-store' });
      const data = await r.json();
      if (data?.ok && Array.isArray(data.images)) {
        galleryItems = data.images;
        galleryLoaded = true;
        renderGallery();
      }
    } catch {}
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.readAsDataURL(file);
    });
  }

  async function handlePngUpload(file) {
    const api = panelApi();
    if (!file) return;
    if (!/^image\/(png|webp|jpeg|jpg|svg\+xml)$/i.test(file.type || '') && !/\.(png|webp|jpe?g|svg)$/i.test(file.name || '')) {
      api?.toast?.(tr('Please select a PNG, WebP, JPG, or SVG image.'), true);
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      api?.toast?.(tr('Image exceeds 12 MB limit.'), true);
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (api?.isHttp) {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'casters-art', name: file.name, dataUrl })
        });
        const data = await res.json();
        if (!res.ok || !data?.ok) {
          throw new Error(data?.error || 'Upload failed');
        }
        commitCasters({ bgImageUrl: data.url, bgVisible: true }, true);
        api?.toast?.(tr('Casters PNG uploaded & applied'));
        await refreshGallery();
      } else {
        commitCasters({ bgImageUrl: dataUrl, bgVisible: true }, true);
        api?.toast?.(tr('Casters PNG applied'));
      }
    } catch (err) {
      api?.toast?.(err?.message || tr('Failed to upload PNG'), true);
    }
  }

  async function deleteGalleryImage(filename) {
    const api = panelApi();
    if (!api?.isHttp || !filename) return;
    try {
      const res = await fetch('/api/media/casters-art/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename })
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) throw new Error(data?.error || 'Delete failed');
      const cs = getCastersState();
      if (cs.bgImageUrl && decodeURIComponent(cs.bgImageUrl).endsWith(`/${filename}`)) {
        commitCasters({ bgImageUrl: '' }, true);
      }
      api?.toast?.(tr('Image deleted'));
      await refreshGallery();
    } catch (err) {
      api?.toast?.(err?.message || tr('Could not delete image'), true);
    }
  }

  function applyQuickLayout(count) {
    const n = Math.max(1, Math.min(4, Number(count) || 2));
    const cs = getCastersState();
    const existing = structuredClone(cs.casters);
    const tplName = existing[0]?.nameBox || DEFAULT_BOX;
    const tplHandle = existing[0]?.handleBox || { ...DEFAULT_BOX, fontSize: 30, fontWeight: 600, textTransform: 'none' };

    // Clean balanced 1920x1080 bottom-third layouts for 1, 2, 3 or 4 casters
    const PRESETS = {
      1: [{ x: 620, y: 760, w: 680, align: 'center' }],
      2: [
        { x: 110, y: 745, w: 460, align: 'left' },
        { x: 1350, y: 745, w: 460, align: 'right' }
      ],
      3: [
        { x: 70, y: 760, w: 480, align: 'center' },
        { x: 720, y: 760, w: 480, align: 'center' },
        { x: 1370, y: 760, w: 480, align: 'center' }
      ],
      4: [
        { x: 50, y: 775, w: 420, align: 'center' },
        { x: 515, y: 775, w: 420, align: 'center' },
        { x: 985, y: 775, w: 420, align: 'center' },
        { x: 1450, y: 775, w: 420, align: 'center' }
      ]
    };

    const slots = PRESETS[n];
    const nextList = slots.map((slot, i) => {
      const prev = existing[i];
      const nameSize = n >= 4 ? 58 : n === 3 ? 66 : (tplName.fontSize || 78);
      const handleSize = n >= 4 ? 24 : n === 3 ? 28 : (tplHandle.fontSize || 30);
      const handleY = slot.y + Math.round(nameSize * 1.08);
      return {
        id: prev?.id || `caster_${Date.now().toString(36)}_${i + 1}`,
        visible: true,
        name: prev?.name || `CASTER ${i + 1}`,
        handle: prev?.handle ?? `@caster${i + 1}`,
        showHandle: prev ? prev.showHandle !== false : true,
        nameBox: {
          ...tplName,
          x: slot.x,
          y: slot.y,
          maxWidth: slot.w,
          fontSize: nameSize,
          align: slot.align
        },
        handleBox: {
          ...tplHandle,
          x: slot.x,
          y: handleY,
          maxWidth: slot.w,
          fontSize: handleSize,
          align: slot.align
        }
      };
    });

    selectedCasterId = nextList[0].id;
    commitCasters({ casters: nextList }, true);
    panelApi()?.toast?.(tr(`Arranged layout for ${n} caster${n > 1 ? 's' : ''}`));
  }

  function addCaster() {
    mutateCastersList((list) => {
      if (list.length >= 12) {
        panelApi()?.toast?.(tr('Maximum 12 casters reached'), true);
        return false;
      }
      const idx = list.length + 1;
      const last = list[list.length - 1];
      const baseName = last?.nameBox || DEFAULT_BOX;
      const baseHandle = last?.handleBox || { ...DEFAULT_BOX, fontSize: 30, fontWeight: 600, textTransform: 'none' };
      const newX = Math.max(40, Math.min(1440, Math.round((Number(baseName.x || 120) + 180) % 1480)));
      const newY = Math.max(40, Math.min(920, Math.round(Number(baseName.y || 745))));
      const id = `caster_${Date.now().toString(36)}_${idx}`;
      const next = {
        id,
        visible: true,
        name: `CASTER ${idx}`,
        handle: `@caster${idx}`,
        showHandle: true,
        nameBox: { ...baseName, x: newX, y: newY },
        handleBox: { ...baseHandle, x: newX, y: Math.min(1000, newY + Math.round((baseName.fontSize || 72) * 1.1)) }
      };
      list.push(next);
      selectedCasterId = id;
      selectedField = 'name';
    }, true);
  }

  function duplicateCaster(casterId) {
    mutateCastersList((list) => {
      if (list.length >= 12) return false;
      const idx = list.findIndex(c => c.id === casterId);
      if (idx < 0) return false;
      const src = list[idx];
      const copy = structuredClone(src);
      copy.id = `caster_${Date.now().toString(36)}_${list.length + 1}`;
      copy.name = `${src.name || 'CASTER'} 2`;
      copy.nameBox.x = Math.min(1600, Number(src.nameBox.x || 0) + 60);
      copy.nameBox.y = Math.min(960, Number(src.nameBox.y || 0) + 40);
      copy.handleBox.x = Math.min(1600, Number(src.handleBox.x || 0) + 60);
      copy.handleBox.y = Math.min(1010, Number(src.handleBox.y || 0) + 40);
      list.splice(idx + 1, 0, copy);
      selectedCasterId = copy.id;
    }, true);
  }

  function removeCaster(casterId) {
    mutateCastersList((list) => {
      if (list.length <= 1) {
        panelApi()?.toast?.(tr('At least 1 caster is required'), true);
        return false;
      }
      const idx = list.findIndex(c => c.id === casterId);
      if (idx < 0) return false;
      list.splice(idx, 1);
      if (selectedCasterId === casterId) {
        selectedCasterId = list[Math.max(0, idx - 1)].id;
      }
    }, true);
  }

  function pullFromScorebar() {
    const api = panelApi();
    const cm = api?.getState?.()?.commentators;
    if (!cm) return;
    const incoming = [
      { name: cm.c1Name || '', handle: cm.c1Handle || '' },
      { name: cm.c2Name || '', handle: cm.c2Handle || '' },
      { name: cm.c3Name || '', handle: cm.c3Handle || '' }
    ].filter(x => x.name.trim() || x.handle.trim());
    if (!incoming.length) {
      api?.toast?.(tr('No commentators found in Scorebar tab'), true);
      return;
    }
    mutateCastersList((list) => {
      incoming.forEach((inc, i) => {
        if (list[i]) {
          list[i].name = inc.name;
          list[i].handle = inc.handle;
          list[i].visible = true;
        } else {
          const ref = list[list.length - 1] || makeCaster('c', '', '', 110, 745, 440, 'center');
          list.push({
            id: `caster_${Date.now().toString(36)}_${i + 1}`,
            visible: true,
            name: inc.name,
            handle: inc.handle,
            showHandle: true,
            nameBox: { ...ref.nameBox, x: Math.min(1440, (ref.nameBox.x || 100) + 220) },
            handleBox: { ...ref.handleBox, x: Math.min(1440, (ref.handleBox.x || 100) + 220) }
          });
        }
      });
    }, true);
    api?.toast?.(tr('Pulled names & handles from Scorebar'));
  }

  function pushToScorebar() {
    const api = panelApi();
    const cs = getCastersState();
    const visible = cs.casters.filter(c => c.visible !== false);
    const patch = {
      c1Name: visible[0]?.name || '',
      c1Handle: visible[0]?.handle || '',
      c2Name: visible[1]?.name || '',
      c2Handle: visible[1]?.handle || '',
      c3Name: visible[2]?.name || '',
      c3Handle: visible[2]?.handle || ''
    };
    api?.commitState?.({ commentators: patch }, true);
    api?.toast?.(tr('Synced top 3 casters to Scorebar commentators'));
  }

  async function exportCastersPng() {
    const api = panelApi();
    if (!api?.isHttp) {
      api?.toast?.(tr('PNG export requires the local server.'), true);
      return;
    }
    const btn = rootEl?.querySelector('#btn-cs-export-png');
    if (btn) btn.disabled = true;
    try {
      const res = await fetch('/api/export/png', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: 'casters', state: api.getState() })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || 'Export failed');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'casters-overlay-1080p.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      api?.toast?.(tr('Exported 1080p Casters PNG'));
    } catch (err) {
      api?.toast?.(err?.message || tr('PNG export failed'), true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function applyStyleToAll() {
    const cs = getCastersState();
    const active = ensureSelection(cs);
    if (!active) return;
    const key = selectedField === 'handle' ? 'handleBox' : 'nameBox';
    const src = active[key];
    mutateCastersList((list) => {
      for (const c of list) {
        if (!c[key]) continue;
        c[key] = {
          ...c[key],
          fontFamily: src.fontFamily,
          fontSize: src.fontSize,
          fontWeight: src.fontWeight,
          color: src.color,
          letterSpacing: src.letterSpacing,
          textTransform: src.textTransform,
          strokeWidth: src.strokeWidth,
          strokeColor: src.strokeColor,
          shadow: src.shadow
        };
      }
    }, true);
    panelApi()?.toast?.(tr('Style applied to all casters'));
  }

  function nudgeSelected(dx, dy) {
    mutateCastersList((list) => {
      const c = list.find(item => item.id === selectedCasterId);
      if (!c) return false;
      const key = selectedField === 'handle' ? 'handleBox' : 'nameBox';
      c[key].x = Math.round(Number(c[key].x || 0) + dx);
      c[key].y = Math.round(Number(c[key].y || 0) + dy);
      if (linkPairDrag) {
        const sibKey = key === 'nameBox' ? 'handleBox' : 'nameBox';
        c[sibKey].x = Math.round(Number(c[sibKey].x || 0) + dx);
        c[sibKey].y = Math.round(Number(c[sibKey].y || 0) + dy);
      }
    }, true);
  }

  function alignHelper(mode) {
    mutateCastersList((list) => {
      const c = list.find(item => item.id === selectedCasterId);
      if (!c) return false;
      const key = selectedField === 'handle' ? 'handleBox' : 'nameBox';
      const box = c[key];
      const ref = list[0]?.[key];
      if (mode === 'center-h') {
        box.x = Math.round((1920 - Number(box.maxWidth || 400)) / 2);
      } else if (mode === 'match-y' && ref) {
        box.y = Math.round(Number(ref.y || 745));
      } else if (mode === 'mirror-x' && ref) {
        box.x = Math.round(1920 - Number(ref.x || 100) - Number(box.maxWidth || 400));
        box.y = Math.round(Number(ref.y || 745));
        if (ref.align === 'left') box.align = 'right';
        else if (ref.align === 'right') box.align = 'left';
      }
    }, true);
  }

  function renderGallery() {
    const strip = rootEl?.querySelector('#cs-gallery-strip');
    if (!strip) return;
    const cs = getCastersState();
    const activeUrl = String(cs.bgImageUrl || '').trim();
    if (!galleryItems.length) {
      strip.innerHTML = `<div style="grid-column:1/-1;font-size:11.5px;color:var(--muted);padding:4px 0;">${esc(tr('No saved PNGs yet. Upload a 1920×1080 PNG above or drop it onto the preview.'))}</div>`;
      return;
    }
    strip.innerHTML = galleryItems.map((img) => {
      const isAct = activeUrl === img.url;
      return `
        <div class="cs-gallery-item${isAct ? ' is-active' : ''}" data-cs-pick-url="${esc(img.url)}" role="button" tabindex="0" title="${esc(img.label)}">
          <div class="cs-gallery-thumb"><img src="${esc(img.url)}" alt="${esc(img.label)}" loading="lazy" /></div>
          <div class="cs-gallery-meta">${esc(img.label)}</div>
          ${img.deletable ? `<button type="button" class="cs-gallery-del" data-cs-del-img="${esc(img.filename)}" title="${esc(tr('Delete image'))}">✕</button>` : ''}
        </div>
      `;
    }).join('');
  }

  function renderCastersList(cs) {
    const host = rootEl?.querySelector('#cs-casters-list');
    const countEl = rootEl?.querySelector('#cs-count-pill');
    const jumpsEl = rootEl?.querySelector('#cs-jump-pills');
    if (!host) return;
    const list = cs.casters || [];
    if (countEl) countEl.textContent = `${list.length}`;

    // Preserve focus if typing inside an input
    const activeEl = document.activeElement;
    const activeInputKey = activeEl?.dataset?.csFocusKey || '';
    const selStart = typeof activeEl?.selectionStart === 'number' ? activeEl.selectionStart : null;
    const selEnd = typeof activeEl?.selectionEnd === 'number' ? activeEl.selectionEnd : null;

    host.innerHTML = list.map((c, idx) => {
      const isSel = c.id === selectedCasterId;
      const isNameSel = isSel && selectedField === 'name';
      const isHandleSel = isSel && selectedField === 'handle';
      return `
        <div class="cs-caster-row${isSel ? ' is-selected' : ''}${c.visible === false ? ' is-hidden-caster' : ''}" data-cs-row="${esc(c.id)}">
          <div class="cs-caster-id-col">
            <span class="cs-caster-pill">C${idx + 1}</span>
          </div>
          <div class="cs-field-wrap">
            <div class="cs-field-label-row">
              <span>${esc(tr('Caster Name'))}</span>
              <button type="button" class="cs-mini-sel-btn${isNameSel ? ' is-active' : ''}" data-cs-sel="${esc(c.id)}" data-cs-field="name">${esc(tr('Position'))}</button>
            </div>
            <input type="text" value="${esc(c.name || '')}" placeholder="CASTER ${idx + 1}" data-cs-edit="${esc(c.id)}" data-cs-prop="name" data-cs-focus-key="${esc(c.id)}:name" />
          </div>
          <div class="cs-field-wrap">
            <div class="cs-field-label-row">
              <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;margin:0;color:var(--muted);">
                <input type="checkbox" ${c.showHandle !== false ? 'checked' : ''} data-cs-toggle-handle="${esc(c.id)}" />
                <span>@Handle</span>
              </label>
              <button type="button" class="cs-mini-sel-btn${isHandleSel ? ' is-active' : ''}" data-cs-sel="${esc(c.id)}" data-cs-field="handle">${esc(tr('Position'))}</button>
            </div>
            <input type="text" value="${esc(c.handle || '')}" placeholder="@caster${idx + 1}" ${c.showHandle === false ? 'disabled' : ''} data-cs-edit="${esc(c.id)}" data-cs-prop="handle" data-cs-focus-key="${esc(c.id)}:handle" />
          </div>
          <div class="cs-row-actions">
            <button type="button" class="${c.visible === false ? 'is-vis-off' : ''}" data-cs-vis="${esc(c.id)}" title="${esc(tr('Show / Hide Caster'))}">${c.visible === false ? '🚫' : '👁'}</button>
            <button type="button" data-cs-dup="${esc(c.id)}" title="${esc(tr('Duplicate Caster'))}">⧉</button>
            <button type="button" data-cs-del="${esc(c.id)}" ${list.length <= 1 ? 'disabled' : ''} title="${esc(tr('Remove Caster'))}">🗑</button>
          </div>
        </div>
      `;
    }).join('');

    if (jumpsEl) {
      jumpsEl.innerHTML = list.map((c, idx) => `
        <button type="button" class="${c.id === selectedCasterId ? 'is-active' : ''}" data-cs-jump="${esc(c.id)}">C${idx + 1}${c.name ? ` · ${esc(c.name.slice(0, 12))}` : ''}</button>
      `).join('');
    }

    if (activeInputKey) {
      const nextInput = host.querySelector(`[data-cs-focus-key="${CSS.escape(activeInputKey)}"]`);
      if (nextInput) {
        nextInput.focus();
        if (selStart !== null && selEnd !== null) {
          try { nextInput.setSelectionRange(selStart, selEnd); } catch {}
        }
      }
    }
  }

  function renderInspector(cs) {
    const active = ensureSelection(cs);
    if (!active || !rootEl) return;
    const idx = cs.casters.findIndex(c => c.id === active.id);
    const box = selectedField === 'handle' ? active.handleBox : active.nameBox;
    const fieldLabel = selectedField === 'handle' ? '@Handle' : tr('Name');

    const badge = rootEl.querySelector('#cs-sel-badge');
    if (badge) {
      badge.textContent = `C${idx + 1} · ${fieldLabel} · X:${Math.round(box.x)} Y:${Math.round(box.y)} · W:${Math.round(box.maxWidth)}`;
    }
    const inspTitle = rootEl.querySelector('#cs-insp-heading');
    if (inspTitle) {
      inspTitle.textContent = `C${idx + 1} — ${active.name || `Caster ${idx + 1}`}`;
    }

    rootEl.querySelectorAll('#cs-insp-field-seg button').forEach(b => {
      b.classList.toggle('active-chip', b.dataset.field === selectedField);
    });
    rootEl.querySelectorAll('#cs-align-seg button').forEach(b => {
      b.classList.toggle('active-chip', b.dataset.align === (box.align || 'left'));
    });
    rootEl.querySelectorAll('#cs-case-seg button').forEach(b => {
      b.classList.toggle('active-chip', b.dataset.case === (box.textTransform || 'none'));
    });

    const setVal = (sel, val) => {
      const el = rootEl.querySelector(sel);
      if (el && document.activeElement !== el) el.value = val;
    };
    setVal('#cs-box-x', Math.round(Number(box.x || 0)));
    setVal('#cs-box-y', Math.round(Number(box.y || 0)));
    setVal('#cs-box-w', Math.round(Number(box.maxWidth || 400)));
    setVal('#cs-box-rot', Number(box.rotation || 0));
    setVal('#cs-box-size', Math.round(Number(box.fontSize || 64)));
    setVal('#cs-box-weight', String(Number(box.fontWeight || 700)));
    setVal('#cs-box-spacing', Number(box.letterSpacing || 0));
    setVal('#cs-box-font', box.fontFamily || '');
    setVal('#cs-box-color', box.color || '#ffffff');
    setVal('#cs-box-color-hex', box.color || '#ffffff');
    setVal('#cs-box-stroke-w', Number(box.strokeWidth || 0));
    setVal('#cs-box-stroke-c', box.strokeColor || '#000000');

    const shChk = rootEl.querySelector('#cs-box-shadow');
    if (shChk) shChk.checked = box.shadow !== false;

    // Global & Artwork controls
    setVal('#cs-bg-fit', cs.bgFit || 'cover');
    setVal('#cs-bg-opacity', Math.round(Number(cs.bgOpacity ?? 100)));
    const opOut = rootEl.querySelector('#cs-bg-opacity-val');
    if (opOut) opOut.textContent = `${Math.round(Number(cs.bgOpacity ?? 100))}%`;
    const bgVis = rootEl.querySelector('#cs-bg-visible');
    if (bgVis) bgVis.checked = cs.bgVisible !== false;

    setVal('#cs-global-font', cs.fontFamily || 'Bebas Neue');
    setVal('#cs-anim', cs.anim || 'slide-down');

    // Artwork thumbnail
    const dz = rootEl.querySelector('#cs-art-dropzone');
    if (dz) {
      if (cs.bgImageUrl) {
        dz.innerHTML = `<img src="${esc(cs.bgImageUrl)}" alt="Casters PNG" />`;
      } else {
        dz.innerHTML = `<div class="cs-art-empty">⬆ ${esc(tr('Drop PNG here or click to upload'))}<br><small>1920×1080 RGBA</small></div>`;
      }
    }
    const clearBgBtn = rootEl.querySelector('#btn-cs-clear-bg');
    if (clearBgBtn) clearBgBtn.disabled = !cs.bgImageUrl;

    // Disable Match Y / Mirror X if C1 is selected
    const mirrorBtn = rootEl.querySelector('#btn-cs-mirror-x');
    const matchYBtn = rootEl.querySelector('#btn-cs-match-y');
    if (mirrorBtn) mirrorBtn.disabled = idx <= 0;
    if (matchYBtn) matchYBtn.disabled = idx <= 0;
  }

  function renderAll() {
    if (!mounted) return;
    const cs = getCastersState();
    ensureSelection(cs);
    renderCastersList(cs);
    renderInspector(cs);
    renderGallery();
    pushPreview();
  }

  function refreshFontDropdowns() {
    if (!rootEl) return;
    const boxFont = rootEl.querySelector('#cs-box-font');
    const globFont = rootEl.querySelector('#cs-global-font');
    const cs = getCastersState();
    const active = ensureSelection(cs);
    const box = active ? (selectedField === 'handle' ? active.handleBox : active.nameBox) : null;
    if (boxFont) {
      boxFont.innerHTML = buildFontSelectHtml(false);
      boxFont.value = box?.fontFamily || '';
    }
    if (globFont) {
      globFont.innerHTML = buildFontSelectHtml(true);
      globFont.value = cs.fontFamily || 'Bebas Neue';
    }
  }

  function updateSelectedBox(boxPatch, immediate = false) {
    mutateCastersList((list) => {
      const c = list.find(item => item.id === selectedCasterId);
      if (!c) return false;
      const key = selectedField === 'handle' ? 'handleBox' : 'nameBox';
      c[key] = { ...c[key], ...boxPatch };
    }, immediate);
  }

  function buildMarkup() {
    return `
      <div class="cs-workspace-shell">
        <section class="cs-preview-card" id="cs-preview-card">
          <div class="preview-toolbar">
            <div class="pv-left">
              <div class="pv-design-badge">
                <span class="pv-live-dot" aria-hidden="true"></span>
                <b>Casters Overlay · 1920×1080</b>
              </div>
              <div class="pv-bg-picker">
                <span class="pv-bg-lbl">Backdrop</span>
                <select id="cs-preview-bg" class="pv-bg-select" aria-label="Casters Preview Backdrop">
                  <option value="checker">🏁 Transparent (Alpha)</option>
                  <option value="cam-sim">🎥 Camera Layout Sim</option>
                  <option value="dark">⬛ Dark Studio</option>
                  <option value="green">🟩 Chroma Key (Green)</option>
                </select>
              </div>
            </div>
            <div class="pv-right">
              <div class="pv-tray" role="group" aria-label="Casters Canvas Tools">
                <button type="button" id="btn-cs-drag" class="active-chip" title="Drag caster text directly on the 1920x1080 preview">✋ Drag</button>
                <button type="button" id="btn-cs-snap" class="active-chip" title="Magnetic alignment snap guides (hold Ctrl while dragging to bypass)">🧲 Snap</button>
                <button type="button" id="btn-cs-link-pair" title="Move Name and @Handle together (or hold Alt while dragging)">🔗 Link Name+@</button>
                <button type="button" id="btn-cs-frames" title="Always show text bounding boxes in preview">📐 Frames</button>
              </div>
              <div class="pv-tray">
                <button type="button" id="btn-cs-pin" title="Pin Casters preview while scrolling">📌 Pin</button>
                <button type="button" id="btn-cs-export-png" title="Export 1920x1080 transparent PNG">⬇ Export PNG</button>
              </div>
            </div>
          </div>

          <div class="cs-preview-viewport" id="cs-preview-viewport">
            <iframe id="casters-preview-frame" src="casters.html?preview=1&bg=checker" title="Casters Live Preview"></iframe>
            <div class="cs-preview-drop-overlay">
              <span>⬆ Drop PNG file to set as Casters Background</span>
              <small style="color:var(--muted);font-weight:500;">1920×1080 transparent PNG recommended</small>
            </div>
          </div>

          <div class="cs-sel-bar">
            <div class="cs-sel-left">
              <span class="cs-sel-badge" id="cs-sel-badge">C1 · Name · X:110 Y:745 · W:440</span>
              <div class="cs-nudge-group" role="group" aria-label="Nudge Selected Text">
                <button type="button" data-cs-nudge="-5,0" title="Nudge Left 5px">←</button>
                <button type="button" data-cs-nudge="0,-5" title="Nudge Up 5px">↑</button>
                <button type="button" data-cs-nudge="0,5" title="Nudge Down 5px">↓</button>
                <button type="button" data-cs-nudge="5,0" title="Nudge Right 5px">→</button>
              </div>
              <span style="color:var(--muted);font-size:11px;">Tip: Drag edges on canvas to resize Max Width</span>
            </div>
            <div class="cs-jump-pills" id="cs-jump-pills"></div>
          </div>
        </section>

        <div class="cs-studio-grid">
          <div class="cs-col-left">
            <!-- PNG ARTWORK PANEL -->
            <section class="cs-panel-block" aria-label="Casters Background PNG">
              <div class="cs-block-head">
                <h2>🖼️ Background PNG Artwork</h2>
                <div class="cs-head-actions">
                  <label class="toggle-item" style="padding:3px 9px;font-size:11px;">
                    <input type="checkbox" id="cs-bg-visible" checked /> Show PNG
                  </label>
                  <button type="button" id="btn-cs-clear-bg" class="mini-tool-btn">✕ Clear PNG</button>
                </div>
              </div>

              <div class="cs-art-row">
                <div class="cs-art-dropzone" id="cs-art-dropzone" role="button" tabindex="0" title="Click or drop a PNG image"></div>
                <div class="cs-art-controls">
                  <div class="cs-art-btns">
                    <button type="button" id="btn-cs-upload-png" class="primary">⬆ Upload PNG</button>
                    <input type="file" id="file-cs-png" accept="image/png,image/webp,image/jpeg,image/svg+xml" style="display:none;" />
                    <span style="font-size:11px;color:var(--muted);">PNG (alpha), WebP, JPG or SVG · max 12 MB</span>
                  </div>
                  <div class="cs-art-settings">
                    <div class="cs-inline-field">
                      <span>Fit</span>
                      <select id="cs-bg-fit">
                        <option value="cover">Cover (Fill 16:9)</option>
                        <option value="contain">Contain (No Crop)</option>
                        <option value="fill">Stretch 1920×1080</option>
                      </select>
                    </div>
                    <div class="cs-inline-field">
                      <span>Opacity</span>
                      <input type="range" id="cs-bg-opacity" min="0" max="100" step="1" value="100" />
                      <span class="cs-num-readout" id="cs-bg-opacity-val">100%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="cs-gallery-wrap">
                <div class="cs-gallery-label">Saved Casters PNGs</div>
                <div class="cs-gallery-strip" id="cs-gallery-strip"></div>
              </div>
            </section>

            <!-- CASTERS ROSTER (1 OR MORE CASTERS) -->
            <section class="cs-panel-block" aria-label="Casters Roster">
              <div class="cs-block-head">
                <h2>🎙 Casters List <span class="cs-count-pill" id="cs-count-pill">2</span></h2>
                <div class="cs-head-actions">
                  <button type="button" id="btn-cs-pull-sb" title="Copy commentator names & handles from Scorebar tab">⇄ Pull from Scorebar</button>
                  <button type="button" id="btn-cs-push-sb" title="Send top 3 casters to Scorebar commentators bar">⇄ Push to Scorebar</button>
                  <button type="button" id="btn-cs-add" class="primary">+ Add Caster</button>
                </div>
              </div>

              <div class="cs-layout-bar">
                <span>Quick Auto-Arrange</span>
                <div class="cs-layout-pills">
                  <button type="button" data-cs-layout="1">1 Caster</button>
                  <button type="button" data-cs-layout="2">2 Casters</button>
                  <button type="button" data-cs-layout="3">3 Casters</button>
                  <button type="button" data-cs-layout="4">4 Casters</button>
                </div>
              </div>

              <div class="cs-casters-list" id="cs-casters-list"></div>
            </section>
          </div>

          <!-- PRECISION TEXT INSPECTOR -->
          <aside class="cs-panel-block cs-inspector" aria-label="Text Position and Style Inspector">
            <div class="cs-block-head">
              <h2 id="cs-insp-heading">C1 — CASTER 1</h2>
              <div class="seg-bar" id="cs-insp-field-seg">
                <button type="button" data-field="name" class="active-chip">Name</button>
                <button type="button" data-field="handle">@Handle</button>
              </div>
            </div>

            <div class="cs-insp-section">
              <div class="cs-insp-title">Position &amp; Box (1920×1080)</div>
              <div class="cs-grid-3">
                <div class="cs-ctrl">
                  <label for="cs-box-x">X (px)</label>
                  <input type="number" id="cs-box-x" step="1" />
                </div>
                <div class="cs-ctrl">
                  <label for="cs-box-y">Y (px)</label>
                  <input type="number" id="cs-box-y" step="1" />
                </div>
                <div class="cs-ctrl">
                  <label for="cs-box-w">Max Width</label>
                  <input type="number" id="cs-box-w" min="40" max="1920" step="5" />
                </div>
              </div>
              <div class="cs-grid-2">
                <div class="cs-ctrl">
                  <label>Alignment</label>
                  <div class="seg-bar" id="cs-align-seg">
                    <button type="button" data-align="left" class="active-chip">Left</button>
                    <button type="button" data-align="center">Center</button>
                    <button type="button" data-align="right">Right</button>
                  </div>
                </div>
                <div class="cs-ctrl">
                  <label for="cs-box-rot">Rotation (deg)</label>
                  <input type="number" id="cs-box-rot" min="-45" max="45" step="1" />
                </div>
              </div>
              <div class="cs-helper-btns">
                <button type="button" id="btn-cs-center-h" title="Center this text box horizontally on 1920px">↔ Center H</button>
                <button type="button" id="btn-cs-match-y" title="Copy vertical Y position from Caster 1">↕ Match Y = C1</button>
                <button type="button" id="btn-cs-mirror-x" title="Mirror X & alignment symmetrically from Caster 1">🪞 Mirror X from C1</button>
              </div>
            </div>

            <div class="cs-insp-section">
              <div class="cs-insp-title">Typography &amp; Color</div>
              <div class="cs-ctrl">
                <label for="cs-box-font">Font Override</label>
                <select id="cs-box-font"></select>
              </div>
              <div class="cs-grid-3">
                <div class="cs-ctrl">
                  <label for="cs-box-size">Size (px)</label>
                  <input type="number" id="cs-box-size" min="10" max="260" step="1" />
                </div>
                <div class="cs-ctrl">
                  <label for="cs-box-weight">Weight</label>
                  <select id="cs-box-weight">
                    <option value="400">400</option>
                    <option value="600">600</option>
                    <option value="700">700</option>
                    <option value="800">800</option>
                    <option value="900">900</option>
                  </select>
                </div>
                <div class="cs-ctrl">
                  <label for="cs-box-spacing">Tracking (px)</label>
                  <input type="number" id="cs-box-spacing" min="-10" max="40" step="0.5" />
                </div>
              </div>
              <div class="cs-grid-2">
                <div class="cs-ctrl">
                  <label for="cs-box-color">Text Color</label>
                  <div class="cs-color-row">
                    <input type="color" id="cs-box-color" value="#ffffff" />
                    <input type="text" id="cs-box-color-hex" value="#ffffff" />
                  </div>
                </div>
                <div class="cs-ctrl">
                  <label>Text Case</label>
                  <div class="seg-bar" id="cs-case-seg">
                    <button type="button" data-case="uppercase">ABC</button>
                    <button type="button" data-case="none">Abc</button>
                    <button type="button" data-case="lowercase">abc</button>
                  </div>
                </div>
              </div>
              <div class="cs-grid-2">
                <div class="cs-ctrl">
                  <label for="cs-box-stroke-w">Outline Width (px)</label>
                  <input type="number" id="cs-box-stroke-w" min="0" max="20" step="0.5" />
                </div>
                <div class="cs-ctrl">
                  <label for="cs-box-stroke-c">Outline Color</label>
                  <input type="color" id="cs-box-stroke-c" value="#000000" style="width:100%;height:32px;padding:2px;" />
                </div>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <label class="toggle-item" style="padding:4px 9px;font-size:11.5px;">
                  <input type="checkbox" id="cs-box-shadow" checked /> Drop Shadow
                </label>
                <button type="button" id="btn-cs-apply-all" title="Copy font, size, color, outline and shadow to all casters">✦ Apply Style to All</button>
              </div>
            </div>

            <div class="cs-insp-section">
              <div class="cs-insp-title">Overlay Defaults &amp; Transition</div>
              <div class="cs-grid-2">
                <div class="cs-ctrl">
                  <label for="cs-global-font">Default Font</label>
                  <select id="cs-global-font"></select>
                </div>
                <div class="cs-ctrl">
                  <label for="cs-anim">Entry Animation</label>
                  <select id="cs-anim">
                    <option value="slide-down">Slide Down</option>
                    <option value="slide-up">Slide Up</option>
                    <option value="fade">Smooth Fade</option>
                    <option value="zoom">Subtle Zoom</option>
                    <option value="none">Instant (None)</option>
                  </select>
                </div>
              </div>
              <button type="button" id="btn-cs-test-intro" class="cs-full-btn">🎬 Test Entry Animation</button>
            </div>
          </aside>
        </div>
      </div>
    `;
  }

  function bindEvents() {
    previewFrame = rootEl.querySelector('#casters-preview-frame');
    previewFrame?.addEventListener('load', pushPreview);

    // Preview toolbar
    rootEl.querySelector('#cs-preview-bg')?.addEventListener('change', (e) => {
      previewBg = e.target.value;
      pushPreview();
    });
    rootEl.querySelector('#btn-cs-drag')?.addEventListener('click', (e) => {
      dragEnabled = !dragEnabled;
      e.currentTarget.classList.toggle('active-chip', dragEnabled);
      pushPreview();
    });
    rootEl.querySelector('#btn-cs-snap')?.addEventListener('click', (e) => {
      snapEnabled = !snapEnabled;
      e.currentTarget.classList.toggle('active-chip', snapEnabled);
      pushPreview();
    });
    rootEl.querySelector('#btn-cs-link-pair')?.addEventListener('click', (e) => {
      linkPairDrag = !linkPairDrag;
      e.currentTarget.classList.toggle('active-chip', linkPairDrag);
      pushPreview();
    });
    rootEl.querySelector('#btn-cs-frames')?.addEventListener('click', (e) => {
      showFrames = !showFrames;
      e.currentTarget.classList.toggle('active-chip', showFrames);
      pushPreview();
    });
    rootEl.querySelector('#btn-cs-pin')?.addEventListener('click', (e) => {
      previewPinned = !previewPinned;
      e.currentTarget.classList.toggle('active-chip', previewPinned);
      rootEl.querySelector('#cs-preview-card')?.classList.toggle('is-pinned', previewPinned);
    });
    rootEl.querySelector('#btn-cs-export-png')?.addEventListener('click', exportCastersPng);

    // Drag & Drop PNG onto Preview Card or Artwork Dropzone
    const wireFileDrop = (el, activeCls) => {
      if (!el) return;
      el.addEventListener('dragover', (e) => {
        if (e.dataTransfer?.types?.includes('Files')) {
          e.preventDefault();
          el.classList.add(activeCls);
        }
      });
      el.addEventListener('dragleave', () => el.classList.remove(activeCls));
      el.addEventListener('drop', (e) => {
        e.preventDefault();
        el.classList.remove(activeCls);
        const file = e.dataTransfer?.files?.[0];
        if (file) handlePngUpload(file);
      });
    };
    wireFileDrop(rootEl.querySelector('#cs-preview-card'), 'is-file-drag');
    wireFileDrop(rootEl.querySelector('#cs-art-dropzone'), 'is-dragover');

    // PNG Upload Controls
    const fileInput = rootEl.querySelector('#file-cs-png');
    const triggerFilePick = () => fileInput?.click();
    rootEl.querySelector('#btn-cs-upload-png')?.addEventListener('click', triggerFilePick);
    rootEl.querySelector('#cs-art-dropzone')?.addEventListener('click', triggerFilePick);
    rootEl.querySelector('#cs-art-dropzone')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerFilePick(); }
    });
    fileInput?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) handlePngUpload(f);
      e.target.value = '';
    });
    rootEl.querySelector('#btn-cs-clear-bg')?.addEventListener('click', () => {
      commitCasters({ bgImageUrl: '' }, true);
    });
    rootEl.querySelector('#cs-bg-visible')?.addEventListener('change', (e) => {
      commitCasters({ bgVisible: e.target.checked }, true);
    });
    rootEl.querySelector('#cs-bg-fit')?.addEventListener('change', (e) => {
      commitCasters({ bgFit: e.target.value }, true);
    });
    rootEl.querySelector('#cs-bg-opacity')?.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      const out = rootEl.querySelector('#cs-bg-opacity-val');
      if (out) out.textContent = `${v}%`;
      commitCasters({ bgOpacity: v }, false);
    });

    // Gallery clicks
    rootEl.querySelector('#cs-gallery-strip')?.addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-cs-del-img]');
      if (delBtn) {
        e.stopPropagation();
        deleteGalleryImage(delBtn.dataset.csDelImg);
        return;
      }
      const item = e.target.closest('[data-cs-pick-url]');
      if (item) {
        commitCasters({ bgImageUrl: item.dataset.csPickUrl, bgVisible: true }, true);
      }
    });

    // Roster actions & Auto-layout
    rootEl.querySelector('#btn-cs-add')?.addEventListener('click', addCaster);
    rootEl.querySelector('#btn-cs-pull-sb')?.addEventListener('click', pullFromScorebar);
    rootEl.querySelector('#btn-cs-push-sb')?.addEventListener('click', pushToScorebar);
    rootEl.querySelectorAll('[data-cs-layout]').forEach(btn => {
      btn.addEventListener('click', () => applyQuickLayout(Number(btn.dataset.csLayout)));
    });

    // Selection bar nudges & jump pills
    rootEl.querySelectorAll('[data-cs-nudge]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const [dx, dy] = btn.dataset.csNudge.split(',').map(Number);
        const mult = e.shiftKey ? 4 : 1;
        nudgeSelected(dx * mult, dy * mult);
      });
    });
    rootEl.querySelector('#cs-jump-pills')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cs-jump]');
      if (!btn) return;
      selectedCasterId = btn.dataset.csJump;
      renderAll();
    });

    // Casters list delegation
    const listEl = rootEl.querySelector('#cs-casters-list');
    listEl?.addEventListener('input', (e) => {
      const inp = e.target.closest('[data-cs-edit]');
      if (!inp) return;
      const cid = inp.dataset.csEdit;
      const prop = inp.dataset.csProp;
      selectedCasterId = cid;
      selectedField = prop === 'handle' ? 'handle' : 'name';
      mutateCastersList((list) => {
        const c = list.find(item => item.id === cid);
        if (!c) return false;
        c[prop] = inp.value;
      }, false);
    });
    listEl?.addEventListener('focusin', (e) => {
      const inp = e.target.closest('[data-cs-edit]');
      if (!inp) return;
      const cid = inp.dataset.csEdit;
      const nextField = inp.dataset.csProp === 'handle' ? 'handle' : 'name';
      if (selectedCasterId !== cid || selectedField !== nextField) {
        selectedCasterId = cid;
        selectedField = nextField;
        renderInspector(getCastersState());
        pushPreview();
        listEl.querySelectorAll('.cs-caster-row').forEach(r => r.classList.toggle('is-selected', r.dataset.csRow === cid));
      }
    });
    listEl?.addEventListener('change', (e) => {
      const chk = e.target.closest('[data-cs-toggle-handle]');
      if (!chk) return;
      const cid = chk.dataset.csToggleHandle;
      mutateCastersList((list) => {
        const c = list.find(item => item.id === cid);
        if (!c) return false;
        c.showHandle = chk.checked;
      }, true);
    });
    listEl?.addEventListener('click', (e) => {
      const selBtn = e.target.closest('[data-cs-sel]');
      if (selBtn) {
        selectedCasterId = selBtn.dataset.csSel;
        selectedField = selBtn.dataset.csField;
        renderAll();
        return;
      }
      const visBtn = e.target.closest('[data-cs-vis]');
      if (visBtn) {
        const cid = visBtn.dataset.csVis;
        mutateCastersList((list) => {
          const c = list.find(item => item.id === cid);
          if (!c) return false;
          c.visible = c.visible === false;
        }, true);
        return;
      }
      const dupBtn = e.target.closest('[data-cs-dup]');
      if (dupBtn) { duplicateCaster(dupBtn.dataset.csDup); return; }
      const delBtn = e.target.closest('[data-cs-del]');
      if (delBtn) { removeCaster(delBtn.dataset.csDel); return; }
    });

    // Inspector controls
    rootEl.querySelector('#cs-insp-field-seg')?.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-field]');
      if (!b) return;
      selectedField = b.dataset.field;
      renderAll();
    });
    rootEl.querySelector('#cs-align-seg')?.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-align]');
      if (!b) return;
      updateSelectedBox({ align: b.dataset.align }, true);
    });
    rootEl.querySelector('#cs-case-seg')?.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-case]');
      if (!b) return;
      updateSelectedBox({ textTransform: b.dataset.case }, true);
    });

    const bindNum = (sel, key, isFloat = false) => {
      rootEl.querySelector(sel)?.addEventListener('input', (e) => {
        const v = isFloat ? parseFloat(e.target.value) : parseInt(e.target.value, 10);
        if (!Number.isFinite(v)) return;
        updateSelectedBox({ [key]: v }, false);
      });
    };
    bindNum('#cs-box-x', 'x');
    bindNum('#cs-box-y', 'y');
    bindNum('#cs-box-w', 'maxWidth');
    bindNum('#cs-box-rot', 'rotation');
    bindNum('#cs-box-size', 'fontSize');
    bindNum('#cs-box-spacing', 'letterSpacing', true);
    bindNum('#cs-box-stroke-w', 'strokeWidth', true);

    rootEl.querySelector('#cs-box-weight')?.addEventListener('change', (e) => {
      updateSelectedBox({ fontWeight: Number(e.target.value) || 700 }, true);
    });
    rootEl.querySelector('#cs-box-font')?.addEventListener('change', (e) => {
      updateSelectedBox({ fontFamily: e.target.value }, true);
    });
    rootEl.querySelector('#cs-box-color')?.addEventListener('input', (e) => {
      const hex = e.target.value;
      const txt = rootEl.querySelector('#cs-box-color-hex');
      if (txt) txt.value = hex;
      updateSelectedBox({ color: hex }, false);
    });
    rootEl.querySelector('#cs-box-color-hex')?.addEventListener('change', (e) => {
      const hex = e.target.value.trim();
      if (/^#[0-9a-fA-F]{3,8}$/.test(hex)) {
        const pick = rootEl.querySelector('#cs-box-color');
        if (pick && hex.length === 7) pick.value = hex;
        updateSelectedBox({ color: hex }, true);
      }
    });
    rootEl.querySelector('#cs-box-stroke-c')?.addEventListener('input', (e) => {
      updateSelectedBox({ strokeColor: e.target.value }, false);
    });
    rootEl.querySelector('#cs-box-shadow')?.addEventListener('change', (e) => {
      updateSelectedBox({ shadow: e.target.checked }, true);
    });

    rootEl.querySelector('#btn-cs-center-h')?.addEventListener('click', () => alignHelper('center-h'));
    rootEl.querySelector('#btn-cs-match-y')?.addEventListener('click', () => alignHelper('match-y'));
    rootEl.querySelector('#btn-cs-mirror-x')?.addEventListener('click', () => alignHelper('mirror-x'));
    rootEl.querySelector('#btn-cs-apply-all')?.addEventListener('click', applyStyleToAll);

    rootEl.querySelector('#cs-global-font')?.addEventListener('change', (e) => {
      commitCasters({ fontFamily: e.target.value }, true);
    });
    rootEl.querySelector('#cs-anim')?.addEventListener('change', (e) => {
      commitCasters({ anim: e.target.value }, true);
    });
    rootEl.querySelector('#btn-cs-test-intro')?.addEventListener('click', triggerIntro);

    // Listen to preview iframe messages (click-to-select & drag-to-reposition)
    window.addEventListener('message', (ev) => {
      const msg = ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'casters-select' && msg.casterId) {
        selectedCasterId = msg.casterId;
        selectedField = msg.field === 'handle' ? 'handle' : 'name';
        renderAll();
      } else if (msg.type === 'casters-drag' && Array.isArray(msg.updates) && msg.updates.length) {
        mutateCastersList((list) => {
          for (const upd of msg.updates) {
            const c = list.find(item => item.id === upd.casterId);
            if (!c) continue;
            const key = upd.field === 'handle' ? 'handleBox' : 'nameBox';
            c[key] = { ...c[key], ...upd.patch };
          }
        }, Boolean(msg.commit));
      }
    });

    window.FGC_CUSTOM_FONTS?.onChange?.(() => {
      refreshFontDropdowns();
      pushPreview();
    });
  }

  function init() {
    if (mounted) return;
    rootEl = document.getElementById('casters-studio-mount');
    if (!rootEl) return;
    mounted = true;
    rootEl.innerHTML = buildMarkup();
    refreshFontDropdowns();
    bindEvents();
    renderAll();
    refreshGallery();
  }

  window.FGC_CASTERS_STUDIO = {
    init,
    onOpen: () => {
      if (!mounted) init();
      renderAll();
      if (!galleryLoaded) refreshGallery();
    },
    onStateUpdate: () => {
      if (mounted) renderAll();
    },
    pushPreview,
    triggerIntro
  };
})();
