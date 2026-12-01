/**
 * 专题图片预处理：把公开授权照片处理成与「深色地形沙盘」同一套墨色。
 *
 * 处理链（每一步都是为了"不突兀"）：
 *   1. 统一裁切成 16:10，焦点用 attention（人像/建筑落在视觉中心）；
 *   2. 去色后压对比：阴影压到近黑，高光抬到冷灰白 —— 和地形晕渲的明度区间对齐；
 *   3. 双色调映射（tint）：整幅片子统一到项目的冷灰蓝墨色，不再有原始色相的暖调跳出来；
 *   4. 红色晕染：极低浓度的正红径向叠加，呼应主路线色，让图片"属于这张图"；
 *   5. 暗角（multiply 黑）与颗粒（overlay 噪点）：接住沙盘的颗粒质感；
 *   6. 输出 webp ×2 尺寸，边缘渐隐交给 CSS mask，文件本身不留硬边。
 *
 * 用法：node scripts/prep-topic-images.mjs
 * 依赖：sharp（devDependency）；下载走本机代理（若在监听）。
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomFillSync } from 'node:crypto';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RAW_DIR = resolve(root, 'scripts/_raw/topic-images');
const OUT_DIR = resolve(root, 'public/topics');
const PROXY = 'http://127.0.0.1:25378';

/**
 * 素材清单。license/credit 会写进 public/topics/credits.json，
 * 页面底部「图片出处」直接读它，避免署名与许可证散落在代码里。
 */
const MANIFEST = [
  {
    key: 'zunyi-site',
    title: 'File:Zunyi Conference Site.jpg',
    caption: '遵义会议会址（遵义老城子尹路，原黔军柏辉章公馆）',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    credit: 'Wikimedia Commons',
    focus: 'attention',
  },
  {
    key: 'zunyi-hall',
    title: 'File:Photograph of Otto Braun (Li De)\'s Quarters in the Zunyi Conference Museum.jpg',
    caption: '会址内景一角（今遵义会议纪念馆陈列）',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    credit: 'Wikimedia Commons',
    focus: 'attention',
  },
  {
    key: 'liping-hall',
    title: 'File:Liping Conference Memorial Hall.jpg',
    caption: '黎平会议纪念馆（贵州黎平）',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    credit: 'Rutger van der Maar / Wikimedia Commons',
    focus: 'attention',
  },
  {
    key: 'mao-1936',
    title: 'File:1967-10 红军时期的毛泽东.jpg',
    caption: '红军时期的毛泽东，埃德加·斯诺 1936 年摄于陕北保安',
    license: 'Public domain',
    licenseUrl: 'https://commons.wikimedia.org/wiki/File:1967-10_红军时期的毛泽东.jpg',
    credit: 'Edgar Snow（公有领域）',
    focus: 'attention',
  },
  {
    key: 'jiajin-shan',
    title: 'File:夹金山牦牛 - panoramio.jpg',
    caption: '夹金山（四川宝兴与小金之间，中央红军翻越的第一座大雪山）',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    credit: 'Leeshan Chung / Wikimedia Commons',
    focus: 'attention',
  },
  {
    key: 'luding-bridge',
    title: 'File:Luding bridge.jpg',
    caption: '泸定桥（四川泸定，大渡河铁索桥）',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    credit: 'Rolf Mueller / Wikimedia Commons',
    focus: 'attention',
  },
  {
    key: 'grassland',
    title: 'File:热尔大坝草原Rerdaba grassland - panoramio.jpg',
    caption: '热尔大坝草原（若尔盖—松潘间的沼泽草地）',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    credit: 'landagent / Wikimedia Commons',
    focus: 'attention',
  },
  {
    key: 'zhou-doc-bag',
    title: 'File:周恩来长征文件包.jpg',
    caption: '周恩来长征期间使用的文件包（中国国家博物馆藏一级文物，随军携存政治局决议与作战电稿）',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    credit: 'Huanokinhejo / Wikimedia Commons',
    focus: 'attention',
  },
  {
    key: 'zhou-enlai',
    title: 'File:國共內戰時期周恩來.jpg',
    caption: '革命战争时期的周恩来（黎平会议与猴场跨年会议主持人）',
    license: 'Public domain',
    licenseUrl: 'https://commons.wikimedia.org/wiki/File:%E5%9C%8B%E5%85%B1%E5%85%A7%E6%88%B0%E6%99%82%E6%9C%9F%E5%91%A8%E6%81%A9%E4%BE%86.jpg',
    credit: 'Wikimedia Commons（公有领域）',
    focus: 'attention',
    rawOriginal: true,
  },
  {
    key: 'zhang-revolver',
    title: 'File:张云逸长征转轮手枪.jpg',
    caption: '中革军委副参谋长张云逸长征时佩用的转轮手枪（1935 年 1 月 3 日赴江界河渡口督架竹排浮桥）',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    credit: 'Huanokinhejo / Wikimedia Commons',
    focus: 'attention',
  },
  {
    key: 'zunyi-enlist-1935',
    title: 'File:1935遵义号召群众参军.jpg',
    caption: '1935 年 1 月红军突破乌江进占遵义后印发的号召群众参加红军布告（中国国家博物馆藏）',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    credit: 'Huanokinhejo / Wikimedia Commons',
    focus: 'attention',
  },
];

