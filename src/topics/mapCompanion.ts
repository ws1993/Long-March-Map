/**
 * 专题导播台双实例 MapLibre GL 引擎：
 * 1. 左侧 `#tp-macro-map`：二万五千里全局主线参照图（红一方面军全程走廊常亮＋当前里程高亮＋关键节点悬停/点击联动）
 * 2. 右上 `#tp-micro-map`：局部动态态势取景器（复用主图燕尾进攻箭头、细轨刺齿防线、双层发光水系与冲突脉冲，随维度与切片平滑推镜）
 */
import * as maplibregl from 'maplibre-gl';
import { armies } from '../data/armies';
import { routeSegments, segmentsByArmy } from '../data/routes';
import type { LonLat, SituationPhase } from '../data/types';
import { buildBaseStyle, loadDetailTerrains, loadTerrainMeta } from '../map/basemap';
import {
  addSituationLayers,
  buildSituationGeometry,
  clearSituationLayers,
  hydroGeoJSON,
  updateSituationLayers,
} from '../map/situation';
import type { DimMix, KeyNodeSpec, TopicScene } from './types';

const DETAIL_TERRAIN_KEYS = ['xiangjiang', 'sidu', 'jinsha'];

const MACRO_BOUNDS: [[number, number], [number, number]] = [
  [98.5, 24.4],
  [116.6, 37.6],
];

/** 预拼接红一方面军主线折线与弧长，供 60fps 游标零开销插值 */
const RED1_TRACK = (() => {
  const segs = segmentsByArmy('red1');
  const coords: LonLat[] = [];
  for (const s of segs) {
    for (const wp of s.path) {
      const prev = coords[coords.length - 1];
      if (!prev || prev[0] !== wp.coord[0] || prev[1] !== wp.coord[1]) {
        coords.push(wp.coord);
      }
    }
  }
  const cum: number[] = [0];
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    total += Math.hypot(coords[i][0] - coords[i - 1][0], coords[i][1] - coords[i - 1][1]);
    cum.push(total);
  }
  return { coords, cum, total };
})();

function sliceRed1ByProg(prog: number): { walked: LonLat[]; head: LonLat } {
  const { coords, cum, total } = RED1_TRACK;
  if (coords.length === 0) return { walked: [], head: [108.0, 27.0] };
  const clamped = Math.max(0, Math.min(1, prog));
  if (clamped <= 0.001) return { walked: [coords[0], coords[0]], head: coords[0] };
  if (clamped >= 0.999) return { walked: coords, head: coords[coords.length - 1] };

  const target = clamped * total;
  let k = 0;
  while (k + 1 < cum.length - 1 && cum[k + 1] < target) k++;
  const segLen = cum[k + 1] - cum[k];
  const u = segLen > 0 ? (target - cum[k]) / segLen : 0;
  const a = coords[k];
  const b = coords[k + 1];
  const head: LonLat = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  return { walked: [...coords.slice(0, k + 1), head], head };
}

function buildAllRoutesCollection(): GeoJSON.FeatureCollection {
  const armyColor = new Map(armies.map((a) => [a.id, a.color]));
  return {
    type: 'FeatureCollection',
    features: routeSegments.map((seg) => ({
      type: 'Feature',
      properties: {
        id: seg.id,
        armyId: seg.armyId,
        color: armyColor.get(seg.armyId) ?? '#e0443e',
      },
      geometry: {
        type: 'LineString',
        coordinates: seg.path.map((p) => p.coord),
      },
    })),
  };
}

const ALL_ROUTES_GEO = buildAllRoutesCollection();

const RED1_FULL_GEO: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { armyId: 'red1' },
      geometry: { type: 'LineString', coordinates: RED1_TRACK.coords },
    },
  ],
};

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export interface StudioMapsCallbacks {
  onNodeClick: (nodeId: string) => void;
  onNodeHover?: (nodeId: string | null) => void;
}

export class StudioMaps {
  private macroPillMarker: maplibregl.Marker | null = null;
  private macroPillEl: HTMLDivElement;
  private refMarkers: maplibregl.Marker[] = [];
  private tacMarkers: maplibregl.Marker[] = [];
  private clashMarkers: maplibregl.Marker[] = [];

