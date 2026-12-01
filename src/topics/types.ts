import type { Confidence, LonLat, PlotGraphic } from '../data/types';

export type { Confidence, LonLat, PlotGraphic };

export type TopicId = 'meetings' | 'people' | 'literature' | 'battles';

export type DimKey = 'background' | 'event' | 'detail' | 'figures' | 'terrain' | 'dispute';

export interface DimMix {
  arrow: number;
  defense: number;
  assemble: number;
  clash: number;
  hydro: number;
}

export interface DimMeta {
  key: DimKey;
  idx: string;
  name: string;
  shortTag: string;
  /** 引用 topics.css :root 中的 CSS 变量名，如 var(--dim-1) */
  accentVar: string;
  lead: string;
  anim: [number, number];
  mix: DimMix;
}

/** 聚光证物舱顶部的六维专属结构化微挂件 */
export type VisualSpec =
  | {
      kind: 'scale';
      leftLabel: string;
      leftVal: string;
      rightLabel: string;
      rightVal: string;
      ratioLeft: number;
    }
  | {
      kind: 'rail';
      nodes: string[];
      activeIdx: number;
    }
  | {
      kind: 'doc';
      badge: string;
      takeaway: string;
    }
  | {
      kind: 'person';
      seal: string;
      role: string;
      count: string;
      peers: string[];
      activeIdx: number;
    }
  | {
      kind: 'geo';
      /** 6 个纵向位置点（0=高处，100=深谷），由渲染器映射为无变形剖面线 */
      pts: [number, number, number, number, number, number];
      labels: [string, string, string];
      danger: string;
      escape: string;
      focusIdx?: number;
    }
  | {
      kind: 'duel';
      leftSource: string;
      rightSource: string;
      statusLabel?: string;
    };

export interface StudioSlice {
  tag: string;
  hint: string;
  title: string;
  visual: VisualSpec;
  quote: string;
  prose: string;
  src: string;
  conf?: Confidence;
  /** 可选：切到此帧时右上角切换对应的双色调历史影像 key */
  photoOverride?: string;
  photoCaptionOverride?: string;
  /** 可选：切到此帧时右上角动态战数浮窗同步更新 */
  kickerOverride?: { from: string; to: string; label: string };
  /** 可选：切到此帧时局部态势取景器平滑推镜至具体发生地 */
  cameraOverride?: { center: LonLat; zoom: number };
}

export interface DimBlock {
  /** 4B 折页展开时的悬念追问句（控制在 14 字内，1440px 桌面零截断） */
  question: string;
  /** 按需下沉至右侧「ⓘ 史料口径」浮层的编纂与考据说明 */
  methodNote: string;
  slices: StudioSlice[];
}

export interface TopicScene {
  id: string;
  code: string;
  shortTitle: string;
  fullTitle: string;
  /** flagship = 一手档案全量深研示范幕；outline = 框架联通幕 */
  depthTier: 'flagship' | 'outline';
  depthBadge: string;
  date: string;
  place: string;
  elev: number;
  /** 对应红一方面军主线 0..1 归一化里程区间 */
  routeProg: [number, number];
  camera: { center: LonLat; zoom: number };
  plotScale?: number;
  detailTerrain?: string;
  hydro?: Record<string, LonLat[]>;
  primaryHydro?: string[];
  mapLabels?: { coord: LonLat; text: string }[];
  graphics: PlotGraphic[];
  photo: string;
  photoCaption: string;
  kickerStat: { from: string; to: string; label: string };
  dims: Record<DimKey, DimBlock>;
}

export interface KeyNodeSpec {
  id: string;
  label: string;
  date: string;
  coord: LonLat;
  prog: number;
  elev: number;
}

export interface ArchiveEntry {
  title: string;
  category: string;
  summary: string;
  source: string;
  conf?: Confidence;
}

export interface BibliographyItem {
  title: string;
  publisher: string;
  url?: string;
}

export interface TopicBranch {
  id: TopicId;
  title: string;
  subtitle: string;
  defaultSceneId?: string;
  scenes: TopicScene[];
  archiveEntries: ArchiveEntry[];
  bibliography: BibliographyItem[];
}

export interface ImageCredit {
  key: string;
  caption: string;
  title: string;
  license: string;
  licenseUrl: string;
  credit: string;
  files: string[];
}
