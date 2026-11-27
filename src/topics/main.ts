/**
 * 专题页入口：内容为主、地图为辅。
 *
 * 页面结构：左栏专题与目录 / 中间长文阅读流 / 右栏地图伴随小窗。
 * 切换专题走 hash（#people、#meetings…），目录跳转与纪录卡点击不污染 hash。
 */
import 'maplibre-gl/dist/maplibre-gl.css';

import './topics.css';

import { TOPICS, type Topic, type TopicPoint } from './data';
import { TopicMap } from './mapCompanion';
import {
  renderCredits,
  renderToc,
  renderTopic,
  renderTopicNav,
  type ImageCredit,
} from './render';

const BASE = import.meta.env.BASE_URL;

const el = <T extends HTMLElement>(id: string): T => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`缺少容器 #${id}`);
  return node as T;
};

const navEl = el('tp-topics');
const tocEl = el('tp-toc');
const mainEl = el('tp-main');
const mapEl = el('tp-map');
const mapLabelEl = el('tp-map-label');
const mapMetaEl = el('tp-map-meta');
const creditEl = el('tp-credits');
const tocTitleEl = el('tp-toc-title');

let topicMap: TopicMap | null = null;
let mapWanted = false;

function topicById(id: string): Topic {
  return TOPICS.find((t) => t.id === id) ?? TOPICS[0];
}

/** 从内容里收集地图点位：纪录卡 + 会议链 */
function collectPoints(topic: Topic): { points: TopicPoint[]; link: boolean } {
  const points: TopicPoint[] = [];
  let hasChain = false;
  for (const section of topic.sections) {
    for (const block of section.blocks) {
      if (block.type === 'records') {
        for (const r of block.items) {
          if (!r.coord) continue;
          points.push({
            id: r.id,
            name: `${r.label} · ${r.holder}`,
            coord: r.coord,
            meta: r.place,
          });
        }
      } else if (block.type === 'chain') {
        hasChain = true;
        for (const c of block.items) {
          points.push({
            id: c.id,
            name: c.name,
            coord: c.coord,
            date: c.date,
            meta: c.place,
          });
        }
      }
    }
  }
  return { points, link: hasChain };
}

/** 本专题实际用到的图片 key：页脚只列这些，不把备选素材写成"本页图片" */
function usedImageKeys(topic: Topic): Set<string> {
  const keys = new Set<string>();
  if (topic.hero) keys.add(topic.hero.image);
  for (const section of topic.sections) {
    for (const block of section.blocks) {
      if (block.type === 'figure') keys.add(block.image);
    }
  }
  return keys;
}

function render(id: string): void {
  const topic = topicById(id);
  const index = TOPICS.findIndex((t) => t.id === topic.id);
  const next = TOPICS[index + 1];

  navEl.innerHTML = renderTopicNav(TOPICS, topic.id);
  tocEl.innerHTML = renderToc(topic);
  tocTitleEl.textContent = topic.sections.length ? '本篇目录' : '本篇状态';
  mainEl.innerHTML = renderTopic(topic, next);
  paintCredits(topic);
  mapMetaEl.textContent = topic.sections.length
    ? '示意坐标 · 误差约 ±5～15 公里 · 非测绘成果'
    : '本专题尚无点位';

  bindArticle(topic);
  window.scrollTo({ top: 0, behavior: 'auto' });

  const { points, link } = collectPoints(topic);
  if (topicMap) {
    topicMap.setPoints(points, { link });
  } else if (!mapWanted) {
    mapWanted = true;
    void TopicMap.create(mapEl, mapLabelEl)
      .then((m) => {
        topicMap = m;
        m.setPoints(points, { link });
        m.fit();
      })
      .catch((err) => {
        console.error(err);
        mapEl.classList.add('is-failed');
        mapEl.innerHTML = '<p>地形底图未能载入</p>';
      });
  }
}

/** 正文里的可点条目：纪录卡、会议条目 */
function bindArticle(topic: Topic): void {
  const items = mainEl.querySelectorAll<HTMLElement>('[data-point-id]');
  items.forEach((node) => {
    const pointId = node.dataset.pointId;
    if (!pointId) return;
    const focus = () => {
      mainEl.querySelectorAll('.is-focus').forEach((n) => n.classList.remove('is-focus'));
      node.classList.add('is-focus');
      topicMap?.focus(pointId);
    };
    node.addEventListener('click', (e) => {
      // 展开「口径与分歧」时不要把镜头抓走
      if ((e.target as HTMLElement).closest('summary')) return;
      focus();
    });
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        focus();
      }
    });
    node.addEventListener('mouseenter', () => {
      mapEl.parentElement?.classList.add('is-hover');
    });
    node.addEventListener('mouseleave', () => {
      mapEl.parentElement?.classList.remove('is-hover');
    });
  });

  // 目录跳转：不写 hash，避免与专题路由打架
  tocEl.querySelectorAll<HTMLAnchorElement>('a[data-target]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById(a.dataset.target ?? '');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  observeSections(topic);
}

let observer: IntersectionObserver | null = null;

function observeSections(topic: Topic): void {
  observer?.disconnect();
  if (!topic.sections.length) return;

  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const id = (visible.target as HTMLElement).dataset.section;
      tocEl.querySelectorAll('.tp-toc__link').forEach((link) => {
        link.classList.toggle('is-active', (link as HTMLElement).dataset.target === id);
      });
    },
    { rootMargin: '-88px 0px -62% 0px', threshold: [0.05, 0.3, 0.7] },
  );

  mainEl.querySelectorAll<HTMLElement>('[data-section]').forEach((s) => observer?.observe(s));
}

function currentTopicId(): string {
  const h = location.hash.replace(/^#/, '');
  return TOPICS.some((t) => t.id === h) ? h : TOPICS[0].id;
}

let allCredits: ImageCredit[] = [];

/** 出处清单跟着当前专题走：只列这一篇用到的图 */
function paintCredits(topic: Topic): void {
  if (!allCredits.length) return;
  const used = usedImageKeys(topic);
  const list = allCredits.filter((c) => used.has(c.key));
  creditEl.innerHTML = list.length ? renderCredits(list) : '<h4>图片出处与授权</h4><p>本篇暂无图片。</p>';
}

async function loadCredits(): Promise<void> {
  try {
    const res = await fetch(`${BASE}topics/credits.json`);
    if (!res.ok) throw new Error(String(res.status));
    allCredits = (await res.json()) as ImageCredit[];
    paintCredits(topicById(currentTopicId()));
  } catch (err) {
    console.warn('图片出处清单未载入', err);
    creditEl.innerHTML =
      '<h4>图片出处与授权</h4><p>清单未生成，请运行 <code>node scripts/prep-topic-images.mjs</code>。</p>';
  }
}

window.addEventListener('hashchange', () => {
  if (!TOPICS.some((t) => t.id === location.hash.replace(/^#/, ''))) return;
  render(currentTopicId());
});

render(currentTopicId());
void loadCredits();