  private activeNodeId = '';
  private hoverNodeId: string | null = null;
  private keyNodes: KeyNodeSpec[] = [];

  private currentScene: TopicScene | null = null;
  private lastMacroProg = -1;
  private lastBeatBucket = -1;
  private lastSceneKey = '';
  private lastCamTarget: { lon: number; lat: number; zoom: number } | null = null;
  private resizeObs: ResizeObserver | null = null;

  private constructor(
    private readonly macroMap: maplibregl.Map,
    private readonly microMap: maplibregl.Map,
    private readonly detailKeys: string[],
    private readonly callbacks: StudioMapsCallbacks,
  ) {
    this.macroPillEl = document.createElement('div');
    this.macroPillEl.className = 'tp-macro-pill';
  }

  static async create(
    macroContainer: HTMLElement,
    microContainer: HTMLElement,
    keyNodes: KeyNodeSpec[],
    callbacks: StudioMapsCallbacks,
  ): Promise<StudioMaps> {
    const [terrain, details] = await Promise.all([
      loadTerrainMeta(),
      loadDetailTerrains(DETAIL_TERRAIN_KEYS),
    ]);

    const macroMap = new maplibregl.Map({
      container: macroContainer,
      style: buildBaseStyle(terrain),
      center: [107.6, 30.9],
      zoom: 3.9,
      interactive: false,
      attributionControl: false,
    });

    const microMap = new maplibregl.Map({
      container: microContainer,
      style: buildBaseStyle(terrain, details),
      center: [108.05, 26.86],
      zoom: 6.72,
      minZoom: 4.2,
      maxZoom: 10.2,
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: false,
    });

    await Promise.all([
      new Promise<void>((res) => macroMap.on('load', () => res())),
      new Promise<void>((res) => microMap.on('load', () => res())),
    ]);

    StudioMaps.initMacroLayers(macroMap, keyNodes);
    StudioMaps.initMicroLayers(microMap);

    const inst = new StudioMaps(macroMap, microMap, Object.keys(details), callbacks);
    inst.keyNodes = keyNodes;
    inst.fitMacro();
    inst.bindMacroPointer(macroContainer);
    inst.bindResize(macroContainer, microContainer);
    return inst;
  }

