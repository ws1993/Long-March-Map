/**
 * 专题页的「地图伴随」小窗。
 *
 * 它刻意做小、做安静：只有地形晕渲、省界与几条河，加上本专题的点位。
 * 地图在这里不是主角，而是给正文一个"它在哪儿"的参照——
 * 点击正文里的纪录卡/会议条目，小窗会把镜头挪过去并亮起那一个点。
 */
import * as maplibregl from 'maplibre-gl';
import { buildBaseStyle, loadTerrainMeta } from '../map/basemap';
import type { TopicPoint } from './data';

const PTS = 'tp-points';
const LINK = 'tp-link';

export class TopicMap {
  private marker: maplibregl.Marker | null = null;
  private points: TopicPoint[] = [];
  private ready = false;
  private pendingFocus: string | null = null;

  private constructor(
    private readonly map: maplibregl.Map,
    private readonly labelEl: HTMLElement,
  ) {}

  static async create(container: HTMLElement, labelEl: HTMLElement): Promise<TopicMap> {
    const terrain = await loadTerrainMeta();
    const map = new maplibregl.Map({
      container,
      style: buildBaseStyle(terrain),
      center: [107, 31],
      zoom: 4.3,
      minZoom: 3.2,
      maxZoom: 9,
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: { compact: true },
    });

    await new Promise<void>((resolve) => map.on('load', () => resolve()));

    map.addSource(PTS, {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    });
    map.addSource(LINK, {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] },
    });

    // 会议链的连线：先画，压在点位下面
    map.addLayer({
      id: `${LINK}-line`,
      type: 'line',
      source: LINK,
      layout: { visibility: 'none' },
      paint: {
        'line-color': '#e0443e',
        'line-width': 1.1,
        'line-opacity': 0.42,
        'line-dasharray': [2, 2],
      },
    });

    map.addLayer({
      id: `${PTS}-halo`,
      type: 'circle',
      source: PTS,
      paint: {
        'circle-radius': 9,
        'circle-color': '#e0443e',
        'circle-opacity': 0.14,
      },
    });
    map.addLayer({
      id: `${PTS}-dot`,
      type: 'circle',
      source: PTS,
      paint: {
        'circle-radius': 3.2,
        'circle-color': '#cfdae4',
        'circle-opacity': 0.72,
      },
    });
    map.addLayer({
      id: `${PTS}-active`,
      type: 'circle',
      source: PTS,
      filter: ['==', ['get', 'id'], ''],
      paint: {
        'circle-radius': 6.2,
        'circle-color': '#e0443e',
        'circle-stroke-color': 'rgba(240, 87, 79, 0.45)',
        'circle-stroke-width': 3,
      },
    });

    const inst = new TopicMap(map, labelEl);
    inst.ready = true;
    if (inst.pendingFocus) {
      inst.focus(inst.pendingFocus);
      inst.pendingFocus = null;
    }
    return inst;
  }

  /** 换专题：重建点位，链式专题（会议）额外连一条按顺序的虚线 */
  setPoints(points: TopicPoint[], opts: { link?: boolean } = {}): void {
    this.points = points;
    if (!this.ready) return;

    const src = this.map.getSource(PTS) as maplibregl.GeoJSONSource | undefined;
    src?.setData({
      type: 'FeatureCollection',
      features: points.map((p) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: p.coord },
        properties: { id: p.id, name: p.name },
      })),
    });

    const linkSrc = this.map.getSource(LINK) as maplibregl.GeoJSONSource | undefined;
    linkSrc?.setData({
      type: 'FeatureCollection',
      features:
        opts.link && points.length > 1
          ? [
              {
                type: 'Feature',
                geometry: { type: 'LineString', coordinates: points.map((p) => p.coord) },
                properties: {},
              },
            ]
          : [],
    });
    this.map.setLayoutProperty(`${LINK}-line`, 'visibility', opts.link ? 'visible' : 'none');

    this.clearActive();
    this.fit();
  }

  fit(): void {
    if (!this.ready || !this.points.length) return;
    const lngs = this.points.map((p) => p.coord[0]);
    const lats = this.points.map((p) => p.coord[1]);
    this.map.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: 34, duration: 0, maxZoom: 5.6 },
    );
  }

  focus(id: string): void {
    const p = this.points.find((x) => x.id === id);
    if (!p) return;
    if (!this.ready) {
      this.pendingFocus = id;
      return;
    }
    this.map.setFilter(`${PTS}-active`, ['==', ['get', 'id'], id]);
    this.map.flyTo({ center: p.coord, zoom: 6.1, duration: 900, essential: true });

    this.labelEl.textContent = p.name;
    this.labelEl.classList.add('is-on');
    if (!this.marker) {
      this.marker = new maplibregl.Marker({ element: this.labelEl, anchor: 'bottom', offset: [0, -10] });
      this.marker.setLngLat(p.coord).addTo(this.map);
    } else {
      this.marker.setLngLat(p.coord);
    }
  }

  clearActive(): void {
    if (!this.ready) return;
    this.map.setFilter(`${PTS}-active`, ['==', ['get', 'id'], '']);
    this.labelEl.classList.remove('is-on');
    this.marker?.remove();
    this.marker = null;
  }
}
