import { DEFAULT_PARAMS, FILM_SIMULATIONS, STARTER_RECIPES, getFilmById } from './film-profiles.js';
import { FujiWebGLEngine } from './webgl-engine.js';
import { parseExifFromBuffer, normalizeExif } from './exif-parser.js';
import { FRAME_STYLES, compositeFramedPhoto } from './frame-renderer.js';

const STORAGE_KEY = 'fuji_lab_custom_recipes_v1';
const PARAMS_STORAGE_KEY = 'fuji_lab_last_params_v1';

// State
let params = loadLastParams();
let exif = normalizeExif({}, Date.now());
let isSamplePhoto = true;
let showOriginal = false;
let exportFormat = 'image/jpeg';
let renderQueued = false;

// Offscreen WebGL canvas + Display canvas
const glCanvas = document.createElement('canvas');
let engine = null;

// DOM refs
const previewCanvas = document.getElementById('previewCanvas');
const previewCtx = previewCanvas.getContext('2d');
const fileInput = document.getElementById('fileInput');
const compareBadge = document.getElementById('compareBadge');
const sampleNotice = document.getElementById('sampleNotice');
const exifMiniChip = document.getElementById('exifMiniChip');
const activeFilmCode = document.getElementById('activeFilmCode');
const activeFilmTitle = document.getElementById('activeFilmTitle');
const filmCarousel = document.getElementById('filmCarousel');
const filmTagline = document.getElementById('filmTagline');
const frameSelector = document.getElementById('frameSelector');
const recipeListEl = document.getElementById('recipeList');
const toastEl = document.getElementById('toast');

function loadLastParams() {
  try {
    const saved = localStorage.getItem(PARAMS_STORAGE_KEY);
    if (saved) return { ...DEFAULT_PARAMS, ...JSON.parse(saved) };
  } catch {}
  return { ...DEFAULT_PARAMS };
}

function saveLastParams() {
  try {
    localStorage.setItem(PARAMS_STORAGE_KEY, JSON.stringify(params));
  } catch {}
}

function loadCustomRecipes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

function saveCustomRecipes(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
}

/**
 * Generates a rich photographic sample scene with sky, foliage, terracotta building,
 * streetlamp highlight, and warm portrait tones so users can test simulations immediately.
 */
function createSampleScene() {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 960;
  const ctx = c.getContext('2d');

  // Golden hour sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#2A5C8F');
  sky.addColorStop(0.55, '#6FA3C7');
  sky.addColorStop(0.85, '#E4B88A');
  sky.addColorStop(1, '#F5C48D');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 960);

  // Soft sun glow
  const sun = ctx.createRadialGradient(940, 260, 15, 940, 260, 280);
  sun.addColorStop(0, 'rgba(255, 250, 232, 0.98)');
  sun.addColorStop(0.25, 'rgba(255, 212, 145, 0.55)');
  sun.addColorStop(1, 'rgba(255, 190, 120, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 1280, 960);

  // Distant blue mountain silhouette
  ctx.fillStyle = '#38516B';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(280, 420);
  ctx.lineTo(540, 490);
  ctx.lineTo(860, 390);
  ctx.lineTo(1280, 480);
  ctx.lineTo(1280, 650);
  ctx.lineTo(0, 650);
  ctx.closePath();
  ctx.fill();

  // Kyoto/Tokyo Machiya warm wooden facade on left
  ctx.fillStyle = '#6D3E2E';
  ctx.fillRect(60, 330, 470, 470);
  ctx.fillStyle = '#B84B39';
  ctx.fillRect(90, 360, 190, 140);
  // Warm window light
  ctx.fillStyle = '#FFE4A3';
  ctx.fillRect(110, 385, 150, 90);
  // Slatted wood texture
  ctx.fillStyle = '#3A211A';
  for (let x = 310; x < 500; x += 22) {
    ctx.fillRect(x, 360, 10, 410);
  }
  // Roof overhang
  ctx.fillStyle = '#1E222B';
  ctx.beginPath();
  ctx.moveTo(30, 340);
  ctx.lineTo(560, 340);
  ctx.lineTo(530, 290);
  ctx.lineTo(75, 290);
  ctx.closePath();
  ctx.fill();

  // Foliage / cedar tree greens
  const greens = ['#2C5E3B', '#3E7B47', '#5C9858'];
  greens.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(690 + i * 85, 500 - i * 25, 110 - i * 12, 0, Math.PI * 2);
    ctx.fill();
  });

  // Wet asphalt street with reflections
  const road = ctx.createLinearGradient(0, 640, 0, 960);
  road.addColorStop(0, '#272B35');
  road.addColorStop(1, '#13151B');
  ctx.fillStyle = road;
  ctx.fillRect(0, 640, 1280, 320);

  // Neon sign & lantern
  ctx.fillStyle = '#E84A36';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(575, 370, 56, 86, 26) : ctx.fillRect(575, 370, 56, 86);
  ctx.fill();
  ctx.fillStyle = '#FFE8B8';
  ctx.fillRect(591, 392, 24, 42);

  // Cyan/teal street sign accent
  ctx.fillStyle = '#2B939D';
  ctx.fillRect(1020, 410, 140, 74);
  ctx.fillStyle = '#F4F1EA';
  ctx.font = '700 28px -apple-system, sans-serif';
  ctx.fillText('FUJI 35', 1038, 456);

  // Warm street reflection
  const refl = ctx.createLinearGradient(0, 660, 0, 940);
  refl.addColorStop(0, 'rgba(255, 165, 95, 0.35)');
  refl.addColorStop(1, 'rgba(43, 147, 157, 0.08)');
  ctx.fillStyle = refl;
  ctx.fillRect(520, 660, 220, 260);

  // Subtle pedestrian silhouette + warm skin-tone color check patches
  ctx.fillStyle = '#171920';
  ctx.beginPath();
  ctx.arc(825, 565, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(803, 592, 44, 130);

  return c;
}

