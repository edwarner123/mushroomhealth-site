/* ═══════════════════════════════════════
   MYCELIUM BACKGROUND
═══════════════════════════════════════ */
/* carousel background is set directly in the page markup */

/* ═══════════════════════════════════════
   NEURON IMAGE
═══════════════════════════════════════ */
/* (neuron image removed from the site) */

/* ═══════════════════════════════════════
   UTILITY FUNCTIONS (hoisted — needed early)
═══════════════════════════════════════ */
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.toggle('error', msg.startsWith('❌'));
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 2500);
}

function renderDropZone(zone, src) {
  const sizeKey = 'mh_dz_sz_' + zone.dataset.zone;
  const sizePct = parseInt(localStorage.getItem(sizeKey) || '100');

  zone.innerHTML = '';
  zone.style.position='relative'; zone.style.minHeight='unset'; zone.style.border='none';
  zone.style.background='transparent'; zone.style.cursor='default';
  zone.style.textAlign='center';

  // Image wrapper — controls width, centres image
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:inline-block;width:'+sizePct+'%;max-width:100%;';

  const img = document.createElement('img');
  img.src = src; img.alt = 'Photo';
  img.style.cssText = 'width:100%;height:auto;display:block;border-radius:8px;';
  wrap.appendChild(img);
  zone.appendChild(wrap);

  // Coin spin: front + a second copy on the back (rotated 180deg) so the
  // logo always reads the right way round, never mirrored.
  if (zone.dataset.coin) {
    wrap.classList.add('coin-stage');
    const coin = document.createElement('div');
    coin.className = 'coin';
    img.classList.add('coin-face');
    const back = img.cloneNode();
    back.classList.add('coin-back'); back.alt = '';
    back.setAttribute('aria-hidden', 'true');
    wrap.removeChild(img);
    coin.appendChild(img); coin.appendChild(back);
    wrap.appendChild(coin);
  }

  // Controls bar — only ever created in edit mode, which this published build can never enter
  if (editMode) {
    const bar = document.createElement('div');
    bar.style.cssText = 'position:absolute;top:6px;right:6px;display:flex;gap:4px;z-index:10;';

    function mkBtn(label, title) {
      const b = document.createElement('button');
      b.textContent = label; b.title = title;
      b.style.cssText = 'background:rgba(0,0,0,.6);color:#fff;border:none;border-radius:4px;padding:.2rem .45rem;font-size:.75rem;cursor:pointer;';
      return b;
    }

    const btnMinus = mkBtn('−', 'Smaller');
    const btnPlus  = mkBtn('+', 'Larger');
    const btnReplace = mkBtn('↺', 'Replace photo');

    btnMinus.addEventListener('click', () => {
      if (!editMode) return;
      const cur = parseInt(localStorage.getItem(sizeKey) || '100');
      const next = Math.max(20, cur - 10);
      localStorage.setItem(sizeKey, next);
      renderDropZone(zone, src);
    });
    btnPlus.addEventListener('click', () => {
      if (!editMode) return;
      const cur = parseInt(localStorage.getItem(sizeKey) || '100');
      const next = Math.min(100, cur + 10);
      localStorage.setItem(sizeKey, next);
      renderDropZone(zone, src);
    });

    const inp2 = document.createElement('input');
    inp2.type='file'; inp2.accept='image/*'; inp2.style.display='none';
    btnReplace.addEventListener('click', () => { if (editMode) inp2.click(); });
    inp2.addEventListener('change', () => {
      if (!editMode) return;
      if (!inp2.files[0]) return;
      const file2 = inp2.files[0];
      const key2 = 'mh_dz_' + zone.dataset.zone;
      uploadToImgbb(file2, function(url) {
        localStorage.setItem(key2, url);
        renderDropZone(zone, url);
      });
    });

    bar.appendChild(btnMinus);
    bar.appendChild(btnPlus);
    bar.appendChild(btnReplace);
    zone.appendChild(bar);
    zone.appendChild(inp2);
  }
}

/* ═══════════════════════════════════════
   PAGE NAVIGATION
═══════════════════════════════════════ */
const navLinks = document.querySelectorAll('.nav-links a[data-page]');
const pages    = document.querySelectorAll('.page-section');

const carouselPages = ['home', 'lm', 'tinctures'];
// Each page is its own file now; asking for a page that isn't in this file opens that file.
const PAGE_FILES = {"home": "index.html", "introduction": "introduction.html", "mission": "our-mission.html", "lm": "lions-mane.html", "reishi": "reishi.html", "tt": "turkey-tail.html", "cord": "cordyceps.html", "tinctures": "tinctures.html", "storage": "use-and-storage.html", "blog": "blog.html", "contact": "contact.html"};

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';  // reloads also start at the top
function showPage(pageId) {
  pages.forEach(p => p.classList.remove('active'));
  navLinks.forEach(a => a.classList.remove('active'));
  const pg = document.getElementById('page-' + pageId);
  if (!pg) { window.location.href = PAGE_FILES[pageId] || 'index.html'; return; }
  pg.classList.add('active');
  const lnk = document.querySelector('.nav-links a[data-page="' + pageId + '"]');
  if (lnk) lnk.classList.add('active');
  // One carousel per page, in the same fixed slot above the content.
  const carousel = document.getElementById('carouselSection');
  if (carousel) {
    if (carouselPages.includes(pageId)) {
      loadCarousel(pageId);
      carousel.style.display = 'block';
    } else {
      carousel.style.display = 'none';
    }
  }
  window.scrollTo({top: 0, left: 0, behavior: 'instant'});   // every page opens at the very top of the site
  document.getElementById('navLinks').classList.remove('open');
}

