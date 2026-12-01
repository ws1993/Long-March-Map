/**
 * 长征多维深读导播台入口：
 * - 默认定位至「重要会议 · 第贰幕（黎平定策与猴场收权）」全量一手档案精研示范幕
 * - 支持 #meetings / #people / #literature / #battles 及 ?scene=&dim=&slice= 深链跳转
 * - 驱动双实例 MapLibre GL 引擎、双层历史影像无闪烁叠化与六维折页追问拉片交互
 */
import 'maplibre-gl/dist/maplibre-gl.css';
import './topics.css';

import { DIM_META, KEY_NODES, TOPIC_BRANCHES, TOPIC_ORDER } from './data';
import { StudioMaps } from './mapCompanion';
import {
  esc,
  renderArchiveModalHtml,
  renderBandHtml,
  renderDeckHtml,
  renderElevSvgHtml,
  renderMatrixModalHtml,
  renderMethodPopoverHtml,
  renderSpotlightHtml,
} from './render';
import type { DimMeta, ImageCredit, StudioSlice, TopicBranch, TopicId, TopicScene } from './types';

const BASE = import.meta.env.BASE_URL;
const DIM_SEC = 8.4;

const $ = <T extends HTMLElement>(id: string): T => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`缺少容器 #${id}`);
  return node as T;
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

interface StudioState {
  topicId: TopicId;
  sceneIdx: number;
  dimIdx: number;
  sliceIdx: number;
  slicePinned: boolean;
  playing: boolean;
  elapsed: number;
  nodeActiveId: string;
  matrixOpen: boolean;
  archiveOpen: boolean;
}

