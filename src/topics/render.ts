/**
 * 专题页渲染：把内容模型拼成 HTML 字符串。
 *
 * 版式原则（与主图同一套语言）：
 * - 「被引用的文本」（标题、诗词、引文）用宋体；「产品在说话」（标签、说明、数字）用无衬线；
 * - 不确定的东西不藏起来：待考/存疑用金色徽章 + 灰卡，与主图节点同一套标记；
 * - 纪录卡与会议链是"可点的地图入口"，每一条都带着它在真实地理上的位置。
 */
import { KIND_TEXT, type Block, type ChainItem, type Confidence, type RecordItem, type Section, type Topic } from './data';

const BASE = import.meta.env.BASE_URL;

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 只支持 **加粗**：正文里的强调够用了，引入完整 Markdown 不值得 */
function inline(text: string): string {
  return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

function confBadge(c: Confidence): string {
  const text = KIND_TEXT[c];
  return text ? `<span class="tp-conf tp-conf--${c}">${text}</span>` : '';
}

function img(key: string, alt: string, sizes = '(max-width: 900px) 92vw, 760px'): string {
  return `<img src="${BASE}topics/${key}-1600.webp" srcset="${BASE}topics/${key}-900.webp 900w, ${BASE}topics/${key}-1600.webp 1600w" sizes="${sizes}" alt="${escapeHtml(
    alt,
  )}" loading="lazy" decoding="async" />`;
}

// ---------------------------------------------------------------- 各类区块

function renderRecords(items: RecordItem[]): string {
  return `<div class="tp-records">${items
    .map((r) => {
      const coords = r.coord ? ` data-coord="${r.coord[0]},${r.coord[1]}"` : '';
      return `
      <article class="tp-record tp-record--${r.confidence}" data-point-id="${r.id}"${coords} tabindex="0">
        <div class="tp-record__top">
          <span class="tp-record__label">${escapeHtml(r.label)}</span>
          ${confBadge(r.confidence)}
        </div>
        <div class="tp-record__value">${escapeHtml(r.value)}${
          r.unit ? `<em>${escapeHtml(r.unit)}</em>` : ''
        }</div>
        <h3 class="tp-record__holder">${escapeHtml(r.holder)}</h3>
        <p class="tp-record__summary">${inline(r.summary)}</p>
        ${r.place ? `<div class="tp-record__place">${escapeHtml(r.place)}</div>` : ''}
        ${
          r.dispute
            ? `<details class="tp-dispute"><summary>口径与分歧</summary><p>${inline(r.dispute)}</p></details>`
            : ''
        }
      </article>`;
    })
    .join('')}</div>`;
}

function renderChain(items: ChainItem[]): string {
  return `<ol class="tp-chain">${items
    .map((c) => {
      const d = c.date.split('-');
      return `
      <li class="tp-chain__item tp-record--${c.confidence}" data-point-id="${c.id}" data-coord="${c.coord[0]},${
        c.coord[1]
      }" tabindex="0">
        <div class="tp-chain__rail" aria-hidden="true"><span class="tp-chain__dot"></span></div>
        <div class="tp-chain__body">
          <div class="tp-chain__meta">
            <span class="tp-chain__date">${d[0]}.${d[1]}${d[2] ? `.${d[2]}` : ''}</span>
            <span class="tp-chain__place">${escapeHtml(c.place)}</span>
            ${confBadge(c.confidence)}
          </div>
          <h3 class="tp-chain__name">${escapeHtml(c.name)}</h3>
          <p class="tp-chain__decision">${inline(c.decision)}</p>
          <p class="tp-chain__cons">${inline(c.consequence)}</p>
          ${
            c.dispute
              ? `<details class="tp-dispute"><summary>口径与分歧</summary><p>${inline(c.dispute)}</p></details>`
              : ''
          }
        </div>
      </li>`;
    })
    .join('')}</ol>`;
}