// Initial page is shown after carousel config is defined (see end of script).

navLinks.forEach(a => {
  // Skip dropdown sub-links (handled separately above) and the toggle itself
  if (!a.classList.contains('nav-dropdown-toggle') && !a.closest('.dropdown-menu')) {
    a.addEventListener('click', e => { if (!document.getElementById('page-' + a.dataset.page)) return; e.preventDefault(); showPage(a.dataset.page); });
  }
});

// Discover More button
const discoverBtn = document.getElementById('discoverBtn');
/* Discover More is a plain link to introduction.html */

/* ═══════════════════════════════════════
   MUSHROOM TABS
═══════════════════════════════════════ */


/* ── MUSHROOMS DROPDOWN ── */
document.querySelectorAll('.nav-dropdown-toggle').forEach(toggle => {
  toggle.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    const li = toggle.closest('.nav-dropdown');
    li.classList.toggle('open');
  });
});

// Close dropdown when clicking outside
document.addEventListener('click', () => {
  document.querySelectorAll('.nav-dropdown.open').forEach(d => d.classList.remove('open'));
});

// Dropdown sub-page links
document.querySelectorAll('.dropdown-menu a[data-page]').forEach(a => {
  a.addEventListener('click', e => {
    if (!document.getElementById('page-' + a.dataset.page)) return;  // another page: follow the link
    e.preventDefault();
    e.stopPropagation();
    document.querySelectorAll('.nav-dropdown.open').forEach(d => d.classList.remove('open'));
    showPage(a.dataset.page);
    // Mark dropdown toggle as active if a sub-page is selected
    document.querySelectorAll('.dropdown-menu a').forEach(x => x.classList.remove('active'));
    a.classList.add('active');
  });
});

/* ═══════════════════════════════════════
   MOBILE NAV
═══════════════════════════════════════ */
document.getElementById('navToggle').addEventListener('click', () => {
  document.getElementById('navLinks').classList.toggle('open');
});

/* ═══════════════════════════════════════
   CAROUSEL SETUP
═══════════════════════════════════════ */
const growItems = [
  { title:'Agar Plates', text:'Spores are germinated on nutrient agar plates in sterile conditions.' },
  { title:'Grain Spawn', text:'Mycelium is expanded onto sterilised wheat grain to create spawn.' },
  { title:'Substrate', text:'Grain spawn is introduced to pasteurised hardwood pellets enriched with organic nutrients.' },
  { title:'Fruiting', text:'Fully colonised bags are moved to a high humidity environment with full spectrum light.' },
  { title:'Harvest', text:'Mushroom fruiting bodies are harvested at peak maturity for maximum compound density.' },
  { title:'Extraction', text:'A dual alcohol and water extraction frees medicinal compounds from within the cells.' },
  { title:'Bottling', text:'Tinctures are bottled and sealed immediately after the final extraction stage.' },
];
const mushItems = [
  {
    name: "Lion's Mane",
    latin: "Hericium erinaceus",
    bullets: [
      "Stimulates Nerve Growth Factor (NGF) & BDNF",
      "Supports myelin sheath repair",
      "Enhances memory, focus & cognitive clarity",
      "Neuroprotective — combats neurodegeneration",
      "Anti-inflammatory & antioxidant"
    ]
  },
  {
    name: "Reishi",
    latin: "Ganoderma lucidum",
    bullets: [
      "Powerful immune system modulator",
      "Reduces stress & supports adrenal function",
      "Anti-tumour & antiviral properties",
      "Supports cardiovascular health",
      "Promotes restful sleep"
    ]
  },
  {
    name: "Turkey Tail",
    latin: "Trametes versicolor",
    bullets: [
      "Rich in PSK & PSP — potent immune activators",
      "Supports gut microbiome diversity",
      "Studied extensively as cancer adjunct therapy",
      "Strong antioxidant & anti-inflammatory",
      "Antiviral — supports HPV clearance"
    ]
  },
  {
    name: "Cordyceps",
    latin: "Cordyceps militaris",
    bullets: [
      "Enhances energy, stamina & endurance",
      "Increases cellular ATP production",
      "Improves oxygen utilisation (VO₂ max)",
      "Supports kidney & adrenal health",
      "Anti-ageing & antioxidant properties"
    ]
  },
];

// editMode is referenced by the carousel builder (which runs before the
// text-editing block below), so declare it up here.
var editMode = false;