function parseInitialState(): StudioState {
  const rawHash = location.hash.replace(/^#/, '') as TopicId;
  const topicId: TopicId = TOPIC_ORDER.includes(rawHash) ? rawHash : 'meetings';
  const branch = TOPIC_BRANCHES[topicId];

  const params = new URLSearchParams(location.search);
  const sceneParam = params.get('scene') ?? branch.defaultSceneId ?? branch.scenes[0].id;
  const foundSceneIdx = branch.scenes.findIndex((s) => s.id === sceneParam);
  const sceneIdx = foundSceneIdx >= 0 ? foundSceneIdx : 0;

  const dimParam = params.get('dim');
  const foundDimIdx = dimParam
    ? DIM_META.findIndex((m, idx) => m.key === dimParam || String(idx + 1) === dimParam)
    : 0;
  const dimIdx = foundDimIdx >= 0 ? foundDimIdx : 0;

  const sliceParam = Number(params.get('slice') ?? '0');
  const sliceIdx = Number.isFinite(sliceParam) && sliceParam >= 0 ? Math.floor(sliceParam) : 0;

  return {
    topicId,
    sceneIdx,
    dimIdx,
    sliceIdx,
    slicePinned: params.has('slice'),
    playing: !prefersReducedMotion() && !params.has('slice'),
    elapsed: 0.35,
    nodeActiveId: KEY_NODES[2].id,
    matrixOpen: false,
    archiveOpen: false,
  };
}

const state: StudioState = parseInitialState();

let studioMaps: StudioMaps | null = null;
let allCredits: ImageCredit[] = [];
let activePhotoSlot: 'a' | 'b' = 'a';
let currentPhotoKey = '';

function activeBranch(): TopicBranch {
  return TOPIC_BRANCHES[state.topicId];
}

function currentScene(): TopicScene {
  const scenes = activeBranch().scenes;
  return scenes[Math.min(scenes.length - 1, Math.max(0, state.sceneIdx))];
}

function currentMeta(): DimMeta {
  return DIM_META[state.dimIdx];
}

function currentSlices(): StudioSlice[] {
  const sc = currentScene();
  const meta = currentMeta();
  return sc.dims[meta.key]?.slices ?? [];
}

function activeSlice(): StudioSlice | undefined {
  const list = currentSlices();
  if (!list.length) return undefined;
  const idx = Math.min(list.length - 1, Math.max(0, state.sliceIdx));
  return list[idx];
}

function nearestKeyNode(prog: number) {
  let best = KEY_NODES[0];
  let bestD = Infinity;
  for (const n of KEY_NODES) {
    const d = Math.abs(n.prog - prog);
    if (d < bestD) {
      bestD = d;
      best = n;
    }
  }
  return best;
}

function updatePlayButton(): void {
  const btn = $('tp-play');
  const paused = !state.playing || state.matrixOpen || state.archiveOpen;
  btn.innerHTML = paused
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>继续演播</span>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/></svg><span>暂停演播</span>';
}

/* ---------------------------------------------------------------- 双层照片无闪烁叠化 */
function syncPhotoLayer(photoKey: string, caption: string, kicker: { from: string; to: string; label: string }): void {
  $('tp-stat-big').textContent = `${kicker.from} — ${kicker.to}`;
  $('tp-stat-sub').textContent = kicker.label;
  $('tp-photo-cap').textContent = caption;

  if (photoKey === currentPhotoKey) return;
  currentPhotoKey = photoKey;

  const src1600 = `${BASE}topics/${photoKey}-1600.webp`;
  const srcset = `${BASE}topics/${photoKey}-900.webp 900w, ${BASE}topics/${photoKey}-1600.webp 1600w`;

  const incomingSlot: 'a' | 'b' = activePhotoSlot === 'a' ? 'b' : 'a';
  const incoming = $<HTMLImageElement>(`tp-photo-${incomingSlot}`);
  const outgoing = $<HTMLImageElement>(`tp-photo-${activePhotoSlot}`);

  const commitSwap = () => {
    incoming.classList.add('is-on');
    outgoing.classList.remove('is-on');
    activePhotoSlot = incomingSlot;
  };

  incoming.alt = caption;
  incoming.sizes = '(max-width: 1024px) 96vw, 44vw';
  incoming.srcset = srcset;
  incoming.src = src1600;

  if (incoming.complete && incoming.naturalWidth > 0) {
    commitSwap();
  } else {
    incoming.onload = commitSwap;
  }
}

/* ---------------------------------------------------------------- 顶栏、节点、双联银幕与分幕条 */
function renderTabs(): void {
  const el = $('tp-tabs');
  el.innerHTML = TOPIC_ORDER.map((id) => {
    const b = TOPIC_BRANCHES[id];
    const act = id === state.topicId;
    return `<button type="button" class="tp-tab pressable${act ? ' is-active' : ''}" data-tid="${id}" aria-pressed="${act}">${esc(b.title)}</button>`;
  }).join('');

  el.querySelectorAll<HTMLButtonElement>('[data-tid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextId = btn.dataset.tid as TopicId;
      if (!nextId || nextId === state.topicId) return;
      state.topicId = nextId;
      const br = TOPIC_BRANCHES[nextId];
      const defIdx = br.defaultSceneId ? br.scenes.findIndex((s) => s.id === br.defaultSceneId) : 0;
      state.sceneIdx = defIdx >= 0 ? defIdx : 0;
      state.dimIdx = 0;
      state.sliceIdx = 0;
      state.slicePinned = false;
      state.elapsed = 0.35;
      history.replaceState(null, '', `#${state.topicId}`);
      syncScene(false);
    });
  });
}

function renderNodes(): void {
  const el = $('tp-nodes');
  el.innerHTML = KEY_NODES.map(
    (n) =>
      `<button type="button" class="tp-node${n.id === state.nodeActiveId ? ' is-active' : ''}" data-nid="${n.id}">` +
      '<span class="tp-node__dot" aria-hidden="true"></span>' +
      `<span class="tp-node__name">${esc(n.label)}</span>` +
      `<span class="tp-node__date num">${esc(n.date)}</span></button>`,
  ).join('');

  el.querySelectorAll<HTMLButtonElement>('[data-nid]').forEach((btn) => {
    const nid = btn.dataset.nid ?? '';
    const node = KEY_NODES.find((n) => n.id === nid);
    if (!node) return;
    const onEnter = () => studioMaps?.setMacroNodeState(state.nodeActiveId, node.id);
    const onLeave = () => studioMaps?.setMacroNodeState(state.nodeActiveId, null);
    btn.addEventListener('mouseenter', onEnter);
    btn.addEventListener('mouseleave', onLeave);
    btn.addEventListener('focus', onEnter);
    btn.addEventListener('blur', onLeave);
    btn.addEventListener('click', () => jumpToNearestSceneForNode(node.id));
  });
}