function renderBlock(b: Block): string {
  switch (b.type) {
    case 'prose':
      return `<div class="tp-prose">${b.paragraphs.map((p) => `<p>${inline(p)}</p>`).join('')}</div>`;
    case 'records':
      return renderRecords(b.items);
    case 'chain':
      return renderChain(b.items);
    case 'figure':
      return `
        <figure class="tp-figure">
          <div class="tp-figure__frame">${img(b.image, b.caption)}</div>
          <figcaption>${escapeHtml(b.caption)}<em>${escapeHtml(b.credit)}</em></figcaption>
        </figure>`;
    case 'quote':
      return `
        <blockquote class="tp-quote">
          <div class="tp-quote__lines">${b.lines.map((l) => `<span>${escapeHtml(l)}</span>`).join('')}</div>
          <cite>${escapeHtml(b.cite)}</cite>
        </blockquote>`;
    case 'facts':
      return `
        <div class="tp-facts">
          ${b.title ? `<h3 class="tp-facts__title">${escapeHtml(b.title)}</h3>` : ''}
          <dl>
            ${b.rows
              .map(
                (r) => `
              <div class="tp-facts__row">
                <dt>${escapeHtml(r.label)}</dt>
                <dd>${inline(r.value)}${r.note ? `<span class="tp-facts__note">${escapeHtml(r.note)}</span>` : ''}</dd>
              </div>`,
              )
              .join('')}
          </dl>
        </div>`;
    case 'detail':
      return `
        <article class="tp-detail">
          ${b.tag ? `<span class="tp-detail__tag">${escapeHtml(b.tag)}</span>` : ''}
          <h3 class="tp-detail__title">${escapeHtml(b.title)}</h3>
          ${b.paragraphs.map((p) => `<p>${inline(p)}</p>`).join('')}
          ${
            b.source?.length
              ? `<div class="tp-detail__src">${b.source.map((s) => escapeHtml(s.title)).join(' · ')}</div>`
              : ''
          }
        </article>`;
    case 'dispute':
      return `<div class="tp-dispute tp-dispute--block"><p>${inline(b.text)}</p></div>`;
    case 'sources':
      return `
        <div class="tp-sources">
          <h4>出处</h4>
          <ul>
            ${b.items
              .map(
                (s) =>
                  `<li>${
                    s.url
                      ? `<a href="${escapeHtml(s.url)}" target="_blank" rel="noreferrer noopener">${escapeHtml(
                          s.title,
                        )}</a>`
                      : escapeHtml(s.title)
                  }${s.publisher ? `<em>${escapeHtml(s.publisher)}</em>` : ''}</li>`,
              )
              .join('')}
          </ul>
        </div>`;
    default:
      return '';
  }
}

function renderSection(s: Section, index: number): string {
  return `
    <section class="tp-section" id="${s.id}" data-section="${s.id}">
      <header class="tp-section__head">
        <div class="tp-kicker"><span class="tp-kicker__rule"></span>${escapeHtml(s.kicker)}${
          index >= 0 ? `<em>0${index + 1}</em>` : ''
        }</div>
        <h2 class="tp-section__title">${escapeHtml(s.title)}</h2>
        ${s.lead ? `<p class="tp-section__lead">${escapeHtml(s.lead)}</p>` : ''}
      </header>
      <div class="tp-section__body">${s.blocks.map(renderBlock).join('')}</div>
    </section>`;
}

// ---------------------------------------------------------------- 专题页