/* ── Per-page carousel editing state (size + add/remove windows) ── */
function ccMetaKey(prefix){ return 'mh_cw_meta_' + prefix; }
function getCarouselMeta(prefix){
  let m = {};
  try { m = JSON.parse(localStorage.getItem(ccMetaKey(prefix))) || {}; } catch(e){}
  if (typeof m.w !== 'number') m.w = 480;
  if (typeof m.h !== 'number') m.h = 480;
  if (!Array.isArray(m.removed)) m.removed = [];
  if (!Array.isArray(m.added))   m.added = [];
  if (typeof m.nextId !== 'number') m.nextId = 1;
  return m;
}
function saveCarouselMeta(prefix, m){
  try { localStorage.setItem(ccMetaKey(prefix), JSON.stringify(m)); } catch(e){}
}
function effectiveWindows(cfg){
  const m = getCarouselMeta(cfg.prefix);
  const wins = [];
  cfg.items.forEach((item, i) => {
    if (m.removed.indexOf(i) === -1) wins.push({ key:'b'+i, base:item });
  });
  m.added.forEach(id => wins.push({ key:'x'+id, added:true }));
  return { meta:m, wins };
}

function buildCarousel(trackId, cfg){
  const track  = document.getElementById(trackId);
  const prefix = cfg.prefix;
  const { wins } = effectiveWindows(cfg);
  track.innerHTML = '';
  if (wins.length === 0){
    track.innerHTML = '<div style="padding:2.5rem;color:rgba(255,255,255,.75);font-size:1rem;">No windows on this page yet — use “+ Add” to create one.</div>';
    return;
  }
  const allWins = [...wins, ...wins, ...wins]; // tripled: always real content on both sides of center
  allWins.forEach(w => {
    const photoKey = prefix + w.key;
    let saved = localStorage.getItem(photoKey);
    if (!saved && w.base){ // fall back to legacy numeric key from earlier versions
      const legacy = localStorage.getItem(prefix + w.key.slice(1));
      if (legacy) saved = legacy;
    }

    let nameHTML = '', contentHTML;
    if (w.base){
      const item = w.base;
      // Keys for saving edited text per carousel item
      const nameKey  = prefix + w.key + '_name';
      const latinKey = prefix + w.key + '_latin';
      const textKey  = prefix + w.key + '_text';
      const savedName  = localStorage.getItem('mh_txt_' + nameKey);
      const savedLatin = localStorage.getItem('mh_txt_' + latinKey);
      const savedText  = localStorage.getItem('mh_txt_' + textKey);
      const displayName  = savedName  !== null ? savedName  : (item.name  || item.title || '');
      const displayLatin = savedLatin !== null ? savedLatin : (item.latin || '');
      const displayText  = savedText  !== null ? savedText  : (item.text  || '');
      if (item.name || item.title) {
        nameHTML = `<div class="ct-name" data-editable="${nameKey}">${displayName}</div>`;
        if (item.latin !== undefined || displayLatin) nameHTML += `<div class="ct-latin" data-editable="${latinKey}">${displayLatin}</div>`;
      }
      contentHTML = item.bullets
        ? `<ul>${item.bullets.map(b => `<li>${b}</li>`).join('')}</ul>`
        : `<div style="font-size:1rem;line-height:1.6;margin:0;color:var(--text-body);" data-editable="${textKey}">${displayText}</div>`;
    } else {
      const capKey  = 'cwcap_'  + prefix + w.key;
      const capKey2 = 'cwcap2_' + prefix + w.key;
      const capSaved  = localStorage.getItem('mh_txt_' + capKey);
      const capSaved2 = localStorage.getItem('mh_txt_' + capKey2);
      const displayTitle = capSaved  != null ? capSaved  : 'New Window';
      const displayBody  = capSaved2 != null ? capSaved2 : 'Add your caption here.';
      contentHTML = `<div class="ct-name" data-editable="${capKey}">${displayTitle}</div><div style="font-size:1rem;line-height:1.6;margin:.4rem 0 0;color:var(--text-body);" data-editable="${capKey2}">${displayBody}</div>`;
    }

    const ciAlt = (typeof displayName !== 'undefined' && displayName) ? displayName : (typeof displayTitle !== 'undefined' && displayTitle) ? displayTitle : '';
    const div = document.createElement('div');
    div.className = 'carousel-item';
    div.innerHTML = `
      <div class="carousel-img" data-ci-key="${w.key}" data-ci-prefix="${prefix}">
        <button type="button" class="ci-remove" title="Remove this window">×</button>
        <button type="button" class="ci-pos" title="Shift crop: top / centre / bottom">${({'top':'▲ Top','center':'◆ Centre','bottom':'▼ Bottom'})[localStorage.getItem(photoKey+'_pos')||'center']}</button>
        ${saved ? '<img alt="'+ciAlt+'" src="'+saved+'" style="object-position:'+(localStorage.getItem(photoKey+'_pos')||'center')+'"/>' : '<div class="ci-upload"><span style="font-size:1.5rem">📷</span><span>Add photo</span></div>'}
      </div>
      <div class="carousel-text">
        ${nameHTML}
        ${contentHTML}
      </div>
      <div class="carousel-gap"></div>
    `;

    // Tap image pane to upload (uses hidden input outside animation — works on mobile)
    div.querySelector('.carousel-img').addEventListener('click', ev => {
      if (!document.body.classList.contains('edit-mode')) return;
      if (ev.target.classList.contains('ci-remove') || ev.target.classList.contains('ci-pos')) return;
      const gi = document.getElementById('carouselFileInput');
      gi._targetKey = photoKey;
      gi.value = '';
      gi.click();
    });

    // Position toggle button
    const posBtn = div.querySelector('.ci-pos');
    if (posBtn) posBtn.addEventListener('click', ev => {
      ev.stopPropagation();
      const cycle = ['center','top','bottom'];
      const cur = localStorage.getItem(photoKey+'_pos') || 'center';
      const nxt = cycle[(cycle.indexOf(cur)+1) % cycle.length];
      localStorage.setItem(photoKey+'_pos', nxt);
      rebuildCarousel();
    });
    div.querySelector('.ci-remove').addEventListener('click', ev => {
      ev.stopPropagation();
      removeWindow(cfg, w);
    });

    div.querySelectorAll('[data-editable]').forEach(el => {
      el.contentEditable = editMode ? 'true' : 'false';
      if (editMode) el.setAttribute('spellcheck','true');
    });

    track.appendChild(div);
  });
}