function jumpToNearestSceneForNode(nodeId: string): void {
  const node = KEY_NODES.find((n) => n.id === nodeId);
  if (!node) return;
  const scenes = activeBranch().scenes;
  let bestIdx = 0;
  let bestD = Infinity;
  scenes.forEach((s, i) => {
    const mid = (s.routeProg[0] + s.routeProg[1]) / 2;
    const d = Math.abs(mid - node.prog);
    if (d < bestD) {
      bestD = d;
      bestIdx = i;
    }
  });
  state.sceneIdx = bestIdx;
  state.dimIdx = 0;
  state.sliceIdx = 0;
  state.slicePinned = false;
  state.elapsed = 0.35;
  syncScene(false);
}

function paintNodesActive(): void {
  $('tp-nodes')
    .querySelectorAll<HTMLElement>('[data-nid]')
    .forEach((b) => b.classList.toggle('is-active', b.dataset.nid === state.nodeActiveId));
}

function renderDiptychHeader(): void {
  const sc = currentScene();
  const meta = currentMeta();
  const sl = activeSlice();

  const cam = sl?.cameraOverride ?? sc.camera;
  $('tp-tac-badge').textContent = `${sc.place}｜${sc.date}`;
  $('tp-zoom').textContent = `局部态势 ×${cam.zoom.toFixed(1)}`;

  const dimChip = $('tp-dim-chip');
  dimChip.textContent = `${meta.idx} ${meta.name}｜${meta.shortTag}`;
  dimChip.style.color = meta.accentVar;

  const photoKey = sl?.photoOverride ?? sc.photo;
  const creditItem = allCredits.find((c) => c.key === photoKey);
  const photoCap = sl?.photoCaptionOverride ?? creditItem?.caption ?? sc.photoCaption;
  const kicker = sl?.kickerOverride ?? sc.kickerStat;

  syncPhotoLayer(photoKey, photoCap, kicker);
}

function renderStrip(): void {
  const scenes = activeBranch().scenes;
  const el = $('tp-strip');
  el.innerHTML = scenes
    .map((s, i) => {
      const flag = s.depthTier === 'flagship' ? '<span class="tp-chip__flag">精研示范</span>' : '';
      return (
        `<button type="button" class="tp-chip pressable${i === state.sceneIdx ? ' is-current' : ''}" data-si="${i}">` +
        `<span>第${esc(s.code)}幕｜${esc(s.shortTitle)}</span>${flag}</button>`
      );
    })
    .join('');

  el.querySelectorAll<HTMLButtonElement>('[data-si]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sceneIdx = Number(btn.dataset.si);
      state.dimIdx = 0;
      state.sliceIdx = 0;
      state.slicePinned = false;
      state.elapsed = 0.35;
      syncScene(false);
    });
  });
}

/* ---------------------------------------------------------------- 六维折页条与聚光证物舱 */
function wireMethodPopover(): void {
  const wrap = document.getElementById('tp-method-wrap');
  const btn = document.getElementById('tp-method-btn');
  if (!wrap || !btn) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = wrap.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
  });
}

document.addEventListener('click', () => {
  const wrap = document.getElementById('tp-method-wrap');
  const btn = document.getElementById('tp-method-btn');
  if (wrap?.classList.contains('is-open')) {
    wrap.classList.remove('is-open');
    btn?.setAttribute('aria-expanded', 'false');
  }
});

function renderBand(): void {
  const el = $('tp-band');
  el.innerHTML = renderBandHtml(currentScene(), state.dimIdx);
  el.querySelectorAll<HTMLButtonElement>('[data-di]').forEach((b) => {
    b.addEventListener('click', () => setDim(Number(b.dataset.di)));
  });
  paintProgressBars();
}