function proxyAlive() {
  try {
    const out = execFileSync(
      'powershell',
      [
        '-NoProfile',
        '-Command',
        'if (Test-NetConnection 127.0.0.1 -Port 25378 -InformationLevel Quiet -WarningAction SilentlyContinue) { "1" } else { "0" }',
      ],
      { encoding: 'utf8' },
    );
    return out.trim() === '1';
  } catch {
    return false;
  }
}

function download(item, useProxy) {
  const dest = resolve(RAW_DIR, `${item.key}.jpg`);
  if (existsSync(dest)) return dest;
  mkdirSync(RAW_DIR, { recursive: true });
  const encoded = encodeURIComponent(item.title);
  const query = item.rawOriginal ? '' : '?width=2400';
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encoded}${query}`;
  const args = ['-sSL', '--max-time', '120', '-A', 'LongMarchMap/0.1 (topic images)', '-o', dest];
  if (useProxy) args.push('-x', PROXY);
  args.push(url);
  execFileSync('curl.exe', args, { stdio: 'inherit' });
  if (!existsSync(dest)) throw new Error(`下载失败：${item.title}`);
  return dest;
}

/** 颗粒层：单通道随机噪声，alpha 很低，叠加后只留沙盘的"沙" */
function grainPng(width, height, alpha = 16) {
  const px = Buffer.alloc(width * height * 4);
  randomFillSync(px);
  for (let i = 0; i < px.length; i += 4) px[i + 3] = alpha;
  return sharp(px, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

/** 暗角：中心透明、四角压黑的径向遮罩，用 multiply 合上 */
function vignetteSvg(width, height) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
    `<defs><radialGradient id="v" cx="50%" cy="46%" r="76%">` +
    `<stop offset="52%" stop-color="#ffffff" stop-opacity="1"/>` +
    `<stop offset="100%" stop-color="#000000" stop-opacity="1"/>` +
    `</radialGradient></defs>` +
    `<rect width="100%" height="100%" fill="url(#v)"/></svg>`,
  );
}

/** 红色晕染：右下角极淡的正红，让照片和主路线同温 */
function redWashSvg(width, height) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
    `<defs><radialGradient id="r" cx="74%" cy="78%" r="62%">` +
    `<stop offset="0%" stop-color="#e0443e" stop-opacity="0.30"/>` +
    `<stop offset="60%" stop-color="#e0443e" stop-opacity="0.06"/>` +
    `<stop offset="100%" stop-color="#e0443e" stop-opacity="0"/>` +
    `</radialGradient></defs>` +
    `<rect width="100%" height="100%" fill="url(#r)"/></svg>`,
  );
}

async function treat(srcPath, item, width) {
  const height = Math.round(width / 1.6);
  const neutral = await sharp(srcPath)
    .resize({ width, height, fit: 'cover', position: item.focus ?? 'attention' })
    .grayscale()
    // 压对比：19 是黑点、1.16 是斜率，让阴影落进 #080b10 的区间
    .linear(1.16, -19)
    .toBuffer();

  // 双色调：冷灰蓝墨色（与 --ink-mid #b3c3d4 同族，略偏青）
  const tinted = await sharp(neutral).tint({ r: 0x9a, g: 0xb1, b: 0xc6 }).toBuffer();

  const composed = await sharp(tinted)
    .composite([
      { input: redWashSvg(width, height), blend: 'soft-light' },
      { input: vignetteSvg(width, height), blend: 'multiply' },
      { input: await grainPng(width, height), blend: 'overlay' },
    ])
    .webp({ quality: 82, effort: 5 })
    .toBuffer();

  return composed;
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const useProxy = proxyAlive();
  console.log(useProxy ? '[i] 下载走本机代理 127.0.0.1:25378' : '[i] 代理未监听，直连下载');

  const credits = [];
  for (const item of MANIFEST) {
    const src = download(item, useProxy);
    process.stdout.write(`[+] ${item.key} … `);

    const big = await treat(src, item, 1600);
    writeFileSync(resolve(OUT_DIR, `${item.key}-1600.webp`), big);
    const small = await treat(src, item, 900);
    writeFileSync(resolve(OUT_DIR, `${item.key}-900.webp`), small);

    credits.push({
      key: item.key,
      caption: item.caption,
      title: item.title.replace(/^File:/, ''),
      license: item.license,
      licenseUrl: item.licenseUrl,
      credit: item.credit,
      files: [`/topics/${item.key}-1600.webp`, `/topics/${item.key}-900.webp`],
    });
    console.log('ok');
  }

  writeFileSync(resolve(OUT_DIR, 'credits.json'), JSON.stringify(credits, null, 2) + '\n', 'utf8');
  console.log(`[✓] 共处理 ${credits.length} 张，清单写入 public/topics/credits.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