function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => {
    renderQueued = false;
    renderNow();
  });
}

function renderNow() {
  if (!engine || !engine.texture) return;

  if (showOriginal) {
    engine.render(params, { showOriginal: true, maxDimension: 1440 });
    previewCanvas.width = glCanvas.width;
    previewCanvas.height = glCanvas.height;
    previewCtx.drawImage(glCanvas, 0, 0);
    compareBadge.classList.remove('hidden');
    return;
  }

  compareBadge.classList.add('hidden');
  engine.render(params, { showOriginal: false, maxDimension: 1440 });
  const framed = compositeFramedPhoto(glCanvas, params, exif);
  previewCanvas.width = framed.width;
  previewCanvas.height = framed.height;
  previewCtx.drawImage(framed, 0, 0);
}

// UI Sync
function syncUI() {
  const film = getFilmById(params.filmId);
  activeFilmCode.textContent = film.code;
  activeFilmCode.style.background = film.badgeColor;
  activeFilmTitle.textContent = film.name;
  filmTagline.textContent = film.tagline;

  document.querySelectorAll('.film-card').forEach((card) => {
    card.classList.toggle('active', card.dataset.id === params.filmId);
  });

  // Sliders
  const sliderKeys = ['exposure', 'highlights', 'shadows', 'color', 'clarity', 'wbTemp', 'grainAmount', 'halation', 'vignette'];
  sliderKeys.forEach((key) => {
    const input = document.getElementById(`ctrl-${key}`);
    const out = document.getElementById(`val-${key}`);
    if (!input || !out) return;
    input.value = params[key];
    if (key === 'exposure') {
      out.textContent = `${params[key] > 0 ? '+' : ''}${Number(params[key]).toFixed(2)} EV`;
    } else if (['grainAmount', 'halation', 'vignette'].includes(key)) {
      out.textContent = `${Math.round(params[key])}%`;
    } else {
      out.textContent = `${params[key] > 0 ? '+' : ''}${params[key]}`;
    }
  });

  // Segmented controls
  document.querySelectorAll('#ctrl-colorChrome button').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.val) === Number(params.colorChrome));
  });
  document.querySelectorAll('#ctrl-grainSize button').forEach((btn) => {
    btn.classList.toggle('active', Math.abs(Number(btn.dataset.val) - Number(params.grainSize)) < 0.2);
  });

  // WB Shift cursor
  const wbCursor = document.getElementById('wbCursor');
  const xPct = ((params.wbShiftR + 9) / 18) * 100;
  const yPct = ((9 - params.wbShiftB) / 18) * 100;
  wbCursor.style.left = `${xPct}%`;
  wbCursor.style.top = `${yPct}%`;
  document.getElementById('wbShiftReadout').textContent =
    `R: ${params.wbShiftR > 0 ? '+' : ''}${params.wbShiftR} · B: ${params.wbShiftB > 0 ? '+' : ''}${params.wbShiftB}`;

  // Frames & Toggles
  document.querySelectorAll('.frame-option').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.frame === params.frameStyle);
  });
  document.getElementById('ctrl-dateStamp').checked = Boolean(params.dateStamp);
  document.getElementById('ctrl-showExif').checked = Boolean(params.showExif);

  // EXIF fields
  document.getElementById('exif-camera').value = exif.camera || '';
  document.getElementById('exif-focal').value = exif.focal || '';
  document.getElementById('exif-aperture').value = exif.aperture || '';
  document.getElementById('exif-shutter').value = exif.shutter || '';
  document.getElementById('exif-iso').value = exif.iso || '';
  document.getElementById('exif-dateFull').value = exif.dateFull || '';
  document.getElementById('exif-caption').value = exif.caption || '';

  const camShort = (exif.camera || 'CAMERA').replace(/^Apple\s+/i, '');
  exifMiniChip.textContent = `${camShort} · ${exif.focal} ${exif.aperture}`;

  saveLastParams();
}