function paintProgressBars(): void {
  const ratio = clamp01(state.elapsed / DIM_SEC);
  $('tp-band')
    .querySelectorAll<HTMLElement>('.tp-lens')
    .forEach((card, i) => {
      const v = i < state.dimIdx ? 1 : i === state.dimIdx ? ratio : 0;
      const bar = card.querySelector<HTMLElement>('.tp-lens__bar i');
      if (bar) bar.style.transform = `scaleX(${v.toFixed(3)})`;
    });

  const sliceCards = $('tp-deck').querySelectorAll<HTMLElement>('.tp-slice');
  if (sliceCards.length > 0) {
    const n = sliceCards.length;
    const segLen = 1 / n;
    sliceCards.forEach((scard, si) => {
      const bar = scard.querySelector<HTMLElement>('.tp-slice__prog i');
      if (!bar) return;
      if (state.slicePinned) {
        bar.style.transform = si === state.sliceIdx ? 'scaleX(1)' : 'scaleX(0)';
      } else {
        const local = clamp01((ratio - si * segLen) / segLen);
        const val = si === state.sliceIdx ? local : si < state.sliceIdx ? 1 : 0;
        bar.style.transform = `scaleX(${val.toFixed(3)})`;
      }
    });
  }
}

function paintSpotlightAndSyncSliceMedia(immediateCamera = false): void {
  const sc = currentScene();
  const slices = currentSlices();
  if (!slices.length) return;

  const idx = Math.min(slices.length - 1, Math.max(0, state.sliceIdx));
  state.sliceIdx = idx;
  const cur = slices[idx];

  const spot = document.getElementById('tp-spotlight');
  if (!spot) return;

  spot.innerHTML = renderSpotlightHtml(sc, cur, idx, slices.length, state.slicePinned);

  spot.querySelectorAll<HTMLButtonElement>('[data-jump-slice]').forEach((b) => {
    b.addEventListener('click', () => {
      state.sliceIdx = Number(b.dataset.jumpSlice);
      state.slicePinned = true;
      paintSpotlightAndSyncSliceMedia(false);
      paintProgressBars();
    });
  });

  $('tp-deck')
    .querySelectorAll<HTMLElement>('.tp-slice')
    .forEach((card, ci) => {
      card.classList.toggle('is-current', ci === idx);
      card.setAttribute('aria-selected', String(ci === idx));
    });

  renderDiptychHeader();
  if (studioMaps) {
    studioMaps.focusCamera(cur.cameraOverride ?? sc.camera, immediateCamera);
  }
}