  private static initMacroLayers(map: maplibregl.Map, keyNodes: KeyNodeSpec[]): void {
    map.addSource('tp-macro-other', { type: 'geojson', data: ALL_ROUTES_GEO });
    map.addSource('tp-macro-red1-full', { type: 'geojson', data: RED1_FULL_GEO });
    map.addSource('tp-macro-walked', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    });
    map.addSource('tp-macro-head', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    });
    map.addSource('tp-macro-nodes', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: keyNodes.map((n) => ({
          type: 'Feature',
          properties: { id: n.id, label: n.label, active: false },
          geometry: { type: 'Point', coordinates: n.coord },
        })),
      },
    });

    map.addLayer({
      id: 'tp-macro-other-line',
      type: 'line',
      source: 'tp-macro-other',
      filter: ['!=', ['get', 'armyId'], 'red1'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': ['get', 'color'],
        'line-width': 1.25,
        'line-opacity': 0.28,
      },
    });

    map.addLayer({
      id: 'tp-macro-red1-glow',
      type: 'line',
      source: 'tp-macro-red1-full',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#e0443e',
        'line-width': 5.5,
        'line-blur': 2.5,
        'line-opacity': 0.24,
      },
    });

    map.addLayer({
      id: 'tp-macro-red1-base',
      type: 'line',
      source: 'tp-macro-red1-full',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#e0443e',
        'line-width': 2.0,
        'line-opacity': 0.58,
      },
    });

    map.addLayer({
      id: 'tp-macro-walked-line',
      type: 'line',
      source: 'tp-macro-walked',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#ff9e98',
        'line-width': 2.8,
        'line-opacity': 0.96,
      },
    });

    map.addLayer({
      id: 'tp-macro-nodes-dot',
      type: 'circle',
      source: 'tp-macro-nodes',
      paint: {
        'circle-radius': ['case', ['==', ['get', 'active'], true], 5.2, 3.2],
        'circle-color': ['case', ['==', ['get', 'active'], true], '#ff9e98', '#dce7f2'],
        'circle-opacity': ['case', ['==', ['get', 'active'], true], 1, 0.76],
        'circle-stroke-color': '#080b10',
        'circle-stroke-width': 1.3,
      },
    });

    map.addLayer({
      id: 'tp-macro-nodes-hit',
      type: 'circle',
      source: 'tp-macro-nodes',
      paint: {
        'circle-radius': 12,
        'circle-opacity': 0,
      },
    });

    map.addLayer({
      id: 'tp-macro-head-halo',
      type: 'circle',
      source: 'tp-macro-head',
      paint: {
        'circle-radius': 9,
        'circle-color': '#e0443e',
        'circle-opacity': 0.28,
      },
    });

    map.addLayer({
      id: 'tp-macro-head-dot',
      type: 'circle',
      source: 'tp-macro-head',
      paint: {
        'circle-radius': 4.4,
        'circle-color': '#ffd7d3',
        'circle-stroke-color': '#e0443e',
        'circle-stroke-width': 1.8,
      },
    });
  }

  private static initMicroLayers(map: maplibregl.Map): void {
    map.addSource('tp-micro-routes', { type: 'geojson', data: ALL_ROUTES_GEO });

    map.addLayer({
      id: 'tp-micro-other-routes',
      type: 'line',
      source: 'tp-micro-routes',
      filter: ['!=', ['get', 'armyId'], 'red1'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': ['get', 'color'],
        'line-width': 1.8,
        'line-opacity': 0.34,
        'line-dasharray': [2.2, 1.8],
      },
    });

    map.addLayer({
      id: 'tp-micro-red1-glow',
      type: 'line',
      source: 'tp-micro-routes',
      filter: ['==', ['get', 'armyId'], 'red1'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#e0443e',
        'line-width': 6.5,
        'line-blur': 3,
        'line-opacity': 0.26,
      },
    });

    map.addLayer({
      id: 'tp-micro-red1-line',
      type: 'line',
      source: 'tp-micro-routes',
      filter: ['==', ['get', 'armyId'], 'red1'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#ff8a84',
        'line-width': 2.4,
        'line-opacity': 0.82,
      },
    });

    addSituationLayers(map);
  }

  fitMacro(): void {
    this.macroMap.fitBounds(MACRO_BOUNDS, {
      padding: { top: 18, bottom: 18, left: 16, right: 16 },
      duration: 0,
      maxZoom: 4.5,
    });
  }

  private bindMacroPointer(container: HTMLElement): void {
    container.addEventListener('mousemove', (e) => {
      const rect = container.getBoundingClientRect();
      const pt: [number, number] = [e.clientX - rect.left, e.clientY - rect.top];
      const hits = this.macroMap.queryRenderedFeatures(pt, { layers: ['tp-macro-nodes-hit'] });
      const nextId = (hits[0]?.properties?.id as string | undefined) ?? null;
      if (nextId !== this.hoverNodeId) {
        this.hoverNodeId = nextId;
        container.style.cursor = nextId ? 'pointer' : 'default';
        this.syncMacroPill();
        this.callbacks.onNodeHover?.(nextId);
      }
    });

    container.addEventListener('mouseleave', () => {
      if (this.hoverNodeId !== null) {
        this.hoverNodeId = null;
        container.style.cursor = 'default';
        this.syncMacroPill();
        this.callbacks.onNodeHover?.(null);
      }
    });

    container.addEventListener('click', (e) => {
      const rect = container.getBoundingClientRect();
      const pt: [number, number] = [e.clientX - rect.left, e.clientY - rect.top];
      const hits = this.macroMap.queryRenderedFeatures(pt, { layers: ['tp-macro-nodes-hit'] });
      const hitId = hits[0]?.properties?.id as string | undefined;
      if (hitId) this.callbacks.onNodeClick(hitId);
    });
  }

  private bindResize(macroContainer: HTMLElement, microContainer: HTMLElement): void {
    if (typeof ResizeObserver === 'undefined') return;
    this.resizeObs = new ResizeObserver(() => {
      this.macroMap.resize();
      this.fitMacro();
      this.microMap.resize();
    });
    this.resizeObs.observe(macroContainer);
    this.resizeObs.observe(microContainer);
  }

  setMacroNodeState(activeNodeId: string, hoverNodeId: string | null = this.hoverNodeId): void {
    this.activeNodeId = activeNodeId;
    this.hoverNodeId = hoverNodeId;

    const src = this.macroMap.getSource('tp-macro-nodes') as maplibregl.GeoJSONSource | undefined;
    src?.setData({
      type: 'FeatureCollection',
      features: this.keyNodes.map((n) => ({
        type: 'Feature',
        properties: {
          id: n.id,
          label: n.label,
          active: n.id === activeNodeId || n.id === hoverNodeId,
        },
        geometry: { type: 'Point', coordinates: n.coord },
      })),
    });

    this.syncMacroPill();
  }

  private syncMacroPill(): void {
    const targetId = this.hoverNodeId ?? this.activeNodeId;
    const node = this.keyNodes.find((n) => n.id === targetId);
    if (!node) {
      this.macroPillMarker?.remove();
      this.macroPillMarker = null;
      return;
    }
    this.macroPillEl.textContent = node.label;
    this.macroPillEl.classList.toggle('is-active', node.id === this.activeNodeId);
    if (!this.macroPillMarker) {
      this.macroPillMarker = new maplibregl.Marker({
        element: this.macroPillEl,
        anchor: 'bottom',
        offset: [0, -8],
      })
        .setLngLat(node.coord)
        .addTo(this.macroMap);
    } else {
      this.macroPillMarker.setLngLat(node.coord);
    }
  }

  updateMacroProgress(prog: number): void {
    if (Math.abs(prog - this.lastMacroProg) < 0.0018) return;
    this.lastMacroProg = prog;

    const { walked, head } = sliceRed1ByProg(prog);
    const walkedSrc = this.macroMap.getSource('tp-macro-walked') as maplibregl.GeoJSONSource | undefined;
    walkedSrc?.setData({
      type: 'FeatureCollection',
      features:
        walked.length >= 2
          ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: walked } }]
          : [],
    });

    const headSrc = this.macroMap.getSource('tp-macro-head') as maplibregl.GeoJSONSource | undefined;
    headSrc?.setData({
      type: 'FeatureCollection',
      features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: head } }],
    });
  }

  setScene(scene: TopicScene, immediate: boolean): void {
    const changed = this.currentScene?.id !== scene.id;
    this.currentScene = scene;

    for (const key of this.detailKeys) {
      const layerId = `detail-${key}-layer`;
      if (this.microMap.getLayer(layerId)) {
        this.microMap.setLayoutProperty(
          layerId,
          'visibility',
          scene.detailTerrain === key ? 'visible' : 'none',
        );
      }
    }

    if (changed) {
      this.lastBeatBucket = -1;
      clearSituationLayers(this.microMap);
      const hydro = scene.hydro
        ? hydroGeoJSON(scene.hydro, scene.primaryHydro ?? Object.keys(scene.hydro))
        : { type: 'FeatureCollection' as const, features: [] };
      (this.microMap.getSource('sit-hydro') as maplibregl.GeoJSONSource | undefined)?.setData(hydro);
      this.rebuildRefMarkers(scene);
    }

    this.focusCamera(scene.camera, immediate);
  }

  focusCamera(target: { center: LonLat; zoom: number }, immediate: boolean): void {
    const prev = this.lastCamTarget;
    if (
      prev &&
      Math.abs(prev.lon - target.center[0]) < 1e-4 &&
      Math.abs(prev.lat - target.center[1]) < 1e-4 &&
      Math.abs(prev.zoom - target.zoom) < 1e-3
    ) {
      return;
    }
    this.lastCamTarget = { lon: target.center[0], lat: target.center[1], zoom: target.zoom };

    if (immediate || prefersReducedMotion()) {
      this.microMap.jumpTo({ center: target.center, zoom: target.zoom });
    } else {
      this.microMap.easeTo({
        center: target.center,
        zoom: target.zoom,
        duration: 720,
        essential: true,
      });
    }
  }

  private rebuildRefMarkers(scene: TopicScene): void {
    for (const m of this.refMarkers) m.remove();
    this.refMarkers = [];
    for (const lbl of scene.mapLabels ?? []) {
      const el = document.createElement('div');
      el.className = 'tp-map-ref';
      el.textContent = lbl.text;
      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat(lbl.coord)
        .addTo(this.microMap);
      this.refMarkers.push(marker);
    }
  }

  /** 按当前维度的权重（mix）与节拍进度（beatProg ∈ [0,1]）驱动态势几何生长 */
  updateTacticalBeat(mix: DimMix, beatProg: number): void {
    const scene = this.currentScene;
    if (!scene) return;

    const bucket = Math.round(Math.max(0, Math.min(1, beatProg)) * 36);
    const sceneKey = `${scene.id}:${mix.arrow}:${mix.defense}:${mix.clash}:${mix.hydro}`;
    if (bucket === this.lastBeatBucket && sceneKey === this.lastSceneKey) return;
    this.lastBeatBucket = bucket;
    this.lastSceneKey = sceneKey;

    const filteredGraphics = scene.graphics.filter((g) => {
      if (g.kind === 'arrow' || g.kind === 'pincer') return mix.arrow > 0.08;
      if (g.kind === 'defense' || g.kind === 'block' || g.kind === 'markLine') return mix.defense > 0.08;
      if (g.kind === 'assemble') return mix.assemble > 0.08;
      if (g.kind === 'clash') return mix.clash > 0.08;
      return true;
    });

    const syntheticPhase: SituationPhase = {
      id: scene.id,
      date: scene.date,
      title: scene.shortTitle,
      narrative: '',
      graphics: filteredGraphics,
    };

    const geo = buildSituationGeometry(syntheticPhase, scene.plotScale ?? 1.85, bucket / 36);
    updateSituationLayers(this.microMap, geo);

    if (this.microMap.getLayer('sit-hydro-line')) {
      this.microMap.setPaintProperty('sit-hydro-line', 'line-opacity', 0.92 * mix.hydro);
      this.microMap.setPaintProperty('sit-hydro-glow', 'line-opacity', 0.34 * mix.hydro);
    }

    this.syncOverlayMarkers(geo.labels, geo.clashes, mix);
  }

  private syncOverlayMarkers(
    labels: { coord: LonLat; text: string; side: 'red' | 'enemy' | 'neutral'; alpha?: number }[],
    clashes: { coord: LonLat; label?: string; alpha: number }[],
    mix: DimMix,
  ): void {
    for (const m of this.tacMarkers) m.remove();
    this.tacMarkers = [];

    const visibleLabels = labels.filter((l) => (l.alpha ?? 1) > 0.35).slice(0, 4);
    for (const lb of visibleLabels) {
      const el = document.createElement('div');
      el.className = `tp-tac-pill tp-tac-pill--${lb.side}`;
      el.textContent = lb.text;
      const m = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -6] })
        .setLngLat(lb.coord)
        .addTo(this.microMap);
      this.tacMarkers.push(m);
    }

    for (const m of this.clashMarkers) m.remove();
    this.clashMarkers = [];

    if (mix.clash > 0.2) {
      for (const c of clashes.filter((x) => x.alpha > 0.25)) {
        const wrap = document.createElement('div');
        wrap.className = 'tp-clash-marker';
        wrap.innerHTML = '<span class="tp-clash-ring"></span><span class="tp-clash-core"></span>';
        if (c.label) {
          const cap = document.createElement('em');
          cap.textContent = c.label;
          wrap.appendChild(cap);
        }
        const m = new maplibregl.Marker({ element: wrap, anchor: 'center' })
          .setLngLat(c.coord)
          .addTo(this.microMap);
        this.clashMarkers.push(m);
      }
    }
  }

  destroy(): void {
    this.resizeObs?.disconnect();
    this.macroMap.remove();
    this.microMap.remove();
  }
}