function addWindow(cfg){
  const m = getCarouselMeta(cfg.prefix);
  m.added.push(m.nextId++);
  saveCarouselMeta(cfg.prefix, m);
  rebuildCarousel();
  showToast('✅ Window added');
}
function removeWindow(cfg, w){
  const m = getCarouselMeta(cfg.prefix);
  if (w.key[0] === 'x'){
    const id = w.key.slice(1);
    m.added = m.added.filter(a => String(a) !== String(id));
    localStorage.removeItem(cfg.prefix + w.key);
    localStorage.removeItem('mh_txt_cwcap_' + cfg.prefix + w.key);
  } else {
    const i = parseInt(w.key.slice(1), 10);
    if (m.removed.indexOf(i) === -1) m.removed.push(i);
  }
  saveCarouselMeta(cfg.prefix, m);
  rebuildCarousel();
  showToast('🗑️ Window removed');
}
function removeLastWindow(cfg){
  const { wins } = effectiveWindows(cfg);
  if (!wins.length){ showToast('❌ No windows to remove'); return; }
  removeWindow(cfg, wins[wins.length - 1]);
}
function resizeWindows(cfg, delta){
  const m = getCarouselMeta(cfg.prefix);
  m.w = Math.max(180, Math.min(560, m.w + delta));
  m.h = Math.max(240, Math.min(640, m.h + Math.round(delta * 1.25)));
  saveCarouselMeta(cfg.prefix, m);
  rebuildCarousel();
}
function applyCarouselSize(m){
  const sec = document.getElementById('carouselSection');
  sec.style.setProperty('--ci-w', m.w + 'px');
  sec.style.setProperty('--ci-h', m.h + 'px');
  sec.style.setProperty('--ct-w', '320px');
}

// Lion's Mane gallery — image-forward, short captions (edit freely)
const lmItems = [
  { name:"Mature Fruiting Body", text:"A fully grown Lion's Mane, its cascading white spines ready for harvest." },
  { name:"Cultivation", text:"Colonising hardwood substrate in a high-humidity fruiting chamber." },
  { name:"Close Detail", text:"The fine, tooth-like spines that give Hericium erinaceus its character." },
  { name:"Dried & Powdered", text:"Gently dried at low temperature to preserve the active compounds." },
  { name:"The Tincture", text:"A finished dual-extraction tincture, bottled and ready." },
];

// One carousel per page, same fixed slot. Each page loads its own set.
const carouselConfig = {
  home:      { label:'Medicinal Mushrooms',     items: mushItems, prefix:'mh_ci_mush_' },
  lm:        { label:"Lion's Mane",             items: lmItems,   prefix:'mh_ci_lm_'   },
  tinctures: { label:'From Mushroom to Tincture', items: growItems, prefix:'mh_ci_grow_' },
};

let loadedCarousel = null;
let currentCarouselPage = null;

// Per-page auto-scroll speed (px/sec) — mirrors old durations
// (home was the fastest at 60s/cycle, others a slower 120s/cycle)
const CAROUSEL_SPEEDS = { home: 40, lm: 20, tinctures: 20 };

function loadCarousel(pageId) {
  const cfg = carouselConfig[pageId];
  if (!cfg) return;
  currentCarouselPage = pageId;
  applyCarouselSize(getCarouselMeta(cfg.prefix));
  const track = document.getElementById('mainTrack');
  // reset scroll state so the new page starts fresh
  autoPaused = false;
  dragActive = false;
  posX = 0;
  track.classList.remove('manual', 'snapping', 'dragging');
  track.style.transform = 'translateX(0px)';
  document.getElementById('carouselLabel').textContent = cfg.label;
  buildCarousel('mainTrack', cfg);
  // Re-apply saved text into freshly-built carousel elements
  // (the page-load init pass runs before these elements exist in the DOM)
  document.querySelectorAll('[data-editable]').forEach(el => {
    const saved = localStorage.getItem('mh_txt_' + el.dataset.editable);
    if (saved) el.innerHTML = saved;
  });
  loadedCarousel = pageId;
  AUTO_SPEED = CAROUSEL_SPEEDS[pageId] || 40;
  if (track.querySelector('.carousel-item')){
    measureTrack(track);
    // Start centered on the MIDDLE of the three copies, so there's a full
    // extra copy's worth of real content available on both sides from the
    // very first frame — a swipe in either direction never hits an edge.
    posX = -(setW + (itemOffsets[0] || 0));
    track.style.transition = 'none';
    track.style.transform = 'translateX(' + posX + 'px)';
    void track.offsetWidth;
    // Wire swipe/drag listeners once (the track element persists across
    // rebuilds — only its innerHTML changes), then start/keep the
    // auto-scroll loop running against the now-correct measurements.
    if (!track.dataset.swipeWired){
      wireCarouselSwipe(track);
      track.dataset.swipeWired = '1';
    }
    startAutoScroll(track);
  }
}
function rebuildCarousel(){
  // Flush any in-progress text edits before rebuilding DOM
  document.querySelectorAll('[data-editable]').forEach(el => {
    localStorage.setItem('mh_txt_' + el.dataset.editable, el.innerHTML);
  });
  if (currentCarouselPage) loadCarousel(currentCarouselPage);
  // Content just changed size — re-measure so scroll/swipe math stays correct
  const track = document.getElementById('mainTrack');
  if (track && track.querySelector('.carousel-item')) measureTrack(track);
}