function renderDeck(immediateCamera = false): void {
  const sc = currentScene();
  const meta = currentMeta();
  const dimBlock = sc.dims[meta.key];
  const slices = dimBlock.slices;
  if (state.sliceIdx >= slices.length) state.sliceIdx = 0;

  $('tp-band-tools').innerHTML = renderMethodPopoverHtml(dimBlock.methodNote);
  wireMethodPopover();

  const deck = $('tp-deck');
  deck.style.setProperty('--accent', meta.accentVar);
  const nextDimIdx = (state.dimIdx + 1) % DIM_META.length;
  deck.innerHTML = renderDeckHtml(sc, meta, slices, state.sliceIdx, nextDimIdx);

  paintSpotlightAndSyncSliceMedia(immediateCamera);
  paintProgressBars();

  deck.querySelectorAll<HTMLButtonElement>('[data-sli]').forEach((btn) => {
    const activate = () => {
      const nextIdx = Number(btn.dataset.sli);
      if (nextIdx === state.sliceIdx && state.slicePinned) return;
      state.sliceIdx = nextIdx;
      state.slicePinned = true;
      paintSpotlightAndSyncSliceMedia(false);
      paintProgressBars();
    };
    btn.addEventListener('click', activate);
    btn.addEventListener('mouseenter', activate);
  });

  deck.querySelectorAll<HTMLButtonElement>('[data-next-dim]').forEach((b) => {
    b.addEventListener('click', () => setDim(Number(b.dataset.nextDim)));
  });

  if (!prefersReducedMotion() && deck.animate) {
    deck.animate(
      [
        { opacity: 0.42, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 210, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    );
  }
}

/* ---------------------------------------------------------------- 弹窗控制 */
function renderMatrixModal(): void {
  const el = $('tp-matrix-modal');
  el.innerHTML = renderMatrixModalHtml(activeBranch(), state.sceneIdx, state.dimIdx);
  el.querySelectorAll<HTMLButtonElement>('[data-ms]').forEach((b) => {
    b.addEventListener('click', () => {
      state.sceneIdx = Number(b.dataset.ms);
      state.dimIdx = Number(b.dataset.md);
      state.sliceIdx = 0;
      state.slicePinned = false;
      state.elapsed = 0.35;
      toggleModal('matrix', false);
      syncScene(false);
    });
  });
  $('tp-close-matrix').addEventListener('click', () => toggleModal('matrix', false));
}

function renderArchiveModal(): void {
  const el = $('tp-archive-modal');
  el.innerHTML = renderArchiveModalHtml(activeBranch(), allCredits);
  $('tp-close-archive').addEventListener('click', () => toggleModal('archive', false));
}

function toggleModal(kind: 'matrix' | 'archive', open: boolean): void {
  if (kind === 'matrix') {
    state.matrixOpen = open;
    if (open) state.archiveOpen = false;
    $('tp-matrix-modal').classList.toggle('is-open', open);
    $('tp-archive-modal').classList.remove('is-open');
    if (open) renderMatrixModal();
  } else {
    state.archiveOpen = open;
    if (open) state.matrixOpen = false;
    $('tp-archive-modal').classList.toggle('is-open', open);
    $('tp-matrix-modal').classList.remove('is-open');
    if (open) renderArchiveModal();
  }
  updatePlayButton();
}

/* ---------------------------------------------------------------- 场景与维度同步 */
function applyTacticalState(): void {
  if (!studioMaps) return;
  const meta = currentMeta();
  const ratio = clamp01(state.elapsed / DIM_SEC);
  const beatProg = lerp(meta.anim[0], meta.anim[1], ratio);
  studioMaps.updateTacticalBeat(meta.mix, beatProg);
}

function setDim(nextIdx: number): void {
  state.dimIdx = (nextIdx + DIM_META.length) % DIM_META.length;
  state.sliceIdx = 0;
  state.slicePinned = false;
  state.elapsed = 0.32;
  renderBand();
  renderDeck(false);
  applyTacticalState();
}

function syncScene(immediate: boolean): void {
  const sc = currentScene();
  const overall = (state.dimIdx + clamp01(state.elapsed / DIM_SEC)) / DIM_META.length;
  const rProg = lerp(sc.routeProg[0], sc.routeProg[1], overall);
  const activeNode = nearestKeyNode(rProg);
  state.nodeActiveId = activeNode.id;

  renderTabs();
  renderNodes();
  renderBand();
  renderStrip();

  if (studioMaps) {
    studioMaps.setScene(sc, immediate);
    studioMaps.setMacroNodeState(activeNode.id, null);
    studioMaps.updateMacroProgress(rProg);
  }

  renderDeck(immediate);
  applyTacticalState();

  $('tp-elev-svg').innerHTML = renderElevSvgHtml(rProg);
  $('tp-elev-now').textContent = `${sc.elev} m`;
  $('tp-macro-prog').textContent = `里程 ${Math.round(rProg * 100)}%`;

  if (state.matrixOpen) renderMatrixModal();
  if (state.archiveOpen) renderArchiveModal();
}

/* ---------------------------------------------------------------- 全局事件与 60fps 演播循环 */
$('tp-play').addEventListener('click', () => {
  state.playing = !state.playing;
  if (state.playing) state.slicePinned = false;
  updatePlayButton();
  paintSpotlightAndSyncSliceMedia(false);
});

$('btn-tp-matrix').addEventListener('click', () => toggleModal('matrix', !state.matrixOpen));
$('btn-tp-archive').addEventListener('click', () => toggleModal('archive', !state.archiveOpen));

window.addEventListener('hashchange', () => {
  const h = location.hash.replace(/^#/, '') as TopicId;
  if (!TOPIC_ORDER.includes(h) || h === state.topicId) return;
  state.topicId = h;
  const br = TOPIC_BRANCHES[h];
  const defIdx = br.defaultSceneId ? br.scenes.findIndex((s) => s.id === br.defaultSceneId) : 0;
  state.sceneIdx = defIdx >= 0 ? defIdx : 0;
  state.dimIdx = 0;
  state.sliceIdx = 0;
  state.slicePinned = false;
  state.elapsed = 0.35;
  syncScene(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (state.matrixOpen) toggleModal('matrix', false);
    if (state.archiveOpen) toggleModal('archive', false);
    return;
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    setDim(state.dimIdx + (e.key === 'ArrowRight' ? 1 : -1));
    e.preventDefault();
    return;
  }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    const scenes = activeBranch().scenes;
    state.sceneIdx = (state.sceneIdx + (e.key === 'ArrowDown' ? 1 : -1) + scenes.length) % scenes.length;
    state.dimIdx = 0;
    state.sliceIdx = 0;
    state.slicePinned = false;
    state.elapsed = 0.35;
    syncScene(false);
    e.preventDefault();
    return;
  }
  if (/^[1-6]$/.test(e.key)) {
    setDim(Number(e.key) - 1);
    e.preventDefault();
    return;
  }
  if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) {
    state.playing = !state.playing;
    if (state.playing) state.slicePinned = false;
    updatePlayButton();
    paintSpotlightAndSyncSliceMedia(false);
    e.preventDefault();
  }
});

let lastTs = performance.now();

function tick(now: number): void {
  const dt = Math.min(0.08, (now - lastTs) / 1000);
  lastTs = now;

  const paused = !state.playing || state.matrixOpen || state.archiveOpen;
  const slices = currentSlices();

  if (!paused) {
    state.elapsed += dt;
    if (!state.slicePinned && slices.length > 1) {
      const ratio = clamp01(state.elapsed / DIM_SEC);
      const autoIdx = Math.min(slices.length - 1, Math.floor(ratio * slices.length));
      if (autoIdx !== state.sliceIdx) {
        state.sliceIdx = autoIdx;
        paintSpotlightAndSyncSliceMedia(false);
      }
    }

    if (state.elapsed >= DIM_SEC) {
      state.elapsed = 0;
      state.sliceIdx = 0;
      state.slicePinned = false;
      if (state.dimIdx < DIM_META.length - 1) {
        state.dimIdx += 1;
        renderBand();
        renderDeck(false);
      } else {
        const scenes = activeBranch().scenes;
        state.dimIdx = 0;
        state.sceneIdx = (state.sceneIdx + 1) % scenes.length;
        syncScene(false);
      }
    }
  }

  const sc = currentScene();
  const overall = (state.dimIdx + clamp01(state.elapsed / DIM_SEC)) / DIM_META.length;
  const rProg = lerp(sc.routeProg[0], sc.routeProg[1], overall);

  studioMaps?.updateMacroProgress(rProg);
  $('tp-macro-prog').textContent = `里程 ${Math.round(rProg * 100)}%`;
  $('tp-elev-svg').innerHTML = renderElevSvgHtml(rProg);

  const activeNode = nearestKeyNode(rProg);
  if (state.nodeActiveId !== activeNode.id) {
    state.nodeActiveId = activeNode.id;
    paintNodesActive();
    studioMaps?.setMacroNodeState(activeNode.id);
  }

  paintProgressBars();
  applyTacticalState();

  if (!prefersReducedMotion()) {
    const activeImg = $<HTMLImageElement>(`tp-photo-${activePhotoSlot}`);
    const scale = 1 + clamp01(state.elapsed / DIM_SEC) * 0.045;
    activeImg.style.transform = `scale(${scale.toFixed(4)})`;
  }

  requestAnimationFrame(tick);
}

async function bootstrap(): Promise<void> {
  syncScene(true);
  updatePlayButton();
  requestAnimationFrame(tick);

  void fetch(`${BASE}topics/credits.json`)
    .then(async (res) => {
      if (!res.ok) return;
      allCredits = (await res.json()) as ImageCredit[];
      renderDiptychHeader();
      if (state.archiveOpen) renderArchiveModal();
    })
    .catch((err) => console.warn('图片授权清单载入提示：', err));

  try {
    studioMaps = await StudioMaps.create($('tp-macro-map'), $('tp-micro-map'), KEY_NODES, {
      onNodeClick: (nodeId) => jumpToNearestSceneForNode(nodeId),
      onNodeHover: (hoverId) => {
        $('tp-nodes')
          .querySelectorAll<HTMLElement>('[data-nid]')
          .forEach((b) => b.classList.toggle('is-active', b.dataset.nid === (hoverId ?? state.nodeActiveId)));
      },
    });
    syncScene(true);
    (window as unknown as { __ready?: boolean }).__ready = true;
  } catch (err) {
    console.error('专题沙盘载入降级：', err);
    $('tp-micro-map').innerHTML = '<div class="tp-map-fallback">离线地形底图暂未就绪，不影响下方六维档案深读</div>';
    (window as unknown as { __ready?: boolean }).__ready = true;
  }
}

void bootstrap();