function buildFilmCarousel() {
  filmCarousel.innerHTML = '';
  FILM_SIMULATIONS.forEach((film) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'film-card';
    btn.dataset.id = film.id;
    btn.innerHTML = `
      <span class="film-card-code" style="background:${film.badgeColor}">${film.code}</span>
      <span class="film-card-name">${film.name}</span>
      <span class="film-card-zh">${film.zhName}</span>
    `;
    btn.addEventListener('click', () => {
      params.filmId = film.id;
      syncUI();
      scheduleRender();
    });
    filmCarousel.appendChild(btn);
  });
}

function buildFrameSelector() {
  frameSelector.innerHTML = '';
  FRAME_STYLES.forEach((f) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'frame-option';
    btn.dataset.frame = f.id;
    btn.innerHTML = `
      <span class="frame-option-name">${f.name}</span>
      <span class="frame-option-desc">${f.desc}</span>
    `;
    btn.addEventListener('click', () => {
      params.frameStyle = f.id;
      syncUI();
      scheduleRender();
    });
    frameSelector.appendChild(btn);
  });
}

function renderRecipeList() {
  const custom = loadCustomRecipes();
  const all = [...custom, ...STARTER_RECIPES];
  recipeListEl.innerHTML = '';

  all.forEach((recipe) => {
    const film = getFilmById(recipe.params?.filmId);
    const row = document.createElement('div');
    row.className = 'recipe-item';

    const info = document.createElement('div');
    info.className = 'recipe-info';
    info.innerHTML = `
      <div class="recipe-name">
        <span class="film-code-badge" style="background:${film.badgeColor}">${film.code}</span>
        <span>${escapeHtml(recipe.name)}</span>
      </div>
      <div class="recipe-note">${escapeHtml(recipe.note || film.name)}</div>
    `;
    info.addEventListener('click', () => {
      params = {
        ...DEFAULT_PARAMS,
        ...recipe.params,
        frameStyle: params.frameStyle,
        dateStamp: params.dateStamp,
        showExif: params.showExif
      };
      syncUI();
      scheduleRender();
      showToast(`已套用配方：${recipe.name}`);
    });

    const btns = document.createElement('div');
    btns.className = 'recipe-btns';

    if (!recipe.builtin) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-mini';
      delBtn.textContent = '刪除';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = loadCustomRecipes().filter((r) => r.id !== recipe.id);
        saveCustomRecipes(next);
        renderRecipeList();
        showToast('已刪除自訂配方');
      });
      btns.appendChild(delBtn);
    }

    row.appendChild(info);
    row.appendChild(btns);
    recipeListEl.appendChild(row);
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

// Photo upload handler
async function handleFileSelect(file) {
  if (!file) return;
  try {
    const buffer = await file.arrayBuffer();
    exif = parseExifFromBuffer(buffer, file.lastModified || Date.now());
    let loadedImg;
    if (window.createImageBitmap) {
      loadedImg = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } else {
      loadedImg = await new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = reject;
        img.src = url;
      });
    }

    engine.setImage(loadedImg);
    isSamplePhoto = false;
    sampleNotice.classList.add('hidden');
    syncUI();
    scheduleRender();
    showToast(exif.hasRealExif ? `已載入照片並讀取 EXIF (${exif.camera})` : '已載入照片');
  } catch (err) {
    console.error(err);
    showToast('無法讀取這張照片，請試試其他圖片');
  }
}