export function renderTopic(topic: Topic, nextTopic?: Topic): string {
  const heroBlock = topic.hero
    ? `<figure class="tp-hero">
        <div class="tp-hero__frame">${img(topic.hero.image, topic.hero.caption, '(max-width: 900px) 94vw, 900px')}</div>
        <figcaption>${escapeHtml(topic.hero.caption)}<em>${escapeHtml(topic.hero.credit)}</em></figcaption>
      </figure>`
    : '';

  const statsBlock = topic.stats.length
    ? `<dl class="tp-hero__stats">${topic.stats
        .map((s) => `<div><dt>${escapeHtml(s.label)}</dt><dd>${escapeHtml(s.value)}</dd></div>`)
        .join('')}</dl>`
    : '';

  const planBlock = topic.plan
    ? `<div class="tp-plan">
        <div class="tp-plan__tag">筹备中</div>
        <p class="tp-plan__note">${escapeHtml(topic.plan.note)}</p>
        <h3>拟定提纲</h3>
        <ol>${topic.plan.outline.map((o) => `<li>${inline(o)}</li>`).join('')}</ol>
      </div>`
    : '';

  const body = topic.sections.length
    ? topic.sections.map((s, i) => renderSection(s, i)).join('')
    : planBlock;

  const footer = nextTopic
    ? `<footer class="tp-foot">
        <span class="tp-foot__label">下一篇</span>
        <a class="tp-foot__next" href="#${nextTopic.id}">
          <strong>${escapeHtml(nextTopic.nav)}</strong>
          <em>${escapeHtml(nextTopic.navSub)}</em>
        </a>
        <a class="tp-foot__map" href="./index.html">在长征地图中查看 →</a>
      </footer>`
    : '';

  return `
    <header class="tp-hero-head">
      <div class="tp-hero-head__kicker">专题</div>
      <h1>${escapeHtml(topic.title)}</h1>
      <p class="tp-hero-head__dek">${escapeHtml(topic.dek)}</p>
      ${statsBlock}
    </header>
    ${heroBlock}
    ${body}
    ${footer}`;
}

export function renderToc(topic: Topic): string {
  if (!topic.sections.length) {
    return `<li class="tp-toc__item"><a href="#${topic.id}" class="tp-toc__link">筹备中</a></li>`;
  }
  return topic.sections
    .map(
      (s, i) => `
      <li class="tp-toc__item">
        <a class="tp-toc__link" href="#${s.id}" data-target="${s.id}">
          <span class="tp-toc__num">0${i + 1}</span>
          <span class="tp-toc__text">${escapeHtml(s.title)}</span>
          <span class="tp-toc__kicker">${escapeHtml(s.kicker)}</span>
        </a>
      </li>`,
    )
    .join('');
}

export function renderTopicNav(topics: Topic[], activeId: string): string {
  return topics
    .map(
      (t) => `
      <a class="tp-nav__item ${t.id === activeId ? 'is-active' : ''}" href="#${t.id}" data-topic="${t.id}">
        <span class="tp-nav__name">${escapeHtml(t.nav)}</span>
        <span class="tp-nav__sub">${escapeHtml(t.navSub)}</span>
      </a>`,
    )
    .join('');
}

/** 页脚图片出处：由 public/topics/credits.json 驱动，避免署名散落在代码里 */
export interface ImageCredit {
  key: string;
  caption: string;
  title: string;
  license: string;
  licenseUrl: string;
  credit: string;
}

export function renderCredits(credits: ImageCredit[]): string {
  const used = credits.filter((c) => c.key);
  return `
    <h4>图片出处与授权</h4>
    <p class="tp-credits__lead">
      本页图片均来自 Wikimedia Commons 的公开授权作品，经本项目统一处理（去色、双色调映射、暗角与颗粒）以匹配沙盘墨色；
      处理后的图像为演绎作品，沿用原作品许可。
    </p>
    <ul>
      ${used
        .map(
          (c) => `<li>
            <b>${escapeHtml(c.caption)}</b>
            <span>${escapeHtml(c.title)} · ${escapeHtml(c.credit)} ·</span>
            <a href="${escapeHtml(c.licenseUrl)}" target="_blank" rel="noreferrer noopener">${escapeHtml(
              c.license,
            )}</a>
          </li>`,
        )
        .join('')}
    </ul>`;
}
