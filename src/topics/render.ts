/**
 * 六维叙事导播台纯函数视图渲染器：
 * - 严格遵守零内联裸色值、零机械编号（01/02/03）、零间隔号堆砌规则
 * - 六维专属结构化微挂件：态势对撞尺 / 时刻节点轨 / 原件封签条 / 在场人物篆章谱 / 实绘地形剖面 / 双源对冲条
 */
import { DIM_META, FOLIO_MARKS, KIND_TEXT } from './data';
import type {
  Confidence,
  DimMeta,
  ImageCredit,
  StudioSlice,
  TopicBranch,
  TopicScene,
  VisualSpec,
} from './types';

export function esc(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function inlineMd(text: string): string {
  return esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

export function confBadge(c?: Confidence): string {
  if (!c || c === 'high') return '';
  const text = KIND_TEXT[c];
  const cls = c === 'disputed' ? 'tp-conf tp-conf--disputed' : 'tp-conf';
  return `<span class="${cls}">${esc(text)}</span>`;
}

export function renderElevSvgHtml(rProg: number): string {
  const clamped = Math.max(0, Math.min(1, rProg));
  const cx = (10 + clamped * 206).toFixed(1);
  return (
    '<path d="M10,35 L38,36 L72,28 L106,31 L140,10 L172,15 L198,21 L216,26 L216,38 L10,38 Z" class="tp-svg-elev-area" />' +
    '<path d="M10,35 L38,36 L72,28 L106,31 L140,10 L172,15 L198,21 L216,26" class="tp-svg-elev-line" />' +
    `<line x1="${cx}" y1="4" x2="${cx}" y2="38" class="tp-svg-elev-cursor" />` +
    `<circle cx="${cx}" cy="20" r="3.8" class="tp-svg-elev-dot" />` +
    '<text x="8" y="13" class="tp-svg-label">瑞金</text>' +
    '<text x="112" y="12" class="tp-svg-label">雪山草地</text>' +
    '<text x="190" y="13" class="tp-svg-label">陕北</text>'
  );
}

function renderGeoMicroSvg(sceneId: string, shortTitle: string, vis: Extract<VisualSpec, { kind: 'geo' }>): string {
  const xs = [12, 62, 112, 162, 212, 262];
  const ys = vis.pts.map((y) => Math.round(y * 0.64 + 10));
  const pts = ys.map((y, idx) => `${xs[idx]},${y}`);
  const poly = `M${pts.join(' L')}`;
  const area = `${poly} L262,64 L12,64 Z`;
  const focusIdx = Math.max(0, Math.min(5, vis.focusIdx ?? 2));
  const fx = xs[focusIdx];
  const fy = ys[focusIdx];
  const uid = `tp-spgeo-${esc(sceneId)}`;

  return (
    `<svg viewBox="0 0 274 68" role="img" aria-labelledby="${uid}-t ${uid}-d">` +
    `<title id="${uid}-t">${esc(shortTitle)}地形横截面</title>` +
    `<desc id="${uid}-d">${esc(vis.labels.join('至'))}的高程起伏示意</desc>` +
    `<path d="${area}" class="tp-svg-geo-area" />` +
    `<path d="${poly}" class="tp-svg-geo-line" />` +
    `<circle cx="${fx}" cy="${fy}" r="4.2" class="tp-svg-elev-dot" />` +
    `<text x="10" y="15" class="tp-svg-label">${esc(vis.labels[0])}</text>` +
    `<text x="156" y="15" class="tp-svg-label tp-svg-label--gold">${esc(vis.labels[2])}</text>` +
    '</svg>'
  );
}

export function renderVisualWidget(scene: TopicScene, vis: VisualSpec): string {
  switch (vis.kind) {
    case 'scale':
      return (
        '<div class="tp-vis-scale">' +
        '<div class="tp-vis-scale__row">' +
        `<span><strong>${esc(vis.leftVal)}</strong>${esc(vis.leftLabel)}</span>` +
        `<span>${esc(vis.rightLabel)}<em>${esc(vis.rightVal)}</em></span>` +
        '</div>' +
        `<div class="tp-vis-scale__track"><b style="width:${vis.ratioLeft}%"></b><i></i></div>` +
        '</div>'
      );

    case 'rail':
      return (
        '<div class="tp-vis-rail">' +
        vis.nodes
          .map(
            (st, si) =>
              `<button type="button" class="tp-vis-rail__node${si === vis.activeIdx ? ' is-on' : ''}" data-jump-slice="${si}">` +
              `<span class="tp-vis-rail__dot" aria-hidden="true"></span><span class="num">${esc(st)}</span></button>`,
          )
          .join('') +
        '</div>'
      );

    case 'doc':
      return (
        '<div class="tp-vis-doc">' +
        `<span>${esc(vis.badge)}</span>` +
        `<span>${esc(vis.takeaway)}</span>` +
        '</div>'
      );

    case 'person':
      return (
        '<div class="tp-vis-person">' +
        '<div class="tp-vis-person__id">' +
        `<span class="tp-vis-person__seal" aria-hidden="true">${esc(vis.seal)}</span>` +
        `<div><div class="tp-vis-person__role">${esc(vis.role)}</div>` +
        `<div class="tp-vis-person__count">${esc(vis.count)}</div></div>` +
        '</div>' +
        '<div class="tp-vis-person__peers">' +
        vis.peers
          .map(
            (pName, pi) =>
              `<button type="button" class="tp-vis-person__peer${pi === vis.activeIdx ? ' is-me' : ''}" data-jump-slice="${pi}">${esc(pName)}</button>`,
          )
          .join('') +
        '</div>' +
        '</div>'
      );

    case 'geo':
      return (
        '<div class="tp-vis-geo">' +
        renderGeoMicroSvg(scene.id, scene.shortTitle, vis) +
        '<div class="tp-vis-geo__meta">' +
        `<span class="tp-vis-geo__danger">${esc(vis.danger)}</span>` +
        `<span class="tp-vis-geo__escape">${esc(vis.escape)}</span>` +
        '</div>' +
        '</div>'
      );

    case 'duel':
      return (
        '<div class="tp-vis-duel">' +
        `<b>${esc(vis.leftSource)}</b>` +
        `<span>${esc(vis.statusLabel ?? '多源并存对勘')}</span>` +
        `<em>${esc(vis.rightSource)}</em>` +
        '</div>'
      );
  }
}

export function renderMethodPopoverHtml(noteText: string): string {
  if (!noteText) return '';
  return (
    '<div class="tp-method-wrap" id="tp-method-wrap">' +
    '<button type="button" class="tp-method-btn" id="tp-method-btn" aria-expanded="false">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8h.01"></path></svg>' +
    '<span>史料口径</span></button>' +
    `<div class="tp-method-pop" role="region" aria-label="本维编纂与考据口径">${inlineMd(noteText)}</div>` +
    '</div>'
  );
}

export function renderBandHtml(scene: TopicScene, activeDimIdx: number): string {
  return DIM_META.map((m, i) => {
    const on = i === activeDimIdx;
    const ask = scene.dims[m.key]?.question || m.name;
    return (
      `<button type="button" class="tp-lens${on ? ' is-active' : ''}" style="--accent:${m.accentVar}" role="tab" aria-selected="${on}" data-di="${i}">` +
      '<span class="tp-lens__dot" aria-hidden="true"></span>' +
      `<span class="tp-lens__name">${m.idx} ${esc(m.name)}</span>` +
      `<span class="tp-lens__ask">${esc(ask)}</span>` +
      '<span class="tp-lens__bar"><i></i></span>' +
      '</button>'
    );
  }).join('');
}

export function renderSpotlightHtml(
  scene: TopicScene,
  slice: StudioSlice,
  sliceIdx: number,
  totalSlices: number,
  pinned: boolean,
): string {
  const folio = FOLIO_MARKS[sliceIdx] ?? '甲';
  const tierCls = scene.depthTier === 'flagship' ? 'tp-tier-pill tp-tier-pill--flagship' : 'tp-tier-pill';

  return (
    '<header class="tp-spot__head">' +
    '<div class="tp-spot__tag-group">' +
    `<span class="tp-spot__pill">${folio}帧｜${esc(slice.tag)}</span>` +
    `<span class="tp-spot__context">第${esc(scene.code)}幕｜${esc(scene.shortTitle)}</span>` +
    `<span class="${tierCls}">${esc(scene.depthBadge)}</span>` +
    '</div>' +
    '<div class="tp-spot__status">' +
    confBadge(slice.conf) +
    (pinned ? '<span class="tp-pin-badge">已定格</span>' : '') +
    `<span>帧 ${sliceIdx + 1} / ${totalSlices}</span>` +
    '</div>' +
    '</header>' +
    `<div class="tp-spot__visual">${renderVisualWidget(scene, slice.visual)}</div>` +
    '<div class="tp-spot__body">' +
    `<blockquote class="tp-spot__quote">${esc(slice.quote)}</blockquote>` +
    `<p class="tp-spot__prose">${inlineMd(slice.prose)}</p>` +
    '</div>' +
    '<footer class="tp-spot__foot">' +
    `<span class="tp-spot__src">${esc(slice.src)}</span>` +
    `<span class="num">${esc(scene.place)}｜${esc(scene.date)}</span>` +
    '</footer>'
  );
}

export function renderDeckHtml(
  scene: TopicScene,
  meta: DimMeta,
  slices: StudioSlice[],
  activeSliceIdx: number,
  nextDimIdx: number,
): string {
  const nextMeta = DIM_META[nextDimIdx];
  const nextAsk = scene.dims[nextMeta.key]?.question || nextMeta.name;

  const sliceButtons = slices
    .map((s, i) => {
      const cur = i === activeSliceIdx;
      const folio = FOLIO_MARKS[i] ?? '甲';
      return (
        `<button type="button" class="tp-slice${cur ? ' is-current' : ''}" role="tab" aria-selected="${cur}" data-sli="${i}">` +
        `<span class="tp-slice__folio" aria-hidden="true">${folio}</span>` +
        '<span class="tp-slice__main">' +
        `<span class="tp-slice__top"><span class="tp-slice__tag">${esc(s.tag)}</span><span class="tp-slice__hint">${esc(s.hint)}</span></span>` +
        `<span class="tp-slice__title">${esc(s.title)}</span>` +
        '</span>' +
        '<span class="tp-slice__prog"><i></i></span>' +
        '</button>'
      );
    })
    .join('');

  return (
    '<article class="tp-spotlight" id="tp-spotlight"></article>' +
    '<aside class="tp-reel" aria-label="本维证物切片目录">' +
    `<div class="tp-reel__head"><strong>${esc(meta.name)}切片</strong><span class="num">共 ${slices.length} 帧</span></div>` +
    `<div class="tp-slices" role="tablist" aria-label="证物帧">${sliceButtons}</div>` +
    `<button type="button" class="tp-next-hook pressable" data-next-dim="${nextDimIdx}">` +
    `<span class="tp-next-hook__txt"><b>下一问｜${esc(nextMeta.name)}</b>${esc(nextAsk)}</span>` +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>' +
    '</button>' +
    '</aside>'
  );
}

export function renderMatrixModalHtml(
  branch: TopicBranch,
  activeSceneIdx: number,
  activeDimIdx: number,
): string {
  const rows = branch.scenes
    .map((s, si) => {
      const cells = DIM_META.map((m, di) => {
        const cur = si === activeSceneIdx && di === activeDimIdx;
        const q = s.dims[m.key]?.question || m.name;
        const count = s.dims[m.key]?.slices.length ?? 0;
        return (
          `<td class="${cur ? 'is-current' : ''}">` +
          `<button type="button" data-ms="${si}" data-md="${di}">` +
          `<span>${esc(q)}</span><em class="num">${count} 帧</em>` +
          '</button></td>'
        );
      }).join('');
      const flagMark = s.depthTier === 'flagship' ? '<i>精研示范</i>' : '';
      return `<tr><th scope="row">第${esc(s.code)}幕${flagMark}<br />${esc(s.shortTitle)}</th>${cells}</tr>`;
    })
    .join('');

  return (
    '<div class="tp-modal__container">' +
    `<div class="tp-modal__head"><h3>${esc(branch.title)}｜六维追问矩阵总览</h3>` +
    '<button type="button" class="tp-btn tp-btn--red pressable" id="tp-close-matrix">关闭矩阵</button></div>' +
    '<p class="tp-modal__lead">每一格对应一幕中的一个核心追问与证物帧数，点击任意问题直达聚光证物舱。</p>' +
    '<table class="tp-matrix"><thead><tr><th scope="col">幕次</th>' +
    DIM_META.map((m) => `<th scope="col">${m.idx} ${esc(m.name)}<span>${esc(m.shortTag)}</span></th>`).join('') +
    `</tr></thead><tbody>${rows}</tbody></table></div>`
  );
}

export function renderArchiveModalHtml(branch: TopicBranch, credits: ImageCredit[]): string {
  const usedPhotoKeys = new Set<string>();
  for (const s of branch.scenes) {
    usedPhotoKeys.add(s.photo);
    for (const m of DIM_META) {
      for (const sl of s.dims[m.key].slices) {
        if (sl.photoOverride) usedPhotoKeys.add(sl.photoOverride);
      }
    }
  }

  const branchCredits = credits.filter((c) => usedPhotoKeys.has(c.key));
  const cards = branch.archiveEntries
    .map(
      (a) =>
        '<div class="tp-archive-card">' +
        `<div class="tp-archive-card__head"><strong>${esc(a.title)}</strong>${confBadge(a.conf)}</div>` +
        `<p>${inlineMd(a.summary)}</p>` +
        `<div class="tp-archive-card__src">${esc(a.category)}｜${esc(a.source)}</div>` +
        '</div>',
    )
    .join('');

  const bibList = branch.bibliography
    .map((b) => {
      const titleHtml = b.url
        ? `<a href="${esc(b.url)}" target="${b.url.startsWith('http') ? '_blank' : '_self'}" rel="noreferrer noopener">${esc(b.title)}</a>`
        : esc(b.title);
      return `<li>${titleHtml}<span>｜${esc(b.publisher)}</span></li>`;
    })
    .join('');

  const creditList = branchCredits
    .map(
      (c) =>
        `<li>${esc(c.caption)}（${esc(c.credit)}，<a href="${esc(c.licenseUrl)}" target="_blank" rel="noreferrer noopener">${esc(c.license)}</a>）</li>`,
    )
    .join('');

  return (
    '<div class="tp-modal__container tp-modal__container--narrow">' +
    `<div class="tp-modal__head"><h3>${esc(branch.title)}｜史料卷宗与影像授权</h3>` +
    '<button type="button" class="tp-btn tp-btn--red pressable" id="tp-close-archive">关闭卷宗</button></div>' +
    `<p class="tp-modal__lead">${esc(branch.subtitle)}。凡存在多源记述差异处，均保留甲乙口径并标明置信度。</p>` +
    `<div class="tp-archive-grid">${cards}</div>` +
    '<div class="tp-archive-card tp-archive-card--full">' +
    '<strong>主要档案与研究文献</strong>' +
    `<ul class="tp-archive-list">${bibList}</ul>` +
    '</div>' +
    '<div class="tp-archive-card tp-archive-card--full">' +
    '<strong>本分支历史影像出处与开放许可（统一经冷灰蓝双色调与沙盘颗粒融合处理）</strong>' +
    `<ul class="tp-archive-list">${creditList || '<li>正在载入影像授权清单…</li>'}</ul>` +
    '</div></div>'
  );
}