/* ── JS-driven carousel: auto-scroll + swipe/drag, no CSS keyframes ──
   Content is tripled (not just doubled) and the view always starts
   centered on the MIDDLE copy. That means there is always a full extra
   copy's worth of real content on both sides — a normal swipe in either
   direction never hits a "wall" with nothing behind it (which is what
   caused the drag to get stuck and then violently snap back). Recentering
   only ever happens when nothing is actively animating (idle auto-scroll,
   or the instant before/after a drag), never mid-gesture. */
let posX = 0, setW = 0, stepW = 0;
let itemOffsets = []; // real left-edge position (px) of each item within ONE full set
let autoRAF = null, autoPaused = false, resumeTimer = null;
let dragActive = false, dragStartX = 0, dragStartPos = 0, dragMoved = false;
let AUTO_SPEED = 40; // px per second — overridden per page, see CAROUSEL_SPEEDS

function measureTrack(track){
  const allItems = Array.from(track.querySelectorAll('.carousel-item'));
  const setCount = allItems.length / 3; // content is tripled
  // Items can be different widths (captions vary in length), so measure each
  // one's real position instead of assuming a uniform step — otherwise
  // stepping/snapping drifts further off with every item and eventually
  // causes a visible jump when it collides with the loop wrap.
  itemOffsets = allItems.slice(0, setCount).map(el => el.offsetLeft);
  stepW = allItems.length ? allItems[0].getBoundingClientRect().width : 400;
  // True width of one set = distance from item 0 to the first item of the
  // second copy (track padding is NOT part of the repeating set).
  setW = (allItems.length >= setCount*2 && setCount > 0)
    ? allItems[setCount].offsetLeft - allItems[0].offsetLeft
    : track.scrollWidth / 3;
}
// Given the current track position (which may be sitting in any of the 3
// copies), find the nearest real item and the position offset of whichever
// copy it's in — so a snap always lands on a real boundary without jumping
// to a different copy than the one currently in view.
function nearestItemIndexAndBase(x){
  const raw = -x;
  const wholeSets = Math.floor(raw / setW);
  const localDist = raw - wholeSets * setW;
  let best = 0, bestDiff = Infinity;
  let base = -(wholeSets * setW);
  itemOffsets.forEach((off, i) => {
    const diff = Math.abs(off - localDist);
    if (diff < bestDiff){ bestDiff = diff; best = i; }
  });
  // Past the last item, the nearest boundary may be item 0 of the next copy.
  if (itemOffsets.length && Math.abs(itemOffsets[0] + setW - localDist) < bestDiff){
    best = 0; base -= setW;
  }
  return { idx: best, base: base };
}
function applyPos(track){
  // Recenter once we've drifted a full set-width from the middle copy —
  // safe here because this only runs during unanimated, per-frame auto-scroll.
  if (setW && posX <= -(2 * setW + (itemOffsets[0] || 0))) posX += setW;
  track.style.transform = 'translateX(' + posX + 'px)';
}
// For an animated move (arrow step, swipe-release snap): let the CSS
// transition play to the real target within the current copy. Recentering
// is handled separately, only once nothing is animating (see recenterInstant).
function setPosAnimated(track, targetX){
  posX = targetX;
  track.style.transform = 'translateX(' + posX + 'px)';
}
// Instantly (no transition) pull the position back toward the middle copy
// if it's drifted too close to either outer edge. Only ever called when
// nothing is actively animating or being dragged.
function recenterInstant(track){
  if (!setW || dragActive) return; // never move the track under a finger
  // Pull into the MIDDLE copy so there is a full copy of buffer either side.
  let x = posX;
  const off0 = itemOffsets[0] || 0;
  while (x > -(setW + off0) + 1) x -= setW;
  while (x <= -(2 * setW + off0) + 1) x += setW;
  if (x !== posX){
    posX = x;
    const prevTransition = track.style.transition;
    track.style.transition = 'none';
    track.style.transform = 'translateX(' + posX + 'px)';
    void track.offsetWidth; // force reflow so the jump-free reposition applies immediately
    track.style.transition = prevTransition;
  }
}
function autoScrollLoop(track, lastTs){
  return function step(ts){
    if (!lastTs) lastTs = ts;
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (!autoPaused && !dragActive){
      posX -= AUTO_SPEED * dt;
      applyPos(track);
    }
    autoRAF = requestAnimationFrame(step);
  };
}
function startAutoScroll(track){
  if (autoRAF) return;
  measureTrack(track);
  autoRAF = requestAnimationFrame(autoScrollLoop(track));
}
function pauseAuto(track, resumeAfterMs){
  autoPaused = true;
  track.classList.add('manual');
  clearTimeout(resumeTimer);
  if (resumeAfterMs){
    resumeTimer = setTimeout(function(){
      const activeEl = document.activeElement;
      // Only hold off while carousel TEXT is actually being edited — a focused
      // arrow button (focus stays on it after a click) must not block resume.
      if (activeEl && activeEl.isContentEditable && activeEl.closest && activeEl.closest('#carouselSection')){
        pauseAuto(track, 5000); // still editing text — check again later
        return;
      }
      autoPaused = false;
      track.classList.remove('manual');
    }, resumeAfterMs);
  }
}
function stepCarousel(dir){ // +1 = next, -1 = previous (arrow buttons)
  const track = document.getElementById('mainTrack');
  if (!track || !track.querySelector('.carousel-item')) return;
  // Same leftover-transition risk as swiping: strip it before starting.
  track.classList.remove('snapping', 'manual');
  measureTrack(track);
  if (!itemOffsets.length) return;
  recenterInstant(track);
  pauseAuto(track, 5000);
  const n = itemOffsets.length;
  const cur = nearestItemIndexAndBase(posX);
  let idx = cur.idx + dir, base = cur.base;
  if (idx >= n){ idx = 0;     base -= setW; } // Cordyceps -> NEXT Lion's Mane
  if (idx < 0) { idx = n - 1; base += setW; } // Lion's Mane -> PREVIOUS Cordyceps
  track.classList.add('snapping');
  setPosAnimated(track, base - itemOffsets[idx]);
  // Safety net: transitionend won't fire if the target position was
  // identical to the start, so guarantee cleanup either way.
  setTimeout(() => { track.classList.remove('snapping'); recenterInstant(track); }, 400);
}