function setupControls() {
  // Tabs
  document.querySelectorAll('.dock-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.dock-tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      document.querySelectorAll('.dock-panel').forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      document.getElementById(`panel-${tab.dataset.tab}`).classList.add('active');
    });
  });

  // Sliders
  ['exposure', 'highlights', 'shadows', 'color', 'clarity', 'wbTemp', 'grainAmount', 'halation', 'vignette'].forEach((key) => {
    const el = document.getElementById(`ctrl-${key}`);
    el.addEventListener('input', () => {
      params[key] = Number(el.value);
      syncUI();
      scheduleRender();
    });
  });

  // Segmented controls
  document.querySelectorAll('#ctrl-colorChrome button').forEach((btn) => {
    btn.addEventListener('click', () => {
      params.colorChrome = Number(btn.dataset.val);
      syncUI();
      scheduleRender();
    });
  });

  document.querySelectorAll('#ctrl-grainSize button').forEach((btn) => {
    btn.addEventListener('click', () => {
      params.grainSize = Number(btn.dataset.val);
      syncUI();
      scheduleRender();
    });
  });

  // 2D WB Shift Touch Pad
  const wbPad = document.getElementById('wbPad');
  let draggingWb = false;
  const updateWbFromPointer = (clientX, clientY) => {
    const rect = wbPad.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    params.wbShiftR = Math.round(nx * 18 - 9);
    params.wbShiftB = Math.round(9 - ny * 18);
    syncUI();
    scheduleRender();
  };
  wbPad.addEventListener('pointerdown', (e) => {
    draggingWb = true;
    wbPad.setPointerCapture(e.pointerId);
    updateWbFromPointer(e.clientX, e.clientY);
  });
  wbPad.addEventListener('pointermove', (e) => {
    if (draggingWb) updateWbFromPointer(e.clientX, e.clientY);
  });
  wbPad.addEventListener('pointerup', () => { draggingWb = false; });
  wbPad.addEventListener('pointercancel', () => { draggingWb = false; });

  document.getElementById('btnResetWb').addEventListener('click', () => {
    params.wbShiftR = 0;
    params.wbShiftB = 0;
    params.wbTemp = 0;
    syncUI();
    scheduleRender();
  });

  // Toggles & EXIF inputs
  document.getElementById('ctrl-dateStamp').addEventListener('change', (e) => {
    params.dateStamp = e.target.checked;
    syncUI();
    scheduleRender();
  });
  document.getElementById('ctrl-showExif').addEventListener('change', (e) => {
    params.showExif = e.target.checked;
    syncUI();
    scheduleRender();
  });

  ['camera', 'focal', 'aperture', 'shutter', 'iso', 'dateFull', 'caption'].forEach((field) => {
    const input = document.getElementById(`exif-${field}`);
    input.addEventListener('input', () => {
      exif[field] = input.value;
      if (field === 'dateFull') {
        const m = input.value.match(/(\d{2,4})\D+(\d{1,2})\D+(\d{1,2})/);
        if (m) {
          exif.dateFilmStamp = `'${String(m[1]).slice(-2)} ${m[2].padStart(2, '0')} ${m[3].padStart(2, '0')}`;
        }
      }
      scheduleRender();
    });
  });

  // Hold-to-compare on canvas and compare button
  const btnCompare = document.getElementById('btnCompare');
  const startCompare = (e) => {
    if (e.cancelable) e.preventDefault();
    showOriginal = true;
    renderNow();
  };
  const endCompare = () => {
    if (!showOriginal) return;
    showOriginal = false;
    renderNow();
  };

  [previewCanvas, btnCompare].forEach((el) => {
    el.addEventListener('pointerdown', startCompare);
    el.addEventListener('pointerup', endCompare);
    el.addEventListener('pointerleave', endCompare);
    el.addEventListener('pointercancel', endCompare);
  });

  // File input
  fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
      e.target.value = '';
    }
  });

  // Reset
  document.getElementById('btnReset').addEventListener('click', () => {
    params = { ...DEFAULT_PARAMS };
    syncUI();
    scheduleRender();
    showToast('已重設為預設底片參數');
  });

  // Recipes
  document.getElementById('btnSaveRecipe').addEventListener('click', () => {
    const film = getFilmById(params.filmId);
    const name = window.prompt('幫你的專屬富士配方取個名字：', `我的 ${film.name}`);
    if (!name || !name.trim()) return;
    const note = window.prompt('寫一句備註（選填，例如：適合陰天街拍）：', `${film.zhName} · R${params.wbShiftR >= 0 ? '+' : ''}${params.wbShiftR}/B${params.wbShiftB >= 0 ? '+' : ''}${params.wbShiftB}`);
    const next = [
      {
        id: `custom_${Date.now()}`,
        name: name.trim(),
        note: (note || '').trim(),
        builtin: false,
        params: { ...params }
      },
      ...loadCustomRecipes()
    ];
    saveCustomRecipes(next);
    renderRecipeList();
    showToast(`已儲存配方：${name.trim()}`);
  });

  // Recipe Import/Export Modal
  const recipeIoModal = document.getElementById('recipeIoModal');
  const recipeIoText = document.getElementById('recipeIoText');
  document.getElementById('btnImportRecipe').addEventListener('click', () => {
    recipeIoText.value = JSON.stringify(loadCustomRecipes(), null, 2);
    recipeIoModal.classList.remove('hidden');
  });
  document.getElementById('closeRecipeIoModal').addEventListener('click', () => recipeIoModal.classList.add('hidden'));
  document.getElementById('btnCopyRecipes').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(loadCustomRecipes(), null, 2));
      showToast('已複製自訂配方 JSON');
    } catch {
      recipeIoText.select();
      showToast('請手動全選複製');
    }
  });
  document.getElementById('btnApplyImport').addEventListener('click', () => {
    try {
      const parsed = JSON.parse(recipeIoText.value);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      const valid = list.filter((r) => r && r.name && r.params).map((r, i) => ({
        ...r,
        id: `import_${Date.now()}_${i}`,
        builtin: false
      }));
      if (!valid.length) throw new Error('empty');
      saveCustomRecipes([...valid, ...loadCustomRecipes()]);
      renderRecipeList();
      recipeIoModal.classList.add('hidden');
      showToast(`成功匯入 ${valid.length} 個配方`);
    } catch {
      showToast('JSON 格式不正確，請檢查後重試');
    }
  });

  // Export Modal
  const exportModal = document.getElementById('exportModal');
  const exportPreviewWrap = document.getElementById('exportPreviewWrap');
  const exportResultImg = document.getElementById('exportResultImg');

  document.getElementById('btnExport').addEventListener('click', () => {
    exportPreviewWrap.classList.add('hidden');
    exportModal.classList.remove('hidden');
  });
  document.getElementById('closeExportModal').addEventListener('click', () => exportModal.classList.add('hidden'));

  document.querySelectorAll('#exportFormat button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#exportFormat button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      exportFormat = btn.dataset.fmt;
    });
  });

  document.getElementById('btnConfirmExport').addEventListener('click', async () => {
    showToast('正在以最高畫質顯影...');
    await new Promise((r) => setTimeout(r, 30));

    engine.render(params, { showOriginal: false, maxDimension: 4096 });
    const finalCanvas = compositeFramedPhoto(glCanvas, params, exif);
    const ext = exportFormat === 'image/png' ? 'png' : 'jpg';
    const film = getFilmById(params.filmId);
    const fileName = `FUJILAB_${film.code}_${Date.now()}.${ext}`;

    finalCanvas.toBlob(async (blob) => {
      if (!blob) {
        showToast('輸出失敗，請重試');
        return;
      }

      // Show long-pressable preview image inside modal (great fallback on iOS!)
      const previewUrl = URL.createObjectURL(blob);
      exportResultImg.src = previewUrl;
      exportPreviewWrap.classList.remove('hidden');

      const file = new File([blob], fileName, { type: exportFormat });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: `FUJI LAB · ${film.name}`
          });
          showToast('已完成分享 / 儲存');
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      // Desktop / non-WebShare fallback download
      const a = document.createElement('a');
      a.href = previewUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast('已產生高畫質成品！iPhone 可長按預覽圖儲存');
    }, exportFormat, 0.95);
  });

  // Install guide modal
  const installModal = document.getElementById('installModal');
  const btnInstallHelp = document.getElementById('btnInstallHelp');
  if (window.navigator.standalone === true) {
    btnInstallHelp.classList.add('hidden');
  }
  btnInstallHelp.addEventListener('click', () => installModal.classList.remove('hidden'));
  document.getElementById('closeInstallModal').addEventListener('click', () => installModal.classList.add('hidden'));
  document.getElementById('btnCloseInstallOk').addEventListener('click', () => installModal.classList.add('hidden'));
}

function init() {
  try {
    engine = new FujiWebGLEngine(glCanvas);
  } catch (err) {
    alert(err.message);
    return;
  }

  buildFilmCarousel();
  buildFrameSelector();
  renderRecipeList();
  setupControls();

  // Load rich sample scene initially
  const sample = createSampleScene();
  engine.setImage(sample);
  syncUI();
  renderNow();

  // Register PWA Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