/* ── Touch / mouse drag (swipe) support ── */
function wireCarouselSwipe(track){
  const getX = e => (e.touches ? e.touches[0].clientX : e.clientX);

  function onStart(e){
    dragActive = true;
    dragMoved = false;
    // Strip any leftover transition-causing class from a swipe that hasn't
    // finished cleaning up yet — otherwise this new swipe's live tracking
    // inherits that transition and visibly glides instead of snapping.
    track.classList.remove('snapping', 'manual');
    track.classList.add('dragging');
    measureTrack(track);
    dragActive = false; recenterInstant(track); dragActive = true; // full buffer both sides before this gesture
    dragStartX = getX(e);
    dragStartPos = posX;
    pauseAuto(track, 0); // pause indefinitely while interacting
    track.classList.remove('manual'); // no easing while dragging — track follows the finger 1:1
  }
  function onMove(e){
    if (!dragActive) return;
    const dx = getX(e) - dragStartX;
    if (Math.abs(dx) > 4) dragMoved = true;
    // No wrapping here — with a full extra copy of real content on both
    // sides, a normal swipe never needs it, and correcting mid-gesture is
    // exactly what caused the drag to fight itself and snap violently.
    posX = dragStartPos + dx;
    track.style.transform = 'translateX(' + posX + 'px)';
  }
  function onEnd(){
    if (!dragActive) return;
    dragActive = false;
    track.classList.remove('dragging');
    if (dragMoved && itemOffsets.length){
      // A deliberate swipe (>50px) always advances to the next image in the
      // swipe direction; a tiny nudge just settles back on the nearest one.
      const dx = posX - dragStartPos;
      let target;
      if (Math.abs(dx) > 50){
        // all image boundaries across the copies currently in play
        const cands = [];
        for (let c = -1; c <= 4; c++) itemOffsets.forEach(off => cands.push(-(c * setW + off)));
        if (dx < 0){ // swiped left -> next image (first boundary at/after release point)
          target = Math.max.apply(null, cands.filter(x => x <= posX));
        } else {     // swiped right -> previous image
          target = Math.min.apply(null, cands.filter(x => x >= posX));
        }
      }
      if (!isFinite(target)){
        const cur = nearestItemIndexAndBase(posX);
        target = cur.base - itemOffsets[cur.idx];
      }
      track.classList.add('snapping');
      setPosAnimated(track, target);
      setTimeout(() => { track.classList.remove('snapping'); recenterInstant(track); }, 400);
    }
    pauseAuto(track, 4000); // brief pause, then resume auto-scroll
  }

  // Once an animated step/snap finishes, recenter if needed (no transition)
  // so the loop never visibly jumps back to the start.
  track.addEventListener('transitionend', function(e){
    if (e.propertyName !== 'transform') return;
    track.classList.remove('snapping');
    recenterInstant(track);
  });

  track.addEventListener('touchstart', onStart, {passive:true});
  track.addEventListener('touchmove', onMove, {passive:true});
  track.addEventListener('touchend', onEnd);
  track.addEventListener('touchcancel', onEnd);
  track.addEventListener('mousedown', onStart);
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onEnd);
  // Prevent the browser's native image-drag ghost while swiping
  track.addEventListener('dragstart', e => e.preventDefault());

  // Pause on hover for mouse/trackpad users (not touch)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches){
    track.addEventListener('mouseenter', () => { if (!dragActive) pauseAuto(track, 0); });
    track.addEventListener('mouseleave', () => { if (!dragActive) pauseAuto(track, 1); });
  }
}

// Global carousel file input handler (single input outside animation, works on mobile)
(function wireCarouselFileInput(){
  const globalInp = document.getElementById('carouselFileInput');
  if (!globalInp) return;
  globalInp.addEventListener('change', function() {
    if (!editMode) return;
    if (!globalInp.files[0]) return;
    const file = globalInp.files[0];
    const photoKey = globalInp._targetKey;
    globalInp.value = '';
    if (!photoKey) return;
    uploadToImgbb(file, function(url) {
      localStorage.setItem(photoKey, url);
      rebuildCarousel();
    });
  });
})();

(function wireCarouselControls(){
  const cfg = () => carouselConfig[currentCarouselPage];
  document.getElementById('carouselPrev').addEventListener('click', () => stepCarousel(-1));
  document.getElementById('carouselNext').addEventListener('click', () => stepCarousel(1));
  document.getElementById('ccAdd').addEventListener('click',    () => { const c = cfg(); if (c) addWindow(c); });
  document.getElementById('ccRemove').addEventListener('click', () => { const c = cfg(); if (c) removeLastWindow(c); });
  document.getElementById('ccSmaller').addEventListener('click',() => { const c = cfg(); if (c) resizeWindows(c, -40); });
  document.getElementById('ccLarger').addEventListener('click', () => { const c = cfg(); if (c) resizeWindows(c, 40); });
})();

// Ensure all 4 default home carousel items are present (restore any accidentally removed)
(function(){
  const metaKey = ccMetaKey('mh_ci_mush_');
  let m = {};
  try { m = JSON.parse(localStorage.getItem(metaKey)) || {}; } catch(e) {}
  if (!Array.isArray(m.removed)) m.removed = [];
  if (m.removed.length > 0) {
    m.removed = [];
    try { localStorage.setItem(metaKey, JSON.stringify(m)); } catch(e) {}
  }
})();

/* ═══════════════════════════════════════
   IMAGE LIGHTBOX
   Standard enlarged size: the image is fitted inside one fixed frame —
   92% of the screen width (max 1200px) by 86% of the screen height —
   keeping its proportions. Small images are enlarged at most 1.5x their
   real size so they never turn blurry.
═══════════════════════════════════════ */
(function(){
  const LB_MAX_W = 1200, LB_W = 0.92, LB_H = 0.86, LB_MAX_UPSCALE = 1.5;
  const lb = document.createElement('div');
  lb.id = 'mhLightbox';
  lb.setAttribute('role','dialog'); lb.setAttribute('aria-modal','true'); lb.setAttribute('aria-label','Enlarged image');
  lb.innerHTML = '<button type="button" class="lb-close" aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button><div class="lb-frame"><img alt=""></div>';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('img');
  let open = false;

  function fit(){
    const nw = lbImg.naturalWidth, nh = lbImg.naturalHeight;
    if (!nw || !nh) return;
    const PANEL = 2 * 23; // panel padding + border, both sides
    const boxW = Math.min(window.innerWidth * LB_W, LB_MAX_W) - PANEL;
    const boxH = window.innerHeight * LB_H - PANEL;
    const scale = Math.min(boxW / nw, boxH / nh, LB_MAX_UPSCALE);
    lbImg.style.width  = Math.round(nw * scale) + 'px';
    lbImg.style.height = Math.round(nh * scale) + 'px';
  }
  function show(src, alt){
    if (open) return;
    open = true;
    const track = document.getElementById('mainTrack');
    if (track && typeof pauseAuto === 'function') pauseAuto(track, 0);
    lbImg.alt = alt || '';
    lbImg.onload = function(){
      fit();
      lb.classList.add('show');
      document.body.classList.add('lb-open');
      requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add('visible')));
    };
    lbImg.src = src;
    if (lbImg.complete && lbImg.naturalWidth) lbImg.onload();
  }
  function hide(){
    if (!open) return;
    open = false;
    lb.classList.remove('visible');
    document.body.classList.remove('lb-open');
    setTimeout(() => { if (!open) lb.classList.remove('show'); }, 230);
    const track = document.getElementById('mainTrack');
    if (track && typeof pauseAuto === 'function') pauseAuto(track, 1500);
  }
  lb.addEventListener('click', hide);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  window.addEventListener('resize', () => { if (open) fit(); });

  // One listener for every content image, including ones built later
  document.addEventListener('click', function(e){
    if (document.body.classList.contains('edit-mode')) return;
    const img = e.target.closest && e.target.closest('.img-drop-zone img, .carousel-img img, #neuronImg');
    if (!img || !img.src) return;
    if (img.closest('[data-no-zoom]')) return; // logos etc. are not enlarged
    // a swipe on the carousel ends with a click — only open on a genuine tap
    if (img.closest('.carousel-img') && typeof dragMoved !== 'undefined' && dragMoved) return;
    show(img.currentSrc || img.src, img.alt);
  });
})();

(function(){const f=document.querySelector('#heroLogo .coin-face'); if(!f) return;
  const b=f.cloneNode(); b.className='coin-back'; b.alt=''; b.setAttribute('aria-hidden','true'); f.parentNode.appendChild(b);})();

// Now that the carousel is configured, show this file's page.
showPage(document.body.dataset.page || 'home');

/* ═══════════════════════════════════════
   BANNER UPLOAD
═══════════════════════════════════════ */
const bannerEl    = document.getElementById('heroBanner');
const bannerHint  = document.getElementById('bannerHint');
const bannerInput = document.getElementById('bannerFileInput');


// Banner image is pre-cropped to correct height. CSS handles display.
function sizeBanner() { /* no-op */ }
window.addEventListener('resize', sizeBanner);




const DEFAULT_BANNER = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCABMAPADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD9RKKKK8M5wooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAP/9k=';
const savedBanner = DEFAULT_BANNER; // published build: ignore any old browser-saved banner
if (savedBanner) {
  bannerHint.style.display = 'none';
  // Remove any existing banner imgs (baked into HTML) before inserting
  bannerEl.querySelectorAll('.banner-img').forEach(el => el.remove());
  const img = document.createElement('img');
  img.className = 'banner-img'; img.src = savedBanner; img.alt = 'Banner';
  bannerEl.insertBefore(img, bannerEl.firstChild);
  sizeBanner();
}

bannerInput.addEventListener('change', () => {
  if (!editMode) return;
  if (!bannerInput.files[0]) return;
  const reader = new FileReader();
  reader.onload = e => {
    try { localStorage.setItem('mh_banner_v2', e.target.result); } catch(err){}
    bannerHint.style.display = 'none';
    let img = bannerEl.querySelector('.banner-img');
    if (!img) { img = document.createElement('img'); img.className='banner-img'; img.alt='Banner'; bannerEl.insertBefore(img, bannerEl.firstChild); }
    img.src = e.target.result;
    sizeBanner();
    showToast('📷 Banner saved!');
  };
  reader.readAsDataURL(bannerInput.files[0]);
  bannerInput.value='';
});

/* ═══════════════════════════════════════
   CLOUDINARY IMAGE HOSTING
   Images upload to Cloudinary and are stored as URLs — no base64, no storage limits.
═══════════════════════════════════════ */
const CLOUDINARY_CLOUD = '';
const CLOUDINARY_PRESET = '';

function uploadToImgbb(file, onSuccess, onError) { if (onError) onError(); }  /* uploads disabled in the published site */


document.querySelectorAll('.img-drop-zone').forEach(zone => {
  const key = 'mh_dz_' + zone.dataset.zone;
  const inp = zone.querySelector('input[type=file]');
  const baked = zone.getAttribute('data-baked-src');
  const saved = baked || localStorage.getItem(key);
  if (baked) localStorage.setItem(key, baked);
  if (saved) renderDropZone(zone, saved);

  inp.addEventListener('change', () => {
    if (!editMode) return;
    if (!inp.files[0]) return;
    const file = inp.files[0];
    uploadToImgbb(file, function(url) {
      localStorage.setItem(key, url);
      renderDropZone(zone, url);
    });
  });
});


/* ═══════════════════════════════════════
   TEXT EDITING
═══════════════════════════════════════ */
document.querySelectorAll('[data-editable]').forEach(el => {
  const saved = localStorage.getItem('mh_txt_' + el.dataset.editable);
  if (saved) el.innerHTML = saved;
});

/* ═══════════════════════════════════════
   CONTACT FORM
═══════════════════════════════════════ */
// Get a free access key at https://web3forms.com (no account needed, just your email) and paste it below.
const WEB3FORMS_ACCESS_KEY = '055cb687-91e4-451c-88d4-4735750c374f';

if (document.getElementById('contactForm')) document.getElementById('contactForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const name    = document.getElementById('c-name').value.trim();
  const email   = document.getElementById('c-email').value.trim();
  const phone   = document.getElementById('c-phone').value.trim();
  const subject = document.getElementById('c-subject').value.trim() || 'Mushroomhealth enquiry';
  const message = document.getElementById('c-message').value.trim();
  const body = ['Name: '+(name||'—'),'Email: '+(email||'—'),'Phone: '+(phone||'—'),'',message].join('\n');

  function fallbackToEmail() {
    window.location.href = 'mailto:edwardtwarner@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    document.getElementById('contactForm').style.display = 'none';
    document.getElementById('formSuccess').style.display = 'block';
  }

  if (!WEB3FORMS_ACCESS_KEY || WEB3FORMS_ACCESS_KEY === 'PASTE_YOUR_WEB3FORMS_ACCESS_KEY_HERE') {
    fallbackToEmail();
    return;
  }

  fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: subject,
      from_name: name || 'Website enquiry',
      name: name,
      email: email,
      phone: phone,
      message: message
    })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      document.getElementById('contactForm').style.display = 'none';
      document.getElementById('formSuccess').style.display = 'block';
    } else {
      fallbackToEmail();
    }
  })
  .catch(fallbackToEmail);
});

/* ═══════════════════════════════════════
   TOAST
═══════════════════════════════════════ */
