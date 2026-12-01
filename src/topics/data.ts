import { jinshaDadu, jinshaDaduHydrography } from '../data/situations/jinsha-dadu';
import { chishuiHydrography, siduChishui } from '../data/situations/sidu-chishui';
import { xiangjiang, xiangjiangHydrography } from '../data/situations/xiangjiang';
import { LIPING_HOUCHANG_SCENE } from './flagshipLipingHouchang';
import type {
  ArchiveEntry,
  Confidence,
  DimKey,
  DimMeta,
  KeyNodeSpec,
  LonLat,
  PlotGraphic,
  StudioSlice,
  TopicBranch,
  TopicId,
  TopicScene,
  VisualSpec,
} from './types';

export const TOPIC_ORDER: TopicId[] = ['meetings', 'people', 'literature', 'battles'];

export const FOLIO_MARKS = ['甲', '乙', '丙', '丁', '戊', '己'] as const;

export const KIND_TEXT: Record<Confidence, string> = {
  high: '',
  medium: '待考',
  disputed: '存疑',
};

export const DIM_META: DimMeta[] = [
  {
    key: 'background',
    idx: 'Ⅰ',
    name: '背景梳理',
    shortTag: '困局底牌',
    accentVar: 'var(--dim-1)',
    lead: '把当时的兵力、敌情与决策约束摊在桌面上，先看清牌面再看打法',
    anim: [0.0, 0.56],
    mix: { arrow: 0.48, defense: 1, assemble: 1, clash: 0.35, hydro: 0.85 },
  },
  {
    key: 'event',
    idx: 'Ⅱ',
    name: '事件还原',
    shortTag: '时刻推演',
    accentVar: 'var(--dim-2)',
    lead: '按日期与时刻复原每一次改向、每一处交火，交代行军后果',
    anim: [0.22, 1.0],
    mix: { arrow: 1, defense: 1, assemble: 0.65, clash: 1, hydro: 0.95 },
  },
  {
    key: 'detail',
    idx: 'Ⅲ',
    name: '细节解析',
    shortTag: '原件证物',
    accentVar: 'var(--dim-3)',
    lead: '把被宏大叙事抹平的原件字句与现场物证逐条放到聚光灯下',
    anim: [0.42, 1.0],
    mix: { arrow: 0.42, defense: 0.62, assemble: 0.55, clash: 1, hydro: 0.85 },
  },
  {
    key: 'figures',
    idx: 'Ⅳ',
    name: '人物群像',
    shortTag: '在场角色',
    accentVar: 'var(--dim-4)',
    lead: '决定是具体的人在屋檐下与渡口边做出的：谁在场、多大年纪、持何立场',
    anim: [0.18, 0.78],
    mix: { arrow: 0.38, defense: 0.52, assemble: 0.72, clash: 0.88, hydro: 0.8 },
  },
  {
    key: 'terrain',
    idx: 'Ⅴ',
    name: '地理与后勤',
    shortTag: '山河约束',
    accentVar: 'var(--dim-5)',
    lead: '海拔、流速、气温、口粮与编制轻重，是决议之外的第二重硬约束',
    anim: [0.08, 0.52],
    mix: { arrow: 0.42, defense: 0.45, assemble: 0.85, clash: 0.45, hydro: 1 },
  },
  {
    key: 'dispute',
    idx: 'Ⅵ',
    name: '史料分歧',
    shortTag: '多源互证',
    accentVar: 'var(--dim-6)',
    lead: '有争议就摆出甲乙原貌与分歧成因，不替历史强造孤立单点答案',
    anim: [0.15, 0.68],
    mix: { arrow: 0.38, defense: 0.92, assemble: 0.5, clash: 0.55, hydro: 0.85 },
  },
];

export const KEY_NODES: KeyNodeSpec[] = [
  { id: 'kn-yudu', label: '于都出发', date: '34.10', coord: [115.41, 25.95], prog: 0.03, elev: 150 },
  { id: 'kn-xiangjiang', label: '血战湘江', date: '34.11', coord: [110.62, 25.83], prog: 0.14, elev: 190 },
  { id: 'kn-liping', label: '黎平·乌江', date: '34.12', coord: [107.47, 27.07], prog: 0.24, elev: 880 },
  { id: 'kn-zunyi', label: '遵义·赤水', date: '35.01', coord: [106.93, 27.70], prog: 0.38, elev: 865 },
  { id: 'kn-jiajin', label: '夹金山', date: '35.06', coord: [102.72, 30.85], prog: 0.72, elev: 4114 },
  { id: 'kn-caodi', label: '松潘草地', date: '35.08', coord: [102.90, 33.05], prog: 0.84, elev: 3520 },
  { id: 'kn-wuqi', label: '陕北吴起镇', date: '35.10', coord: [108.18, 36.93], prog: 0.97, elev: 1340 },
];

/* ------------------------------------------------------------------
   基线联通场景快速构建器：让其余 11 幕与旗舰示范幕共享同一套结构化微挂件
   ------------------------------------------------------------------ */

interface CompactSceneInput {
  id: string;
  code: string;
  shortTitle: string;
  fullTitle: string;
  date: string;
  place: string;
  elev: number;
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
  questions: Record<DimKey, string>;
  scale: { leftLabel: string; leftVal: string; rightLabel: string; rightVal: string; ratioLeft: number; tag: string };
  background: {
    verdict: string;
    prose: string;
    callout: string;
    ledger: [string, string, string][];
    note: string;
  };
  event: {
    steps: [string, string, string][];
    effect: string;
    note: string;
  };
  detail: {
    badge: string;
    takeaway: string;
    quote: string;
    source: string;
    context: string;
    items: [string, string, string][];
    conf?: Confidence;
    note: string;
  };
  figures: {
    lead: string;
    count: string;
    list: [string, string, string, string][];
    note: string;
  };
  terrain: {
    lead: string;
    pts: [number, number, number, number, number, number];
    labels: [string, string, string];
    danger: string;
    escape: string;
    metrics: [string, string, string, string][];
    note: string;
  };
  dispute: {
    lead: string;
    topic: string;
    leftName: string;
    leftText: string;
    rightName: string;
    rightText: string;
    verdict: string;
    conf: Confidence;
    note: string;
  };
}

function buildOutlineScene(inp: CompactSceneInput): TopicScene {
  const scaleVis: VisualSpec = {
    kind: 'scale',
    leftLabel: inp.scale.leftLabel,
    leftVal: inp.scale.leftVal,
    rightLabel: inp.scale.rightLabel,
    rightVal: inp.scale.rightVal,
    ratioLeft: inp.scale.ratioLeft,
  };

  const bgSlices: StudioSlice[] = [
    {
      tag: '核心底牌',
      hint: `${inp.scale.leftVal} vs ${inp.scale.rightVal}`,
      title: inp.scale.tag,
      visual: scaleVis,
      quote: inp.background.verdict,
      prose: inp.background.prose,
      src: inp.scale.tag,
      conf: 'high',
    },
    ...inp.background.ledger.map(([k, v, desc]) => ({
      tag: `参数｜${k}`,
      hint: v,
      title: `${k}：${v}`,
      visual: scaleVis,
      quote: `${v} —— ${desc}`,
      prose: `**当场约束**：${inp.background.callout}`,
      src: `第${inp.code}幕｜困局参数核校`,
      conf: 'high' as Confidence,
    })),
  ];

  const stepLabels = inp.event.steps.map(([t]) => t);
  const eventSlices: StudioSlice[] = inp.event.steps.map(([t, act, eff], idx) => ({
    tag: `时刻｜${t}`,
    hint: `第 ${idx + 1} 步推演`,
    title: act,
    visual: { kind: 'rail', nodes: stepLabels, activeIdx: idx },
    quote: `${t}：${act}`,
    prose: `${eff}。**连锁后果**：${inp.event.effect}。`,
    src: inp.shortTitle,
    conf: 'high',
  }));

  const detailSlices: StudioSlice[] = [
    {
      tag: '一号原件',
      hint: '核心文字证据',
      title: inp.detail.items[0]?.[0] ?? inp.detail.badge,
      visual: { kind: 'doc', badge: inp.detail.badge, takeaway: inp.detail.takeaway },
      quote: inp.detail.quote,
      prose: `**${inp.detail.items[0]?.[0] ?? '要义'}**：${inp.detail.items[0]?.[1] ?? inp.detail.context}`,
      src: inp.detail.source,
      conf: inp.detail.conf ?? 'high',
    },
    ...inp.detail.items.slice(1).map(([title, body, src], i) => ({
      tag: i === 0 ? '深层逻辑' : '现场互证',
      hint: src,
      title,
      visual: { kind: 'doc' as const, badge: src, takeaway: inp.detail.takeaway },
      quote: title,
      prose: `${body} ${i === 0 ? inp.detail.context : ''}`.trim(),
      src: `依据：${src}`,
      conf: 'high' as Confidence,
    })),
  ];

  const peerNames = inp.figures.list.map(([, n]) => n);
  const figureSlices: StudioSlice[] = inp.figures.list.map(([seal, name, role, act], idx) => {
    const others = inp.figures.list
      .filter((_, pi) => pi !== idx)
      .slice(0, 2)
      .map(([, n, , a]) => `${n}（${a}）`)
      .join('；');
    return {
      tag: '在场人物',
      hint: role.split('｜')[0] ?? role,
      title: `${name}｜${role}`,
      visual: {
        kind: 'person',
        seal,
        role,
        count: inp.figures.count,
        peers: peerNames,
        activeIdx: idx,
      },
      quote: `${name}：${act}`,
      prose: `${inp.figures.lead}${others ? ` **同席对位**：${others}。` : ''}`,
      src: '人物生卒与当场职责核校',
      conf: 'high',
    };
  });

  const geoVis: VisualSpec = {
    kind: 'geo',
    pts: inp.terrain.pts,
    labels: inp.terrain.labels,
    danger: inp.terrain.danger,
    escape: inp.terrain.escape,
  };

  const terrainSlices: StudioSlice[] = inp.terrain.metrics.map(([k, v, u, desc]) => ({
    tag: `硬约束｜${k}`,
    hint: `${v}${u}`,
    title: `${k}：${v}${u}`,
    visual: geoVis,
    quote: `${k} ${v}${u} —— ${desc}`,
    prose: `${inp.terrain.lead} **环境制约**：${inp.terrain.note}`,
    src: '山河高程与行军后勤口径',
    conf: 'high',
  }));

  const duelVis: VisualSpec = {
    kind: 'duel',
    leftSource: `甲源：${inp.dispute.leftName}`,
    rightSource: `乙源：${inp.dispute.rightName}`,
    statusLabel: '多源史料并存互证',
  };

  const disputeSlices: StudioSlice[] = [
    {
      tag: '本专题裁定',
      hint: '采信与取舍',
      title: inp.dispute.topic,
      visual: duelVis,
      quote: inp.dispute.verdict,
      prose: `**分歧成因**：${inp.dispute.lead}（甲源记「${inp.dispute.leftName}」，乙源记「${inp.dispute.rightName}」）。`,
      src: '多源史料互证结论',
      conf: inp.dispute.conf,
    },
    {
      tag: '记载甲源',
      hint: inp.dispute.leftName,
      title: `${inp.dispute.leftName}怎么记`,
      visual: duelVis,
      quote: inp.dispute.leftText,
      prose: `**对照乙源（${inp.dispute.rightName}）**：${inp.dispute.rightText}`,
      src: `文献口径：${inp.dispute.leftName}`,
      conf: inp.dispute.conf,
    },
    {
      tag: '记载乙源',
      hint: inp.dispute.rightName,
      title: `${inp.dispute.rightName}怎么记`,
      visual: duelVis,
      quote: inp.dispute.rightText,
      prose: `**本专题采信说明**：${inp.dispute.verdict}`,
      src: `文献口径：${inp.dispute.rightName}`,
      conf: inp.dispute.conf,
    },
  ];

  return {
    id: inp.id,
    code: inp.code,
    shortTitle: inp.shortTitle,
    fullTitle: inp.fullTitle,
    depthTier: 'outline',
    depthBadge: '框架联通幕',
    date: inp.date,
    place: inp.place,
    elev: inp.elev,
    routeProg: inp.routeProg,
    camera: inp.camera,
    plotScale: inp.plotScale,
    detailTerrain: inp.detailTerrain,
    hydro: inp.hydro,
    primaryHydro: inp.primaryHydro,
    mapLabels: inp.mapLabels,
    graphics: inp.graphics,
    photo: inp.photo,
    photoCaption: inp.photoCaption,
    kickerStat: inp.kickerStat,
    dims: {
      background: { question: inp.questions.background, methodNote: inp.background.note, slices: bgSlices },
      event: { question: inp.questions.event, methodNote: inp.event.note, slices: eventSlices },
      detail: { question: inp.questions.detail, methodNote: inp.detail.note, slices: detailSlices },
      figures: { question: inp.questions.figures, methodNote: inp.figures.note, slices: figureSlices },
      terrain: { question: inp.questions.terrain, methodNote: inp.terrain.note, slices: terrainSlices },
      dispute: { question: inp.questions.dispute, methodNote: inp.dispute.note, slices: disputeSlices },
    },
  };
}

/* ------------------------------------------------------------------
   重要会议其余四幕（与第贰幕旗舰深研构成完整九会叙事链）
   ------------------------------------------------------------------ */

const SCENE_MS_1 = buildOutlineScene({
  id: 'ms-1',
  code: '壹',
  shortTitle: '湘江困局与通道转兵',
  fullTitle: '湘江困局与通道转兵：三十公里渡口血战后的第一次紧急转向',
  date: '1934.11.27 — 1934.12.14',
  place: '广西兴安界首 — 湖南通道县溪镇',
  elev: 320,
  routeProg: [0.11, 0.19],
  camera: { center: [110.28, 25.92], zoom: 7.15 },
  plotScale: 1.5,
  detailTerrain: 'xiangjiang',
  hydro: xiangjiangHydrography,
  primaryHydro: ['xiangjiang'],
  mapLabels: [
    { coord: [110.62, 25.83], text: '界首渡口' },
    { coord: [110.01, 25.79], text: '龙胜' },
    { coord: [109.78, 26.16], text: '通道县溪镇' },
    { coord: [109.14, 26.23], text: '黎平' },
  ],
  graphics: [
    ...xiangjiang.phases[0].graphics.slice(0, 5),
    {
      id: 'td-r-west',
      kind: 'arrow',
      side: 'red',
      path: [
        [110.62, 25.83],
        [110.01, 25.79],
        [109.78, 26.16],
        [109.14, 26.23],
      ],
      style: { width: 4200, headWidth: 10800, headLength: 9800, tailTaper: 0.62 },
      label: '通道转兵折入贵州',
      anim: [0.35, 0.95],
    },
  ],
  photo: 'liping-hall',
  photoCaption: '湘黔交界山地回望：通道紧急商议首次掰转机械北上湘西的死路',
  kickerStat: { from: '8.6 万余', to: '3 万余人', label: '湘江血战折损逾六成，湘西五路重兵正待红军入瓮' },
  questions: {
    background: '剩三万人为何不能北上？',
    event: '县溪镇三天怎样掰转方向？',
    detail: '无纪要的会议哪三处待考？',
    figures: '屋檐下五人各持什么主张？',
    terrain: '地形怎样逼出西进二选一？',
    dispute: '通道商议算正式会议吗？',
  },
  scale: {
    leftLabel: '渡过湘江后中央红军余部',
    leftVal: '3 万余',
    rightLabel: '湘西口袋阵国民党军',
    rightVal: '20 万+',
    ratioLeft: 13,
    tag: '兵力悬殊 1 : 7 ｜ 北上湘西原案已成覆灭陷阱',
  },
  background: {
    verdict: '军事惨败已无法再用「敌人太强」搪塞，唯一合法的纠偏渠道是政治局桌上的争论。',
    prose:
      '1934 年 12 月初红军越过湘江与老山界，全军疲敝至极，而蒋介石已在城步、武冈、靖县方向集结五路重兵布成口袋阵。若按博古、李德原计划北上同红二、六军团会合，三万残部必遭合围。',
    callout: '通道紧急商议先解决「明天往哪走」的救命问题，正式书面决议留待六天后黎平完成',
    ledger: [
      ['兵力锐减', '8.6万 → 3万余', '湘江五昼夜阻击战后重武器几乎损失殆尽'],
      ['前方敌情', '20 万人以上', '国民党军五路布防湘西，构筑密集碉堡封锁线'],
      ['决策中枢', '三人团专权', '博古、李德、周恩来掌握最高军事拍板权'],
    ],
    note: '兵力对比据《中国共产党历史》第一卷与《长征记》第二、三章。',
  },
  event: {
    steps: [
      ['12.01', '突破湘江第四道封锁线', '以惨重伤亡掩护军委纵队自界首渡江入桂北山地'],
      ['12.11', '红军占领湖南通道县城', '侦知北面湘西敌军重兵云集，继续北进危机四伏'],
      ['12.12', '通道县溪镇紧急会议', '毛泽东力主放弃北上湘西，改向敌军薄弱的贵州西进'],
      ['12.13', '军委发出西入贵州万急电', '全军转兵西南攻占黎平，跳出湘西二十万合围圈'],
    ],
    effect: '撕开战略转变第一道口子，但博古、李德并未彻底放弃北上原案',
    note: '转兵电令时间据中革军委 1934 年 12 月 13 日行动部署电。',
  },
  detail: {
    badge: '称谓互证｜未留正式书面纪要',
    takeaway: '先改向救命 ⇀ 六天后黎平补齐正式政治局决定',
    quote: '史料并见「通道会议」「飞行会议」「临时碰头」三种记法，十二月十三日军委即发出西入贵州电令。',
    source: '《中国共产党历史》第一卷｜通道转兵研究综述',
    context: '急行军途中来不及履行完整政治局会议纪要程序，恰恰印证当时军情十万火急。',
    items: [
      ['三种称谓印证急行军实态', '「飞行会议」「临时碰头」并非贬低其地位，而是如实反映未及形成书面文件。', '通道会议研究综述'],
      ['打破机械计划的第一锤', '首次在行动上撬动博古、李德自瑞金出发以来固守的湘西路线。', '《红军长征史》'],
      ['为何六天后还要开黎平会议', '临时改向未写进政治局决定，度过眼前危机后原案随时可能死灰复燃。', '党史学界通行评价'],
    ],
    conf: 'medium',
    note: '凡未留存当年原始会议记录者，本专题一律标明重建依据。',
  },
  figures: {
    lead: '县溪镇屋檐下的紧急商议，张闻天、王稼祥与周恩来开始站到毛泽东一边。',
    count: '核心与会角色 5 人｜名单细节各回忆略有出入',
    list: [
      ['毛', '毛泽东', '41 岁｜中央政治局委员', '据敌情力主放弃北上湘西，避实就虚西入贵州'],
      ['周', '周恩来', '36 岁｜中革军委副主席', '审视湘西敌情通报后支持西进，签发转兵电令'],
      ['张', '张闻天', '34 岁｜中央政治局常委', '明确赞同毛泽东西进贵州主张'],
      ['博', '博古', '27 岁｜中共中央总负责人', '同意临时折入贵州，但内心仍望北上会合二、六军团'],
      ['李', '李德', '34 岁｜共产国际军事顾问', '固守原定北上计划，反对改变战略方向'],
    ],
    note: '仅列立场经多方史料交叉确认的核心决策成员。',
  },
  terrain: {
    lead: '越城岭老山界与湘桂黔交界河谷把行军通道卡成南北与东西二选一。',
    pts: [32, 66, 24, 56, 48, 38],
    labels: ['湘江界首 190m', '老山界山脊', '通道县溪镇 320m'],
    danger: '北向：五路重兵依托资水沅水设伏',
    escape: '西向：黔东南苗岭山区兵力空虚',
    metrics: [
      ['会场高程', '320', 'm', '通道县溪镇河谷盆地，四周崇山环绕'],
      ['距湘江渡口', '约 200', 'km', '刚翻越陡峭老山界，部队尚未休整补给'],
      ['正面敌军', '20 万', '人以上', '何键、薛岳部五路纵深布防湘西'],
      ['决策时间窗', '约 48', '小时', '前锋进抵通道至万急电令西转'],
    ],
    note: '兵力悬殊 1 比 7 时，地理方向选错一步即是全军覆没。',
  },
  dispute: {
    lead: '通道商议是长征最早的方向纠偏，但程序形态在党史学界有两类界定。',
    topic: '通道商议应定性为「临时紧急会议」还是「中央政治局会议」？',
    leftName: '临时紧急会议说',
    leftText: '未留书面决议与正式签到，出席范围有限，属中央负责人紧急碰头商议。',
    rightName: '政治局会议序列说',
    rightText: '核心政治局成员在场并改变了全军进军方向，实质承担了政治局决策职能。',
    verdict: '本专题记为「中央负责人临时紧急会议」，将首份正式书面战略决议起算于六天后的黎平会议。',
    conf: 'medium',
    note: '定性差异不影响「通道转兵」挽救红军的历史评价，但关乎正式决议起算点。',
  },
});

const SCENE_MS_3 = buildOutlineScene({
  id: 'ms-3',
  code: '叁',
  shortTitle: '遵义三日与扎西定稿',
  fullTitle: '遵义三日与扎西定稿：集中清算军事路线、完成集体领导过渡',
  date: '1935.01.15 — 1935.02.28',
  place: '贵州遵义子尹路 — 云南威信扎西 — 娄山关',
  elev: 865,
  routeProg: [0.28, 0.44],
  camera: { center: [106.28, 27.92], zoom: 7.05 },
  plotScale: 2.3,
  detailTerrain: 'sidu',
  hydro: chishuiHydrography,
  primaryHydro: ['chishui', 'wujiang'],
  mapLabels: siduChishui.mapLabels,
  graphics: siduChishui.phases[2]?.graphics ?? siduChishui.phases[0].graphics,
  photo: 'zunyi-site',
  photoCaption: '遵义老城子尹路柏辉章公馆：1935 年 1 月 15—17 日二十人在二楼客厅连开三天政治局扩大会议',
  kickerStat: { from: '20 人三昼夜', to: '取消三人团', label: '增选毛泽东为政治局常委，一个月后以娄山关大捷验证新指挥中枢' },
  questions: {
    background: '为何只算军事账不算政治账？',
    event: '三天争论怎样变成娄山大捷？',
    detail: '哪份手稿还原了无速记现场？',
    figures: '二十人屋里谁投下关键票？',
    terrain: '百公里距离怎样加速验证？',
    dispute: '与会人数为何有三种统计？',
  },
  scale: {
    leftLabel: '集中清算：单纯防御军事路线',
    leftVal: '彻底改组',
    rightLabel: '暂缓争论：政治路线总评价',
    rightVal: '团结过关',
    ratioLeft: 76,
    tag: '只算军事账不算政治账：在四十万大军合围前夜最大化凝聚全党全军共识',
  },
  background: {
    verdict: '强敌环伺之下只算军事账，是唯一能让多数人接受结论、避免组织震荡的清醒选择。',
    prose:
      '黎平定策与猴场收权已先行解决进军方向与汇报程序；进占遵义获得十二天休整窗口后，总结第五次反“围剿”与西征军事指挥错误、改组最高指挥机构的条件水到渠成。',
    callout: '增选毛泽东进常委、取消三人团，军事指挥仍由朱德、周恩来负责，实现平稳过渡',
    ledger: [
      ['会议时间', '1935.01.15—17', '遵义老城柏辉章公馆二楼客厅连开三日'],
      ['出席规模', '20 人', '政治局委员6、候补4、军团主官等7、列席3'],
      ['书面定稿', '1935.02 扎西', '张闻天起草决议，于云南威信扎西会议正式通过'],
    ],
    note: '出席结构据陈云《遵义政治局扩大会议传达提纲》与遵义会议纪念馆核定名录。',
  },
  event: {
    steps: [
      ['01.15', '博古主报告、周恩来副报告', '张闻天紧随其后代表毛、王作反对单纯防御路线的「反报告」'],
      ['01.16', '毛泽东长篇发言剖析战局', '王稼祥率先表态支持，朱德、彭德怀、刘伯承、聂荣臻等相继赞同'],
      ['01.17', '取消三人团、增选毛泽东为常委', '决定仍由最高军事首长朱德、周恩来为军事指挥者'],
      ['02.05—09', '扎西会议通过决议并缩编', '张闻天代替博古负总责，精简缩编部队后回师东渡赤水'],
      ['02.25—28', '二渡赤水再克娄山关与遵义', '歼敌两个师又八个团，取得长征以来最大一次胜利'],
    ],
    effect: '从遵义屋檐下的组织过渡，到扎西定稿，再到娄山关战场兑现完整闭环',
    note: '娄山关战果与日期据《长征记》第八章与《中国共产党历史》第一卷。',
  },
  detail: {
    badge: '莫斯科档案发现｜陈云亲笔手稿',
    takeaway: '补齐缺失速记 ⇀ 锁死遵义组织决议原貌',
    quote: '「扩大会中恩来同志及其他同志完全同意洛甫及毛王的提纲和意见……取消三人团，仍由最高军事首长朱周为军事指挥者。」',
    source: '陈云《（乙）遵义政治局扩大会议传达提纲》（1935 年春手稿）',
    context: '遵义会议未留当场速记，1956 年自莫斯科中共驻共产国际代表团档案寻回的陈云手稿成为最硬一手物证。',
    items: [
      ['手稿还原真实过渡步骤', '证明遵义当场是增选毛泽东为常委、取消三人团，此后逐步形成毛周王新三人团。', '陈云《传达提纲》'],
      ['为何政治路线写「一般正确」', '既团结曾执行原路线但已赞成纠偏的干部，也顾及当时中共作为共产国际支部的现实。', '党史学界通行解释'],
      ['会开在一月、文定在二月', '张闻天依据毛泽东发言起草正式决议，至 2 月云南扎西会议方完成书面通过与传达。', '《遵义会议文献》'],
    ],
    note: '手稿原件现藏中央档案馆。',
  },
  figures: {
    lead: '二十人围坐的小客厅里，军事统帅、理论家与前线军团长首次达成高度共识。',
    count: '与会 20 人｜政治局委员与候补委员 10 人全部到齐',
    list: [
      ['毛', '毛泽东', '41 岁｜增选政治局常委', '作长篇发言系统检讨第五次反“围剿”军事指挥错误'],
      ['张', '张闻天', '35 岁｜接替博古负总责', '作「反报告」并起草《遵义会议决议》正式文本'],
      ['周', '周恩来', '37 岁｜军委副主席', '作副报告主动承担责任，全力支持毛泽东进入核心决策层'],
      ['王', '王稼祥', '29 岁｜政治局候补委员', '带伤参会率先支持毛泽东，投下打破僵局的关键一票'],
      ['陈', '陈云', '30 岁｜政治局常委', '会后撰写《传达提纲》，为后世留下唯一准现场手稿物证'],
    ],
    note: '年龄按 1935 年计。',
  },
  terrain: {
    lead: '遵义老城北距娄山关仅约五十公里、西距赤水河百余公里，战场检验几乎即时发生。',
    pts: [48, 46, 18, 52, 42, 38],
    labels: ['遵义老城 865m', '娄山关隘口 1440m', '赤水河谷'],
    danger: '四面合围：蒋介石调集 40 万大军压向川黔滇边',
    escape: '回师黔北：二渡赤水奇袭娄山关重占遵义',
    metrics: [
      ['遵义高程', '865', 'm', '黔北首邑盆地，提供十二天宝贵休整补给'],
      ['娄山关海拔', '1440', 'm', '大娄山主脉咽喉，「一夫当关万夫莫开」'],
      ['扎西距遵义', '约 300', 'km', '一渡赤水后集结云南威信定稿缩编'],
      ['合围敌军', '约 40 万', '人', '川、滇、黔、湘与薛岳中央军四面压境'],
    ],
    note: '百公里半径内的胜败对比，让全军指战员亲眼看到了指挥方式改变立竿见影的效果。',
  },
  dispute: {
    lead: '遵义会议与会人数在早期回忆录中曾有 18 至 21 人的不同记述。',
    topic: '遵义会议出席人数为何会有 18 人、20 人、21 人等不同统计？',
    leftName: '通行核定 20 人说',
    leftText: '政治局委员6、候补4、各军团主官7，加列席之李德、伍修权、邓小平共 20 人。',
    rightName: '18—21 人浮动说',
    rightText: '早期回忆对邓小平到会时点、翻译伍修权及个别军团干部是否算正式与会统计口径不同。',
    verdict: '本专题采用中央党史研究室与遵义会议纪念馆核定的「20 人」通行口径，并说明统计口径差异。',
    conf: 'medium',
    note: '差异源于列席与记录人员统计边界，核心决策层名单完全一致。',
  },
});

const SCENE_MS_4 = buildOutlineScene({
  id: 'ms-4',
  code: '肆',
  shortTitle: '会理共识与两河口分歧',
  fullTitle: '会理共识与两河口分歧：越过大渡河雪山后的北上南下路线之争',
  date: '1935.05.12 — 1935.06.28',
  place: '四川会理铁厂 — 泸定桥 — 夹金山 — 小金两河口',
  elev: 3050,
  routeProg: [0.56, 0.78],
  camera: { center: [102.38, 28.88], zoom: 6.45 },
  plotScale: 2.2,
  detailTerrain: 'jinsha',
  hydro: jinshaDaduHydrography,
  primaryHydro: ['dadu', 'jinsha'],
  mapLabels: jinshaDadu.mapLabels,
  graphics: jinshaDadu.phases[3]?.graphics ?? jinshaDadu.phases[0].graphics,
  photo: 'luding-bridge',
  photoCaption: '大渡河泸定铁索桥：会理会议统一意志后，红军疾趋北上飞夺十三根铁索并翻越夹金山',
  kickerStat: { from: '中央红军 1 万余', to: '红四方面军约 8 万', label: '懋功会师人枪比悬殊 1 : 8，北上川陕甘与南下川康边分歧公开化' },
  questions: {
    background: '脱险后为何吵起弓背路？',
    event: '一个半月怎样连闯大渡雪山？',
    detail: '1比8兵力差埋下什么伏笔？',
    figures: '两河口北上南下各由谁主导？',
    terrain: '铁索与雪山怎样放大犹豫代价？',
    dispute: '会理会议为何不点名定性？',
  },
  scale: {
    leftLabel: '中央红军会师时兵力',
    leftVal: '1 万余',
    rightLabel: '红四方面军会师时兵力',
    rightVal: '约 8 万',
    ratioLeft: 12,
    tag: '人枪比 1 : 8 ｜ 兵力账本反差成为两河口北上南下争论的底层变量',
  },
  background: {
    verdict: '连续大迂回造成极度疲惫，而会师后八倍的人枪反差又把战略方向之争推上桌面。',
    prose:
      '巧渡金沙江跳出包围圈后，个别将领因部队极度疲劳对频繁穿插生疑（俗称“走弓背路”）；5 月 12 日会理会议及时稳住指挥中枢，抢在大渡河合围前翻过夹金山与红四方面军会师，随即在两河口直面北上抑或南下的大政分歧。',
    callout: '会理平息战术疑虑，两河口确立北上川陕甘方针，但张国焘并未真正放弃南下设想',
    ledger: [
      ['会理会议', '1935.05.12', '会理城郊铁厂召开，维护毛周王军事指挥权威'],
      ['会师兵力', '1 万余 vs 8 万', '6 月达维、懋功会师时两军实力对比悬殊'],
      ['两河口决定', '1935.06.26', '通过集中主力向北创建川陕甘苏区之正式决定'],
    ],
    note: '兵力口径据《中国共产党历史》第一卷。',
  },
  event: {
    steps: [
      ['05.12', '会理会议统一北上意志', '解释大迂回机动必要性，决定立即北进抢渡大渡河'],
      ['05.25—29', '安顺场强渡与飞夺泸定桥', '十七勇士渡河、二十二勇士攀铁索夺桥，粉碎“石达开第二”预言'],
      ['06.12—18', '翻越夹金山、懋功会师', '突破海拔 4114 米雪线，两大主力在川西北胜利会合'],
      ['06.26—28', '两河口政治局会议定北上', '周恩来作报告，正式通过北上川陕甘战略方针'],
    ],
    effect: '一个半月内连跨金沙江、大渡河、夹金山三大天险，把北上方针写进中央决议',
    note: '日程据《长征记》第十至十三章。',
  },
  detail: {
    badge: '两河口会议决定｜1935.06.28',
    takeaway: '纸面一致北上川陕甘 ⇀ 暗伏左路军阿坝南下裂痕',
    quote: '「在一、四方面军会合后，我们的战略方针是集中主力向北进攻，在运动战中大量消灭敌人，首先取得甘肃南部，以创造川陕甘苏区根据地。」',
    source: '《中共中央关于一、四方面军会合后的战略方针之决定》',
    context: '川西北藏区人烟稀少、筹粮极难，大军久驻必困，北出甘南是唯一可建稳固根据地的生路。',
    items: [
      ['解开「弓背路」心结', '会理会议用巧渡金沙江零伤亡甩开数十万追兵的事实，说服将领理解运动战机动。', '会理会议记述'],
      ['高寒缺粮倒逼北进', '懋功、两河口一带粮食极度匮乏，根本无法供养近十万大军长期停留。', '两河口会议报告'],
      ['人枪反差埋下隐患', '张国焘表面签字同意北上，实则以枪多兵强自居，在后续毛儿盖至阿坝途中再生枝节。', '《红军长征史》'],
    ],
    note: '原件收入《红军长征文献》。',
  },
  figures: {
    lead: '两套指挥班子会合在同一屋檐下，战略眼光与组织纪律面临严峻考验。',
    count: '两河口政治局扩大会议｜一、四方面军主要负责人同席',
    list: [
      ['毛', '毛泽东', '41 岁｜政治局常委', '系统阐明川陕甘地域广阔、便于北上抗日与建苏区之优势'],
      ['周', '周恩来', '37 岁｜军委副主席', '代表中央与军委作战略方针主报告，力促两军团结北进'],
      ['张', '张国焘', '38 岁｜红四方面军领导人', '会上口头同意北上，会后仍倾向西进或南下川康边'],
      ['朱', '朱德', '49 岁｜红军总司令', '全力维护两军团结，后随左路军行动坚持原则'],
      ['刘', '刘伯承', '43 岁｜总参谋长·先遣司令', '彝海结盟、督战安顺场，打通北上会师走廊'],
    ],
    note: '会后人事调整（如增补张国焘为军委副主席）另见毛儿盖、俄界史料。',
  },
  terrain: {
    lead: '从千米河谷骤升至四千米雪山垭口，每一天的迟疑都会直接转化为非战斗减员。',
    pts: [62, 74, 10, 32, 28, 34],
    labels: ['大渡河谷', '夹金山垭口 4114m', '两河口 3050m'],
    danger: '十三根悬空铁索与含氧仅六成的四千米雪线',
    escape: '北出松潘甘南：脱离高寒缺粮峡谷带',
    metrics: [
      ['泸定桥铁索', '13', '根', '九根底链被抽空木板，四根扶手链悬于激流之上'],
      ['夹金山垭口', '4114', 'm', '王母寨垭口六月风雪冰雹，单日爬升约 1800 米'],
      ['两河口海拔', '3050', 'm', '高寒山谷产粮极少，十万大军筹粮极其困难'],
      ['会师兵力比', '1 : 8', '', '中央红军万余人对红四方面军约八万人'],
    ],
    note: '高程按地理实测王母寨垭口 4114 米口径。',
  },
  dispute: {
    lead: '关于会理会议批评对象的具体指向，当事人晚年回忆与部分研究存在温差。',
    topic: '会理会议上对林彪「走弓背路」信件与彭德怀的批评范围如何界定？',
    leftName: '批评动摇情绪与林彪信件说',
    leftText: '林彪曾致信军委建议毛朱周随军主持大计、由彭德怀任前敌指挥；会议严肃批评了怀疑机动方针的情绪。',
    rightName: '涉及误批彭德怀说',
    rightText: '毛泽东当时误以为林彪信件系彭德怀鼓动，会上亦批评了彭；彭德怀在庐山及晚年自述中申明当时并不知该信。',
    verdict: '本专题如实呈现林彪信件背景与当时误会原委，重点放在会理会议维护统一指挥的历史后果。',
    conf: 'medium',
    note: '据《彭德怀自述》与《中国共产党历史》第一卷互证。',
  },
});

const SCENE_MS_5 = buildOutlineScene({
  id: 'ms-5',
  code: '伍',
  shortTitle: '俄界整编至瓦窑堡新局',
  fullTitle: '俄界整编至瓦窑堡新局：走出草地、一张旧报定陕北与抗日大转折',
  date: '1935.09.12 — 1935.12.25',
  place: '甘肃迭部俄界 — 腊子口 — 哈达铺 — 吴起镇 — 瓦窑堡',
  elev: 1340,
  routeProg: [0.85, 1.0],
  camera: { center: [105.85, 35.45], zoom: 6.05 },
  plotScale: 2.0,
  mapLabels: [
    { coord: [103.28, 34.05], text: '俄界' },
    { coord: [103.58, 34.13], text: '腊子口' },
    { coord: [104.35, 34.05], text: '哈达铺' },
    { coord: [106.20, 35.60], text: '六盘山' },
    { coord: [108.18, 36.93], text: '吴起镇' },
    { coord: [109.67, 37.14], text: '瓦窑堡' },
  ],
  graphics: [
    {
      id: 'ej-r-north',
      kind: 'arrow',
      side: 'red',
      path: [
        [103.28, 34.05],
        [104.35, 34.05],
        [106.20, 35.60],
        [108.18, 36.93],
      ],
      style: { width: 6200, headWidth: 16000, headLength: 14500, tailTaper: 0.65 },
      label: '陕甘支队出腊子口北上吴起镇',
      anim: [0.15, 0.92],
    },
    {
      id: 'ej-e-lazikou',
      kind: 'defense',
      side: 'enemy',
      path: [
        [103.42, 34.32],
        [103.65, 34.12],
        [103.92, 33.92],
      ],
      toothSize: 4800,
      toothSide: -1,
      label: '鲁大昌部腊子口封锁线',
      anim: [0.05, 0.45],
    },
    {
      id: 'ej-c-lazikou',
      kind: 'clash',
      side: 'red',
      coord: [103.58, 34.13],
      label: '奇袭天险腊子口',
      anim: [0.35, 0.95],
    },
    {
      id: 'ej-r-wayaobao',
      kind: 'assemble',
      side: 'red',
      center: [108.92, 36.98],
      radiusX: 28000,
      radiusY: 18000,
      rotation: 10,
      label: '落脚陕北·瓦窑堡新局',
      anim: [0.55, 1.0],
    },
  ],
  photo: 'mao-1936',
  photoCaption: '1936 年斯诺摄于陕北保安的毛泽东：瓦窑堡会议已完成从突围求生向全民族抗日统一战线的战略转身',
  kickerStat: { from: '7000 余人抵陕北', to: '瓦窑堡统一战线', label: '哈达铺旧报纸锁定刘志丹陕北苏区，长征终点化作抗日救国新起点' },
  questions: {
    background: '为何把部队缩编成陕甘支队？',
    event: '最后一程怎样靠旧报定陕北？',
    detail: '旧报纸与报告如何扭转全局？',
    figures: '七千人收官路五人如何分工？',
    terrain: '三十米宽腊子口怎样破敌？',
    dispute: '哈达铺找到的是哪几份报？',
  },
  scale: {
    leftLabel: '俄界整编北上精干火种',
    leftVal: '7000 余人',
    rightLabel: '瓦窑堡开启政治新格局',
    rightVal: '抗日统一战线',
    ratioLeft: 32,
    tag: '从「战略转移求生」切换到「北上抗日救国」：终点变成全国大本营起点',
  },
  background: {
    verdict: '走出草地只剩七千余人，扁平缩编与准确情报决定了这支精干火种能否走完最后五百公里。',
    prose:
      '张国焘在阿坝拒绝北上并密电南下后，党中央率红一、三军单独北进至甘肃迭部俄界，果断缩编为中国工农红军陕甘支队，压短指挥链条闯过腊子口，在哈达铺从报纸上寻获陕北红军坐标。',
    callout: '俄界定编、腊子口破关、哈达铺定址、榜罗镇拍板、吴起镇落脚、瓦窑堡开新局',
    ledger: [
      ['俄界会议', '1935.09.12', '整编红一、三军为陕甘支队三个纵队，彭德怀任司令员、毛泽东任政委'],
      ['哈达铺情报', '1935.09.20', '由国民党报纸剿共消息证实陕北苏区与刘志丹红军健在'],
      ['瓦窑堡会议', '1935.12.17—25', '确立抗日民族统一战线策略方针'],
    ],
    note: '缩编建制与日期据《中国共产党历史》第一卷。',
  },
  event: {
    steps: [
      ['09.12', '迭部俄界政治局扩大会议', '就张国焘分裂错误作决定，将北上部队精编为陕甘支队'],
      ['09.17', '红四团正面强攻加攀崖奇袭腊子口', '撕开鲁大昌部扼守的三十米宽绝壁隘口，打开甘南门户'],
      ['09.20—27', '哈达铺阅报与榜罗镇会议', '确认陕北根据地详情，正式决定以陕北作为领导全国革命落脚点'],
      ['10.19', '翻越六盘山抵达陕北吴起镇', '中央红军纵横十一省行程二万五千里胜利落脚'],
      ['12.17—25', '子长瓦窑堡政治局扩大会议', '通过抗日民族统一战线决议，毛泽东作《论反对日本帝国主义的策略》报告'],
    ],
    effect: '组织决断、情报发现与政治升华环环相扣，奠定西北全国革命大本营',
    note: '榜罗镇与瓦窑堡会议日期据中央文献研究室年表。',
  },
  detail: {
    badge: '哈达铺邮政所物证｜1935.09',
    takeaway: '敌方旧报泄密 ⇀ 锁定陕北刘志丹苏区落脚点',
    quote: '从哈达铺征集到的近期国民党报纸「剿匪」消息里证实陕北苏区与红二十五、二十六军合流，毛泽东宣布：「到陕北去！」',
    source: '《中国共产党历史》第一卷｜哈达铺整编史料',
    context: '电台长期缺乏远程政情来源时，敌方公开报纸上的围剿报道反而成了最可靠的地理坐标。',
    items: [
      ['对手报纸里的活坐标', '报载阎锡山、张学良部围剿陕北刘志丹红军动态，反向证实陕北苏区规模可观。', '长征回忆与战史'],
      ['三个纵队的极简指挥链', '陕甘支队仅辖三个纵队约七千余人，军委号令直达团营，机动效率极高。', '俄界会议后编成'],
      ['瓦窑堡完成政治大转身', '到达陕北仅两月即召开瓦窑堡会议，把国内阶级战争格局推向全民族抗日统一战线。', '瓦窑堡会议决议'],
    ],
    note: '瓦窑堡会议决议全文收入《中共中央文件选集》。',
  },
  figures: {
    lead: '最后一程人数最少，但未来的党政军核心骨架已在这支七千人队伍里完全成型。',
    count: '陕甘支队约 7000 余人｜编为第一、第二、第三纵队',
    list: [
      ['毛', '毛泽东', '41 岁｜陕甘支队政委', '主持哈达铺、榜罗镇方向决断，在瓦窑堡作统一战线纲领报告'],
      ['彭', '彭德怀', '37 岁｜陕甘支队司令员', '统率缩编后的北上主力攻腊子口、打吴起镇“切尾巴”战斗'],
      ['张', '张闻天', '35 岁｜中央总负责人', '主持俄界与瓦窑堡会议并起草《瓦窑堡会议决议》'],
      ['周', '周恩来', '37 岁｜军委副主席', '抱病穿过草地，统筹行军保障与西北军事统战布局'],
      ['林', '林彪', '28 岁｜支队副司令员兼一纵司令', '率第一纵队担任前锋，部署红四团强攻腊子口'],
    ],
    note: '职务按 1935 年 9 月俄界整编后编制。',
  },
  terrain: {
    lead: '从甘南摩天岭绝壁峡谷跨入陇东黄土高原，地形由一夫当关的窄口豁然打开。',
    pts: [36, 70, 42, 22, 50, 48],
    labels: ['迭部俄界 2000m', '腊子口（谷宽30m）', '六盘山 2928m → 吴起镇'],
    danger: '腊子口：两岸绝壁夹峙仅三十米宽，下临激流木桥',
    escape: '出甘入陕：哈达铺粮药补给充足，黄土高原回旋广阔',
    metrics: [
      ['腊子口谷宽', '约 30', 'm', '两山刀劈对峙，苗族战士竿钩攀登悬崖投弹破敌'],
      ['六盘山海拔', '2928', 'm', '长征翻越的最后一座大山，越过即入陕北高原'],
      ['收官行程', '约 500', 'km', '自迭部俄界经哈达铺、通渭榜罗镇至吴起镇'],
      ['到达规模', '7000', '余人', '中央红军主力到达吴起镇时的通行统计口径'],
    ],
    note: '吴起镇海拔约 1340 米。',
  },
  dispute: {
    lead: '哈达铺阅报定陕北是确凿史实，但当年究竟找到哪几种报纸在亲历者回忆中略有差异。',
    topic: '哈达铺找到的国民党报纸究竟是《大公报》还是《山西日报》？',
    leftName: '天津《大公报》说',
    leftText: '聂荣臻、张闻天夫人刘英等多份回忆录明确记为七八月间的天津《大公报》。',
    rightName: '《山西日报》等多报并存说',
    rightText: '另有亲历者忆及《山西日报》《中央日报》等，因邮政所存报不止一种、各纵队搜集渠道不同所致。',
    verdict: '本专题采信以《大公报》为主的多报并存说，重点锁定报纸传递的陕北苏区情报事实。',
    conf: 'medium',
    note: '多源回忆互补而非互斥。',
  },
});

/* ------------------------------------------------------------------
   专题二：人物之最（5 幕联通）
   ------------------------------------------------------------------ */

const SCENE_PS_1 = buildOutlineScene({
  id: 'ps-1',
  code: '壹',
  shortTitle: '渡口边的二十几岁',
  fullTitle: '渡口边的二十几岁：八万六千人出发与一支年轻得惊人的指挥层',
  date: '1934.10.16 — 1934.12.01',
  place: '江西于都河 — 广西兴安界首渡口',
  elev: 190,
  routeProg: [0.02, 0.15],
  camera: { center: [110.92, 25.70], zoom: 7.8 },
  detailTerrain: 'xiangjiang',
  hydro: xiangjiangHydrography,
  primaryHydro: ['xiangjiang'],
  mapLabels: xiangjiang.mapLabels,
  graphics: xiangjiang.phases[0].graphics.slice(0, 6),
  photo: 'mao-1936',
  photoCaption: '红军时期留影：师以上主官多在二十七八岁至三十六七岁之间，普通战士更轻',
  kickerStat: { from: '平均不足 20 岁', to: '折损约 63%', label: '五昼夜渡江阻击，二十几岁的军团长带着十几岁的战士守住浮桥' },
  questions: {
    background: '八万六千人五天后剩多少？',
    event: '三处阻击阵地五昼夜经历了啥？',
    detail: '平均不足20岁是怎么算出的？',
    figures: '渡口边的军团长当年几岁？',
    terrain: '两百米湘江怎样卡住全军？',
    dispute: '渡江后为何有3万与3.7万两说？',
  },
  scale: {
    leftLabel: '1934.10 于都夜渡出发总规模',
    leftVal: '8.6 万余',
    rightLabel: '1934.12.01 湘江血战后余部',
    rightVal: '3 万余',
    ratioLeft: 74,
    tag: '五昼夜锐减约 63% ｜ 干部年龄可逐人核实，普通战士诚实保留区间',
  },
  background: {
    verdict: '数字是最省力的宏观叙事，却最容易抹平每一个十几岁战士的具体面孔。',
    prose:
      '1934 年 10 月夜渡于都河的 8.6 万余人里，既有一线战斗员，也有机关文职、医院伤员与挑夫；四十多天后在湘江三十公里宽渡口遭遇桂军、湘军、中央军三面夹击，付出全程最惨烈代价。',
    callout: '凡无当年完整花名册支撑的人口学指标，本专题一律标注抽样区间而非伪精确单点',
    ledger: [
      ['出发规模', '8.6 万余人', '1934 年 10 月 16—19 日夜渡于都贡水'],
      ['湘江之后', '3 万余人', '12 月 1 日突破第四道封锁线后余部'],
      ['平均年龄', '18—22 岁区间', '通行表述“战士平均不足 20 岁、干部约 25 岁”'],
    ],
    note: '数据据《长征记》与《中国共产党历史》第一卷。',
  },
  event: {
    steps: [
      ['10.16—19', '八万六千人夜渡于都河', '搭浮桥隐蔽南渡贡水，开启二万五千里战略转移'],
      ['11.27—30', '脚山铺·光华铺·新圩三大阻击', '红一、三、五军团死守渡口两翼，掩护军委纵队过江'],
      ['12.01', '界首浮桥炸断、红三十四师断后', '东岸殿后之陈树湘红三十四师被隔断，绝大部分壮烈牺牲'],
    ],
    effect: '保住了中央机关与骨干火种，但惨重失血直接促成通道至遵义的路线清算',
    note: '三大阻击战详情见主图「湘江战役」剧场。',
  },
  detail: {
    badge: '人口学考据边界｜区间重于单点',
    takeaway: '高级干部精确到岁 ⇀ 普通士兵保留浮动区间',
    quote: '普通战士年龄依回忆与抽样记为 18—22 岁区间；随军女红军记 28—32 人；抵陕北人数通行记 6000—8000 人。',
    source: '《长征记》统计口径与本专题核校说明',
    context: '行军与减员中不存在现代人口普查名册，承认统计区间本身就是对无名牺牲者的尊重。',
    items: [
      ['拒绝伪精确漂亮数字', '干部生卒可据授衔档案核至周岁，普通战士只给诚实浮动区间。', '史料编纂准则'],
      ['二十几岁的军团主官群', '1934 年底林彪 27 岁、陈云 29 岁、聂荣臻 35 岁、彭德怀 36 岁。', '将帅生卒档案'],
      ['红三十四师的无名十九岁', '断后师长陈树湘牺牲时年仅 29 岁，麾下数千闽西子弟多未留姓名。', '湘江战役史料'],
    ],
    conf: 'disputed',
    note: '「平均不足20岁」挂存疑徽章以提示其抽样估算属性。',
  },
  figures: {
    lead: '守在界首与脚山铺火线上的军团级主官，几乎清一色是二十七八至三十六岁的青年将领。',
    count: '出发 8.6 万余人｜师以上主官多为二十余岁至三十余岁',
    list: [
      ['林', '林彪', '27 岁｜红一军团军团长', '指挥脚山铺阻击战死顶湘军刘建绪部主力猛攻'],
      ['彭', '彭德怀', '36 岁｜红三军团军团长', '扼守光华铺方向，寸土必争掩护渡口南翼'],
      ['陈', '陈树湘', '29 岁｜红三十四师师长', '湘江东岸断后重伤被俘，绞肠壮烈就义'],
      ['陈', '陈云', '29 岁｜红五军团党代表·军委纵队政委', '参与组织渡江秩序与后续整编收容'],
    ],
    note: '年龄按 1934 年底周岁计。',
  },
  terrain: {
    lead: '海拔不足两百米的湘江上游走廊两侧丘陵夹峙，一旦两翼失守，渡口即暴露于直射火力之下。',
    pts: [42, 68, 76, 76, 62, 38],
    labels: ['东岸阻击丘陵', '界首渡口 190m（宽200m）', '西岸越城岭'],
    danger: '三十公里狭窄渡口正面，敌机昼夜轰炸浮桥',
    escape: '越过湘江西岸即攀入越城岭崇山',
    metrics: [
      ['渡口海拔', '190', 'm', '兴安界首至全州段湘江谷地'],
      ['江面宽度', '约 200', 'm', '主力与辎重须依赖工兵门板浮桥通行'],
      ['血战时长', '5', '昼夜', '11 月 27 日至 12 月 1 日连续阻击'],
      ['减员比例', '约 63', '%', '由出发 8.6 万余人减至渡江后 3 万余人'],
    ],
    note: '地形数据与主图湘江剧场一致。',
  },
  dispute: {
    lead: '湘江战役后中央红军剩余人数在党史与分军统计中有「3 万余」与「约 3.7 万」两说。',
    topic: '渡过湘江后的兵力为何有「3 万余人」与「3.7 万余人」两种常见数字？',
    leftName: '通行口径（3 万余人）',
    leftText: '党史第一卷及纪念讲话通用“锐减至 3 万余人”，突出一线可战主力与总体折损量级。',
    rightName: '分军团加总（约 3.7 万人）',
    rightText: '部分军史按各军团与直属队后续收拢统计（如遵义至赤水初期），计入陆续归队人员约 3.7 万。',
    verdict: '本专题取通行「3 万余人」表述，并在四渡赤水阶段衔接说明收拢整补后的 3.7 万口径。',
    conf: 'medium',
    note: '属统计时点与是否含收容归队人员之别。',
  },
});

const SCENE_PS_2 = buildOutlineScene({
  id: 'ps-2',
  code: '贰',
  shortTitle: '五七岁竹杖翻越雪线',
  fullTitle: '五七岁竹杖翻越雪线：徐特立与「长征四老」留住的建政火种',
  date: '1935.06.12 — 1937.01.30',
  place: '四川宝兴硗碛 — 夹金山王母寨垭口 — 小金达维',
  elev: 4114,
  routeProg: [0.68, 0.75],
  camera: { center: [102.68, 30.72], zoom: 7.6 },
  detailTerrain: 'jinsha',
  mapLabels: [
    { coord: [102.81, 30.37], text: '宝兴' },
    { coord: [102.72, 30.85], text: '夹金山垭口 4114m' },
    { coord: [102.60, 30.90], text: '达维' },
    { coord: [102.36, 31.00], text: '懋功' },
  ],
  graphics: [
    {
      id: 'jj-r-climb',
      kind: 'arrow',
      side: 'red',
      path: [
        [102.81, 30.37],
        [102.72, 30.85],
        [102.60, 30.90],
        [102.36, 31.00],
      ],
      style: { width: 3800, headWidth: 9600, headLength: 8800, tailTaper: 0.6 },
      label: '翻越夹金山达维会师',
      anim: [0.15, 0.95],
    },
    {
      id: 'jj-c-pass',
      kind: 'clash',
      side: 'red',
      coord: [102.72, 30.85],
      label: '王母寨垭口（4114m）',
      anim: [0.4, 1.0],
    },
  ],
  photo: 'jiajin-shan',
  photoCaption: '夹金山雪线高原（宝兴至小金间）：57 岁出发的徐特立拄竹杖让马徒步翻过四千一百米垭口',
  kickerStat: { from: '出发 57 岁', to: '垭口 4114 m', label: '长征四老（徐特立·谢觉哉·林伯渠·董必武）全员走完全程' },
  questions: {
    background: '57岁副部长为何徒步西征？',
    event: '翻四千米雪山那匹马去哪了？',
    detail: '何事让毛泽东二十年后写信？',
    figures: '不拿枪的四老各管什么家底？',
    terrain: '六成含氧的雪线有多残酷？',
    dispute: '夹金山为何曾误传近五千米？',
  },
  scale: {
    leftLabel: '徐特立出发年龄（四老之首）',
    leftVal: '57 岁',
    rightLabel: '夹金山王母寨垭口实测高程',
    rightVal: '4114 m',
    ratioLeft: 46,
    tag: '最硬的一组生卒档案：四位年近半百的知识分子全员徒步抵陕北',
  },
  background: {
    verdict: '一支被追堵的铁流里仍走着教育家、法官与财政专家，证明它从未放弃建政理想。',
    prose:
      '1877 年出生的徐特立曾是毛泽东在湖南一师的老师，50 岁在白色恐怖入党，1934 年以苏维埃教育部副部长身份随队出发，与谢觉哉、林伯渠、董必武并称“长征四老”。',
    callout: '组织特批配马，但身边人员回忆里「老先生的马背经常驮着伤员或书箱」',
    ledger: [
      ['最高龄纪录', '57 岁出发', '1877 年生，抵陕北时年满 58 岁'],
      ['随军职务', '教育部副部长', '兼苏维埃大学副校长，编入干部休养连'],
      ['四老结局', '4 人全员走完', '徐特立57、谢觉哉50、林伯渠48、董必武48（周岁）'],
    ],
    note: '生卒年份全部可交叉核对。',
  },
  event: {
    steps: [
      ['06.12 拂晓', '自宝兴硗碛出发向雪线攀登', '预先喝辣椒汤御寒，单日爬升近一千八百米'],
      ['登山途中', '把配马让给伤病员、拄竹杖跟队', '遇到冻抖的年轻战士，脱下随身棉衣相披'],
      ['正午过垭口', '顶风雪冰雹越过 4114 米王母寨垭口', '不可久坐停歇，一停即有失温冻亡之险'],
      ['下山达维', '与红四方面军先头部队欢呼会师', '四老全员闯过首座大雪山，继续踏上草地征途'],
    ],
    effect: '为陕北与延安完整保留了教育、司法、财政、文书制度骨干',
    note: '据干部休养连亲历者回忆录整理。',
  },
  detail: {
    badge: '延安祝寿亲笔信｜1937.01.30',
    takeaway: '让马披衣徒步 ⇀ 二十年师生情谊写进党史名篇',
    quote: '「你是我二十年前的先生，你现在仍然是我的先生，你将来必定还是我的先生……你总是拣难事做，从来也不躲避责任。」',
    source: '毛泽东《致徐特立同志六十寿辰贺信》（延安）',
    context: '这封写于长征结束一年后的亲笔信，定格了这支军队对知识与长者的敬重。',
    items: [
      ['「马经常是空的」', '多份独立口述反复印证：配马不是驮体弱战友，就是驮公文与识字课本。', '身边工作人员回忆'],
      ['零下垭口的一件棉衣', '海拔四千米处脱衣相让，是字面意义上的生死相托。', '长征人物小传'],
      ['四老守护的制度骨架', '有办学的、管粮款的、写判词的，使红军一到陕北就能迅速恢复政府运转。', '《中国共产党历史》第一卷'],
    ],
    note: '贺信原件收入《毛泽东书信选集》。',
  },
  figures: {
    lead: '他们不端冲锋枪，却在马背与竹杖间背着苏维埃共和国的制度火种。',
    count: '干部休养连核心长者｜4 人全部走完二万五千里',
    list: [
      ['徐', '徐特立', '57 岁出发｜教育部副部长', '全程拄竹杖徒步，让马披衣，沿途教战士识字'],
      ['谢', '谢觉哉', '50 岁｜中央政府秘书长', '掌管法令文书与内务，留下珍贵行军日记'],
      ['林', '林伯渠', '48 岁｜财政人民委员', '提马灯夜行保障全军粮秣筹措与经费调拨'],
      ['董', '董必武', '48 岁｜最高法院院长', '兼管党校与休养连党务，维护沿途群众纪律'],
    ],
    note: '此处统一按 1934 年 10 月出发周岁标注（虚岁各加一岁）。',
  },
  terrain: {
    lead: '盛夏六月翻越雪线，含氧量骤降至海平面六成左右，单衣草鞋直面风雪冰雹。',
    pts: [68, 46, 10, 42, 46, 44],
    labels: ['宝兴硗碛 2300m', '王母寨垭口 4114m', '小金达维'],
    danger: '垭口含氧约 60%｜风雪冰雹失温极快',
    escape: '翻越垭口急下达维河谷即获补给',
    metrics: [
      ['垭口高程', '4114', 'm', '夹金山王母寨徒步翻越点实测海拔'],
      ['单日爬升', '约 1800', 'm', '自硗碛藏寨起算垂直高差'],
      ['相对含氧', '约 60', '%', '剧烈攀登极易诱发急性高山反应'],
      ['垭口温度', '0℃ 以下', '', '正午前后风力最烈，严禁坐地休息'],
    ],
    note: '主峰海拔更高，行军翻越取王母寨垭口高程。',
  },
  dispute: {
    lead: '早期部分回忆与读物曾把夹金山写成「海拔近五千米」。',
    topic: '夹金山高程为何有「4114 米」与早期读物「4930 米」之差？',
    leftName: '现代测绘垭口高程（4114 米）',
    leftText: '红军实际翻越的王母寨垭口实测高程为 4114 米（主峰亦在四千五百余米量级）。',
    rightName: '早期气压估测或主峰混称（4930 米）',
    rightText: '当年无精密测高仪，缺氧体感叠加邻近邛崃山脉高峰数据，致早期读物流传近五千米旧说。',
    verdict: '本专题统一采用地理实测「4114 米」，并明确注明所标为行军翻越垭口而非山系最高峰。',
    conf: 'high',
    note: '属现代测绘校准早期经验估数。',
  },
});

const SCENE_PS_3 = buildOutlineScene({
  id: 'ps-3',
  code: '叁',
  shortTitle: '九岁勤务兵走过草地',
  fullTitle: '九岁勤务兵走过草地：向轩个案与「最小红军」的多源考据边界',
  date: '1935.11.19 — 1936.10.22',
  place: '湖南桑植刘家坪 — 乌蒙山 — 松潘草地 — 将台堡',
  elev: 3520,
  routeProg: [0.78, 0.88],
  camera: { center: [102.85, 33.05], zoom: 6.95 },
  mapLabels: [
    { coord: [102.98, 32.55], text: '毛儿盖' },
    { coord: [102.90, 33.05], text: '松潘草地 3520m' },
    { coord: [102.95, 33.30], text: '班佑' },
  ],
  graphics: [
    {
      id: 'cd-r-marsh',
      kind: 'arrow',
      side: 'red',
      path: [
        [102.98, 32.55],
        [102.90, 33.05],
        [102.95, 33.30],
        [103.15, 33.42],
      ],
      style: { width: 4200, headWidth: 10800, headLength: 9800, tailTaper: 0.6 },
      label: '穿越松潘泥炭沼泽草地',
      anim: [0.15, 0.95],
    },
    {
      id: 'cd-r-zone',
      kind: 'assemble',
      side: 'red',
      center: [102.92, 33.02],
      radiusX: 22000,
      radiusY: 16000,
      rotation: 8,
      label: '无人泥炭沼泽带',
      anim: [0.05, 0.65],
    },
  ],
  photo: 'grassland',
  photoCaption: '若尔盖—松潘高原沼泽草地：口粮青稞与野菜按人头均分，九岁孩童没有儿童豁免配给',
  kickerStat: { from: '出发仅 9 岁', to: '成人同尺配给', label: '向轩（1926年生）随红二方面军走完十一个月全程，头衔挂「存疑」呈现多候选者' },
  questions: {
    background: '九岁的向轩怎样踏上西征路？',
    event: '一个孩子如何走完十一个月？',
    detail: '「最小红军」为何必须标存疑？',
    figures: '草地上同行着哪几代人？',
    terrain: '泥炭沼泽与口粮有多残酷？',
    dispute: '9岁向轩与11岁王新兰怎并存？',
  },
  scale: {
    leftLabel: '向轩随红二方面军出发年龄',
    leftVal: '9 岁',
    rightLabel: '草地口粮与行军步速标准',
    rightVal: '成人同尺',
    ratioLeft: 22,
    tag: '个案档案可核实（1955授中校）｜「最小」排他头衔挂「存疑」诚实并列',
  },
  background: {
    verdict: '战争没有给烈士遗孤留出童年豁免权，草地配给表上孩子与成人是同一把尺子。',
    prose:
      '向轩 1926 年生于湖南桑植，母亲贺满姑（贺龙胞妹）1928 年英勇就义。他 7 岁入伍当通信勤务兵，1935 年 11 月随红二、六军团自桑植突围，时年 9 岁。',
    callout: '红二方面军最晚过草地，沿途野菜几乎被前军采尽，生存条件尤为严酷',
    ledger: [
      ['出生年份', '1926 年', '湖南桑植人，母亲贺满姑 1928 年牺牲'],
      ['出发年龄', '9 岁', '1935 年 11 月自桑植刘家坪随队突围'],
      ['战后军衔', '1955 年授中校', '履历档案完整，可与亲属史料交叉印证'],
    ],
    note: '人物履历据人民网党史频道及将校档案。',
  },
  event: {
    steps: [
      ['1935.11', '随红二、六军团自桑植突围', '渡澧水、沅水向湘黔边急进'],
      ['1936.03', '乌蒙山千里回旋战', '在云贵高原昼夜穿插甩开十余万追堵敌军'],
      ['1936.04—07', '石鼓渡金沙江、翻玉龙雪山抵甘孜', '与红四方面军会师后编为红二方面军共同北上'],
      ['1936.08—10', '过松潘草地、抵宁夏将台堡会师', '走完十一个月征程，抵达陕甘宁时年满 10 岁'],
    ],
    effect: '以孩童体魄走完乌蒙、金沙、雪山、草地全链条险境',
    note: '路线详见主图红二方面军主线。',
  },
  detail: {
    badge: '口述史考据纪律｜挂「存疑」徽章',
    takeaway: '核实向轩个案 ⇀ 不强立排他性唯一头衔',
    quote: '向轩 1935 年自桑植出发时年仅 9 岁；同时期各路红军另有多名 9—11 岁号兵、宣传员（如 11 岁王新兰）记载并存。',
    source: '红二方面军人物档案与长征口述史核校',
    context: '当年少年战士普遍虚报岁数参军且无身份证件，任何排他性「唯一最小」断言都有失严谨。',
    items: [
      ['为何选向轩深描', '因其母就义年份、出发时间与 1955 年授衔档案可形成闭合证据链。', '人物档案互证'],
      ['第三批过草地的绝境', '红二方面军紧随一、四方面军之后进入草地，连沿途野草皮带都更为稀缺。', '《红军长征史》'],
      ['晚年少谈「最小」头衔', '受访时谈得最多的是母亲与倒在沼泽里的战友，而非个人纪录。', '口述访谈录'],
    ],
    conf: 'disputed',
    note: '「存疑」针对排他性「最」字头衔，而非向轩本人经历。',
  },
  figures: {
    lead: '同一支穿越泥炭沼泽的纵队里，年龄跨度超过三十岁。',
    count: '红二方面军 1935.11 出发 — 1936.10 将台堡会师',
    list: [
      ['向', '向轩', '9 岁｜勤务兵·通信员', '背小手枪与干粮袋随军走完全程，1955 年授中校'],
      ['贺', '贺龙', '39 岁｜红二方面军总指挥', '统率乌蒙回旋战，过草地时钓鱼挖野菜接济伤员'],
      ['任', '任弼时', '31 岁｜红二方面军政委', '甘孜会师后坚定支持朱德与北上方针'],
      ['王', '王新兰', '11 岁｜红四方面军宣传员', '1924 年生，常作为「最小女红军」代表人物并记'],
    ],
    note: '年龄按各自出发年份周岁计。',
  },
  terrain: {
    lead: '海拔三千五百米以上的高原泥炭沼泽无路可循，踩偏一步便是吞没人与马的黑水深潭。',
    pts: [30, 34, 33, 36, 34, 31],
    labels: ['毛儿盖入口', '若尔盖泥炭沼泽 3520m', '班佑出口'],
    danger: '表层草甸底层腐泥深潭｜夜间雨雪骤冷无遮蔽',
    escape: '连续跋涉约七昼夜走出无人沼泽区',
    metrics: [
      ['草地高程', '3520', 'm', '松潘至若尔盖高原湿地平均海拔'],
      ['沼泽跨度', '约 7', '昼夜', '主力部队徒步穿越无人区通行天数'],
      ['补给实态', '青稞野菜', '', '断粮时煮皮带、皮鼓与草根充饥'],
      ['昼夜温差', '20℃ 以上', '', '晴雨瞬变，湿衣夜宿极易失温'],
    ],
    note: '地理特征据松潘高原水文志。',
  },
  dispute: {
    lead: '「年龄最小的长征红军」在各部队回忆录中至少有四五位竞争记载。',
    topic: '9 岁向轩、11 岁王新兰与多位无名小号兵应如何并列呈现？',
    leftName: '向轩 9 岁说',
    leftText: '1926 年生、1935 年 11 月出发，生年与军衔档案清晰可查。',
    rightName: '王新兰（11岁）及多名少年号兵说',
    rightText: '红四方面军王新兰（1924 年生，1935 年春长征）及多部回忆中 9—10 岁司号员并见。',
    verdict: '本专题以档案最完整的向轩作个案呈现，同时挂「存疑」徽章说明多候选者并存。',
    conf: 'disputed',
    note: '不替口述史强裁唯一排他答案。',
  },
});

const SCENE_PS_4 = buildOutlineScene({
  id: 'ps-4',
  code: '肆',
  shortTitle: '唯一开国女将与德国顾问',
  fullTitle: '唯一开国女将与德国顾问：李贞与李德两个极端样本背后的分母',
  date: '1934.10 — 1955.09',
  place: '贵州遵义 — 川康雪山 — 宁夏将台堡',
  elev: 1780,
  routeProg: [0.35, 0.92],
  camera: { center: [105.83, 35.85], zoom: 6.2 },
  mapLabels: [
    { coord: [106.93, 27.70], text: '遵义' },
    { coord: [105.05, 35.70], text: '会宁' },
    { coord: [105.83, 35.85], text: '将台堡 1780m' },
  ],
  graphics: [
    {
      id: 'jtb-r-join',
      kind: 'pincer',
      side: 'red',
      start: [104.25, 34.45],
      end: [105.83, 35.85],
      style: { width: 5200, headWidth: 13800, headLength: 12500, spreadRatio: 0.45 },
      label: '三大主力会宁·将台堡大会师',
      anim: [0.15, 0.95],
    },
    {
      id: 'jtb-c-meet',
      kind: 'clash',
      side: 'red',
      coord: [105.83, 35.85],
      label: '1936.10.22 将台堡会师',
      anim: [0.5, 1.0],
    },
  ],
  photo: 'zunyi-hall',
  photoCaption: '遵义会议纪念馆李德住室陈列：一个走下最高指挥席的外籍顾问，与走上授衔榜的童养媳女将军',
  kickerStat: { from: '随军女红军约 30 人', to: '1955 授衔女将 1 位', label: '把「唯一」背后的分母与限定词写准，才看得见那条路的真实代价' },
  questions: {
    background: '女少将与洋顾问怎同在一路？',
    event: '下指挥席与上授衔榜如何交错？',
    detail: '「唯一女将」背后是多少分母？',
    figures: '指挥席与政工线四人经历啥？',
    terrain: '陕甘与川康两线怎样汇合？',
    dispute: '称李德唯一外籍者错在哪？',
  },
  scale: {
    leftLabel: '中央红军出发随军女红军',
    leftVal: '约 30 人',
    rightLabel: '1955 首次授衔女性将官',
    rightVal: '仅 1 位',
    ratioLeft: 88,
    tag: '两个「唯一」：李贞（1955唯一女少将）× 李德（唯一共产国际德国顾问）',
  },
  background: {
    verdict: '「唯一」写起来像传奇，拆开分母看全是幸存者的沉重代价。',
    prose:
      '湖南浏阳六岁童养媳出身的李贞随红二方面军历经流产失育走完全程，1955 年获授少将；德国人奥托·布劳恩（李德）则从包办指挥席退为普通随军顾问走抵陕北。',
    callout: '凡使用「唯一」字样，必须严格核定身份与国籍限定词',
    ledger: [
      ['李贞出身', '6 岁童养媳', '1908 年生，1927 年入党参加秋收起义'],
      ['授衔纪录', '1955 唯一女将', '与丈夫甘泗淇上将并称开国“夫妻将星”'],
      ['李德身份', '德国军事顾问', '1932 年抵苏区，猴场与遵义后解除独断指挥权'],
    ],
    note: '授衔记录据《中国人民解放军将帅名录》。',
  },
  event: {
    steps: [
      ['1935.01', '猴场与遵义收回李德指挥专权', '李德随红军继续北上直至陕北，1939 年返回苏联'],
      ['1935.11', '李贞任红六军团组织部长出发长征', '转战湘黔滇康，在松潘草地早产痛失骨肉仍坚持走完全程'],
      ['1936.10.22', '红二方面军抵宁夏将台堡大会师', '三大主力胜利会合，二万五千里远征收官'],
      ['1955.09', '中南海怀仁堂首次授衔典礼', '李贞获授少将军衔，为开国将帅名录中唯一女性'],
    ],
    effect: '两组极端生命轨迹共同折射出长征队伍构成的复杂广度',
    note: '据李贞传记与红二方面军战史。',
  },
  detail: {
    badge: '极值限定词核校｜1955 授衔档案',
    takeaway: '看见幸存分子 ⇀ 更要看见未能抵达的分母',
    quote: '随中央红军出发的约 30 名女红军抵陕北时已不足原数之半；李贞的「1」，是成千上万女红军分母里留下的一个。',
    source: '《中国人民解放军将帅名录》与女红军口述史',
    context: '急行军与饥寒中的生育创伤在女红军群体中屡见不鲜，却很少被写进宏大军事图表。',
    items: [
      ['随军女红军人数区间', '中央红军出发女红军各史料记 28—32 人，红四方面军另有妇女独立团成建制参战。', '女红军史料核校'],
      ['战报之外的身体代价', '李贞草地早产后终身失去生育能力，晚年抚养二十余名烈士遗孤。', '李贞生平史料'],
      ['「外籍」必须加限定语', '队伍中另有朝鲜籍毕士悌、越南籍洪水等国际主义战士，李德须严谨表述为德国军事顾问。', '外籍红军考证'],
    ],
    note: '随军女红军总数按各路方面军分别统计。',
  },
  figures: {
    lead: '1935 至 1936 年的行军线上，有来自欧洲的顾问，也有来自东亚邻邦的指挥员与湘赣苏区的女干部。',
    count: '跨国界与跨性别的长征参与者群像',
    list: [
      ['李', '李贞', '27 岁｜红六军团政治部组织部长', '走完红二方面军全程，1955 年获授少将'],
      ['甘', '甘泗淇', '31 岁｜红二方面军政治部主任', '与李贞长征途中结伴共渡艰险，1955 年授上将'],
      ['李', '李德', '34 岁｜共产国际德国军事顾问', '失去指挥专权后随队走抵陕北，著《中国纪事》'],
      ['毕', '毕士悌', '36 岁｜朝鲜籍干部团参谋长', '原名金勋，走完长征后于 1936 年东征渡黄河牺牲'],
    ],
    note: '毕士悌、洪水在列正说明不能笼统称李德为“唯一外籍红军”。',
  },
  terrain: {
    lead: '红一方面军走黔川甘陕，红二方面军绕乌蒙、石鼓、甘孜抵将台堡，两条高差悬殊的远征线在黄土高原合拢。',
    pts: [48, 38, 16, 34, 32, 36],
    labels: ['黔北遵义 865m', '川康雪山草地', '宁夏将台堡 1780m'],
    danger: '各自独立翻越四千米雪山与松潘泥炭草地',
    escape: '1936 年 10 月会宁、将台堡胜利会师',
    metrics: [
      ['将台堡海拔', '1780', 'm', '宁夏西吉将台堡，三大主力会师纪念地'],
      ['红一主线', '25000', '里', '纵横十一省通行里程表述'],
      ['随军女干部', '28—32', '人', '中央红军出发随队女红军统计区间'],
      ['会师跨度', '743', '天', '自 1934.10.10 瑞金出发至 1936.10.22 将台堡会师'],
    ],
    note: '不同方面军出发时间与行军里程不可简单横向混算。',
  },
  dispute: {
    lead: '大众读物常把李德简称为「长征唯一外国人」，这一简称在史实上并不严密。',
    topic: '为何必须把「唯一外籍者」严格修正为「唯一来自共产国际的德国军事顾问」？',
    leftName: '大众简称（唯一外国人）',
    leftText: '日常传播中常忽略东亚籍国际主义战士，将西洋面孔的李德直接称作唯一外籍参与者。',
    rightName: '档案严密口径（德国军事顾问）',
    rightText: '朝鲜籍毕士悌（干部团参谋长）、越南籍洪水（阮山，1955年中将）均全程参与长征，身份为红军指战员而非顾问。',
    verdict: '本专题严格采用「唯一来自共产国际的德国军事顾问」，补齐国际主义战士坐标。',
    conf: 'medium',
    note: '精确限定语是避免人物「之最」失真的关键。',
  },
});

const SCENE_PS_5 = buildOutlineScene({
  id: 'ps-5',
  code: '伍',
  shortTitle: '先抵陕北的孤军增员之师',
  fullTitle: '先抵陕北的孤军增员之师：红二十五军扩红奇迹与二万五千里算法考',
  date: '1934.11.16 — 1935.10.19',
  place: '河南罗山何家冲 — 鄂豫陕边 — 延川永坪镇 — 吴起镇',
  elev: 1340,
  routeProg: [0.9, 1.0],
  camera: { center: [108.85, 36.45], zoom: 6.35 },
  mapLabels: [
    { coord: [107.37, 35.33], text: '泾川' },
    { coord: [108.18, 36.93], text: '吴起镇 1340m' },
    { coord: [110.10, 36.87], text: '延川永坪镇' },
    { coord: [109.05, 36.10], text: '直罗镇' },
  ],
  graphics: [
    {
      id: 'r25-arrive',
      kind: 'arrow',
      side: 'red',
      path: [
        [107.37, 35.33],
        [107.64, 35.71],
        [110.10, 36.87],
      ],
      style: { width: 4800, headWidth: 12800, headLength: 11500, tailTaper: 0.65 },
      label: '红二十五军先抵陕北永坪会师',
      anim: [0.1, 0.85],
    },
    {
      id: 'r1-arrive',
      kind: 'arrow',
      side: 'red',
      path: [
        [106.20, 35.60],
        [107.31, 36.57],
        [108.18, 36.93],
      ],
      style: { width: 5200, headWidth: 13500, headLength: 12200, tailTaper: 0.65 },
      label: '中央红军抵吴起镇',
      anim: [0.35, 0.98],
    },
    {
      id: 'zhiluo-clash',
      kind: 'clash',
      side: 'red',
      coord: [109.05, 36.10],
      label: '直罗镇奠基礼战役',
      anim: [0.55, 1.0],
    },
  ],
  photo: 'zunyi-enlist-1935',
  photoCaption: '1935 年红军号召群众参军布告（国博藏）：边走边建政扩红，使红二十五军成为长征唯一增员之师',
  kickerStat: { from: '2980 人出发', to: '3400 余人抵陕北', label: '早中央红军一个月会师陕北，成为西北落脚大本营的开路先锋' },
  questions: {
    background: '哪支孤军先到陕北反而增员？',
    event: '永坪与吴起两条线怎样合拢？',
    detail: '二万五千里是怎么算出来的？',
    figures: '哪位政委倒在终点前一个月？',
    terrain: '跨越十一省为何落脚黄土高原？',
    dispute: '2.5万里与1.8万里因何并存？',
  },
  scale: {
    leftLabel: '红二十五军何家冲出发兵力',
    leftVal: '2980 人',
    rightLabel: '转战抵陕北永坪会师兵力',
    rightVal: '3400 余人',
    ratioLeft: 46,
    tag: '各路长征主力中唯一净增员部队 ｜ 提前一个月稳固陕北迎接党中央',
  },
  background: {
    verdict: '谁先到陕北站稳脚跟，谁就把「落脚西北」从报纸传闻变成实实在在的根据地。',
    prose:
      '1934 年 11 月红二十五军自大别山罗山何家冲孤军突围，一路在鄂豫陕边创建游击根据地、吸收青年参军，1935 年 9 月 15 日率先抵延川永坪镇同刘志丹陕北红军合编为红十五军团，随即取得劳山大捷迎接党中央。',
    callout: '军政委吴焕先在距离陕北会师不到一个月的泾川四坡村战斗中壮烈牺牲，年仅 28 岁',
    ledger: [
      ['最先到达', '1935.09.15', '红二十五军抵延川永坪镇，早中央红军 34 天'],
      ['唯一增员', '2980 → 3400+', '沿途创建鄂豫陕根据地扩红补兵'],
      ['奠基之战', '1935.11 直罗镇', '红一军团与红十五军团合力歼敌一〇九师'],
    ],
    note: '据《中国工农红军第二十五军战史》。',
  },
  event: {
    steps: [
      ['1934.11.16', '红二十五军自河南罗山何家冲西征', '血战方城独树镇冲破堵截，进入伏牛山与陕南'],
      ['1935.07—08', '获知中央红军北上消息主动西进策应', '威逼平凉牵制敌军，军政委吴焕先在泾川激战牺牲'],
      ['1935.09.15', '延川永坪镇与陕北红军胜利会师', '合编为红十五军团，徐海东任军团长、刘志丹任副军团长、程子华任政委'],
      ['1935.10—11', '中央红军抵吴起镇·直罗镇大捷', '徐海东主动分出五千大洋支援中央红军，合力完成西北奠基礼'],
    ],
    effect: '两支队伍一先一后合拢，彻底扭转西北战局',
    note: '会师与直罗镇日期据《中国共产党历史》第一卷。',
  },
  detail: {
    badge: '里程与战史双核校｜1935.10—11',
    takeaway: '行军实走里程 ⇀ 区别于图上折线最短距离',
    quote: '毛泽东在陕北总结：「根据红一军团团部汇编，最多的走了二万五千里。」这一数字包含了四渡赤水等大量穿插迂回与侦察往返。',
    source: '红一军团里程汇编与《长征记》',
    context: '理解「二万五千里」的关键在于区分作战部队的脚步实走里程与地图上的几何最短折线。',
    items: [
      ['红二十五军的五千块大洋', '中央红军刚抵陕北缺衣少款，徐海东从红十五军团全部七千大洋家底中拨出五千送交中央。', '徐海东回忆录'],
      ['倒在黎明前的 28 岁政委', '吴焕先在失去与中央电台联系下独立拍板西进策应，却在泾川四坡村掩护部队渡河时中弹牺牲。', '红二十五军战史'],
      ['红一军团团部逐日里程账', '1935 年底肖锋等参谋据红一军团直属队行军日记逐站累加，得出约二万五千里口径。', '长征里程考证'],
    ],
    conf: 'medium',
    note: '里程统计方法详见分歧维对照。',
  },
  figures: {
    lead: '平均年龄比中央红军更轻的“童子军”，与陕北本土红军共同撑起了西北大本营。',
    count: '红二十五军 2980 → 3400 余人｜合编红十五军团',
    list: [
      ['吴', '吴焕先', '28 岁｜红二十五军政委', '主导鄂豫陕建政与西进策应中央决断，牺牲于会师前夕'],
      ['徐', '徐海东', '35 岁｜红二十五军军长·红十五军团长', '身先士卒屡破围剿，慷慨解囊支援初抵陕北的党中央'],
      ['程', '程子华', '30 岁｜红二十五军军长·红十五军团政委', '受中央派遣赴大别山传达指示并率部完成战略转移'],
      ['刘', '刘志丹', '32 岁｜陕北红军与根据地创建人', '硕果仅存的西北苏区奠基者，1936 年东征三交镇牺牲'],
    ],
    note: '年龄按 1935 年计。',
  },
  terrain: {
    lead: '纵横闽赣粤湘桂黔滇川康甘陕十一省水系分水岭，最终在洛河与葫芦河交错的黄土塬站稳脚跟。',
    pts: [52, 36, 14, 28, 44, 42],
    labels: ['赣南 / 鄂豫皖起点', '川康高原脊线', '陕北吴起镇 1340m'],
    danger: '跨越长江、珠江、黄河三大流域分水岭',
    escape: '陕北沟壑黄土塬利于游击机动与东出抗日',
    metrics: [
      ['纵横省区', '11', '省', '中央红军途经闽赣粤湘桂黔滇川康甘陕'],
      ['通行总程', '25000', '里', '红一军团直属队行军累加口径（约 12500 km）'],
      ['吴起镇海拔', '1340', 'm', '洛河上游黄土梁峁沟壑地形'],
      ['先锋增员', '+420', '余人', '红二十五军抵永坪较出发净增兵员'],
    ],
    note: '西康当时单独建省，故通行记十一省。',
  },
  dispute: {
    lead: '关于中央红军长征里程，近年地理测算与 1935 年军团累加统计存在不同数字。',
    topic: '「二万五千里」与现代最短路径重测「约 1.8 万里」为何会并存？',
    leftName: '红一军团行军日记口径（二万五千里）',
    leftText: '计入前卫部队四渡赤水反复穿插、佯攻贵阳、侦察警戒与筹粮往返的实际脚步里程。',
    rightName: '主干路线折线重测口径（约 1.8 万余里）',
    rightText: '部分现代学者沿中央纵队主干驻地做单线连接测算，不含作战分队迂回往返，故数值偏低。',
    verdict: '本专题保留「二万五千里」历史通行代称，同时说明「作战分队实走总程」与「主干单线距离」的计量差异。',
    conf: 'medium',
    note: '两种算法各自度量不同对象，并非真伪对立。',
  },
});

/* ------------------------------------------------------------------
   专题三：文学作品（分镜联通幕） & 专题四：重要战役（决策视角联通幕）
   ------------------------------------------------------------------ */

const SCENE_LS_1 = buildOutlineScene({
  id: 'ls-1',
  code: '壹',
  shortTitle: '马背吟咏与西行漫记',
  fullTitle: '马背吟咏与西行漫记：从娄山关、六盘山诗词现场到伦敦双语传播',
  date: '1935.02 — 1938.02',
  place: '贵州娄山关 — 宁夏六盘山 — 陕北保安窑洞',
  elev: 2928,
  routeProg: [0.42, 0.96],
  camera: { center: [106.45, 32.15], zoom: 5.45 },
  mapLabels: [
    { coord: [106.83, 28.00], text: '娄山关（忆秦娥）' },
    { coord: [106.20, 35.60], text: '六盘山（清平乐）' },
    { coord: [108.75, 36.82], text: '保安（斯诺采访地）' },
  ],
  graphics: [
    {
      id: 'lit-arc',
      kind: 'arrow',
      side: 'red',
      path: [
        [106.83, 28.00],
        [103.58, 34.13],
        [106.20, 35.60],
        [108.75, 36.82],
      ],
      style: { width: 5800, headWidth: 14800, headLength: 13500, tailTaper: 0.65 },
      label: '从娄山关马背吟咏到陕北保安纪实访谈',
      anim: [0.15, 0.95],
    },
  ],
  photo: 'mao-1936',
  photoCaption: '1936 年埃德加·斯诺在陕北保安拍下的红军统帅肖像，随《红星照耀中国》传遍世界',
  kickerStat: { from: '1935 马背成诗', to: '1937 伦敦出版', label: '用紫色引文边界区分文学意象与军事档案，让感染力与证据链各司其职' },
  questions: {
    background: '诗词与史料该怎样划清边界？',
    event: '马背吟词怎样传到伦敦出版？',
    detail: '同一首词与纪实为何有异文？',
    figures: '诗人记者小说家各写哪一面？',
    terrain: '娄山关与六盘山怎入诗词意象？',
    dispute: '西行漫记引伦敦版还是中译本？',
  },
  scale: {
    leftLabel: '行军现场一手诗词与口述',
    leftVal: '1935—1936',
    rightLabel: '伦敦与上海双语纪实出版',
    rightVal: '1937—1938',
    ratioLeft: 50,
    tag: '框架联通预览：本分支按「诗词现场、纪实之始、史诗重构」分期推进深研',
  },
  background: {
    verdict: '文学让二万五千里进入人类共同记忆，但诗学概数与战史考据之间必须画清标尺。',
    prose:
      '毛泽东在娄山关、草地出山与六盘山马背上吟成的词句，与 1936 年美国记者斯诺突破封锁进入陕北保安写就的《红星照耀中国》，共同构成了世界认识长征最早的两扇窗口。',
    callout: '凡引述诗词与纪实译本，一律注明定稿年份或具体出版版次',
    ledger: [
      ['诗词现场', '娄山关·六盘山', '对应二渡赤水首捷与抵达陕北前最后一座大山'],
      ['外部纪实', '斯诺 1936 访谈', '首次向英语世界披露长征完整亲历口述与影像'],
      ['筹备状态', '框架联通幕', '待后续按单篇诗词与中英版本逐篇扩充一手校勘'],
    ],
    note: '本幕为文学分支框架联通示范。',
  },
  event: {
    steps: [
      ['1935.02', '二渡赤水再克娄山关赋《忆秦娥》', '「雄关漫道真如铁，而今迈步从头越」定格遵义会后首场大捷'],
      ['1935.09—10', '越岷山、过六盘山连成《七律》《清平乐》', '距离吴起镇不足两周，凝练「万水千山只等闲」意象'],
      ['1936.07—10', '埃德加·斯诺深入陕北保安采访四个月', '记录毛泽东长征自述并搜集红军指战员征文《长征记》'],
      ['1937.10—1938.02', '伦敦 Gollancz 版与上海复社《西行漫记》问世', '冲破新闻封锁，长征首次成为世界级历史叙事'],
    ],
    effect: '把一场绝地突围转化为跨语种传播的精神图腾',
    note: '出版时间据《红星照耀中国》版本目录。',
  },
  detail: {
    badge: '马背收官词作｜1935.10 六盘山',
    takeaway: '诗学意象重气魄 ⇀ 史料引证须核版次',
    quote: '「天高云淡，望断南飞雁。不到长城非好汉，屈指行程二万。」',
    source: '毛泽东《清平乐·六盘山》（人民文学出版社定稿本）',
    context: '初稿原名《长征谣》，至延安及建国后公开发表时历经字句锤炼，体现从行军口占到格律定稿的演变。',
    items: [
      ['「屈指行程二万」的修辞边界', '词中“二万”系合辙押韵之概数，不能反向拿诗歌字面否定战史二万五千里统计。', '《毛泽东诗词集》注释'],
      ['《长征记》亲历者集体书写', '1936 年丁玲、徐特立、杨成武等百余亲历者在陕北撰稿汇编，比外媒更早留存鲜活细节。', '1937《红军长征记》原编本'],
      ['中英双版本增删对照', '1938 上海“复社”集体赶译改名《西行漫记》以避审查，与伦敦初版章节互有出入。', '版本文献考'],
    ],
    note: '后续扩充将逐首对比初稿异文与公开发表定稿。',
  },
  figures: {
    lead: '马背上的统帅诗人、闯入封锁线的外国记者与集体执笔的青年亲历者。',
    count: '4 类核心书写视角｜中英双语传播链',
    list: [
      ['毛', '毛泽东', '亲历统帅·诗人', '以古典词牌凝练金沙水拍、大渡桥横与六盘秋色'],
      ['斯', '埃德加·斯诺', '美国记者', '1936 年赴保安深度访谈，拍下戴八角帽的毛泽东经典肖像'],
      ['丁', '丁玲·徐特立等', '《红军长征记》编撰群', '1936 年征集百篇将士一手口述，保存最原始行军生活肌理'],
      ['胡', '胡愈之等', '上海「复社」译者群', '孤岛时期合力赶译《西行漫记》，促成国内广泛传播'],
    ],
    note: '文学分支人物侧重文本生产链角色。',
  },
  terrain: {
    lead: '大娄山险隘、岷山千里雪与六盘山黄土脊线，构成了长征诗词的三大地理坐标。',
    pts: [46, 34, 14, 18, 38, 44],
    labels: ['娄山关 1440m', '岷山雪线', '六盘山 2928m → 保安'],
    danger: '手稿传抄异文与审查改译易混淆原貌',
    escape: '建立创作地标＋版本年表双重锚点',
    metrics: [
      ['娄山关高程', '1440', 'm', '《忆秦娥·娄山关》实地隘口'],
      ['六盘山高程', '2928', 'm', '《清平乐·六盘山》翻越山脊'],
      ['保安访谈期', '4', '个月', '1936 年 7 至 10 月斯诺驻留陕北'],
      ['亲历征文集', '100+', '篇', '1937 年编成《红军长征记》两卷本'],
    ],
    note: '高程与主图诗词节点一一对应。',
  },
  dispute: {
    lead: '引用斯诺名著时，1937 伦敦初版与 1938 上海中译本《西行漫记》存在内容出入。',
    topic: '史料核证应优先依据 1937 伦敦英文版还是 1938 复社中译本？',
    leftName: '1937 伦敦 Gollancz 初版',
    leftText: '保留斯诺英文原稿结构，1968 年作者又作修订注释版。',
    rightName: '1938 上海复社《西行漫记》中译本',
    rightText: '胡愈之等译者据斯诺提供的补充材料有所增订，同时为适应孤岛出版环境改换书名与个别措辞。',
    verdict: '本专题引述时逐条标明具体版次与出版年，涉及中共文件转译处优先回查中文原始档案。',
    conf: 'high',
    note: '双版本互参可还原 1937—1938 传播现场。',
  },
});

const SCENE_BS_1 = buildOutlineScene({
  id: 'bs-1',
  code: '壹',
  shortTitle: '四渡赤水至巧渡金沙',
  fullTitle: '四渡赤水至巧渡金沙：密电破译、贵阳佯攻与七只木船的决策闭环',
  date: '1935.01.19 — 1935.05.09',
  place: '赤水河谷 — 贵阳城郊 — 云南皎平渡',
  elev: 1050,
  routeProg: [0.38, 0.56],
  camera: { center: [105.65, 27.35], zoom: 6.35 },
  plotScale: 2.3,
  detailTerrain: 'sidu',
  hydro: { ...chishuiHydrography, jinsha: jinshaDaduHydrography.jinsha },
  primaryHydro: ['chishui', 'wujiang', 'jinsha'],
  mapLabels: siduChishui.mapLabels,
  graphics: siduChishui.phases[4]?.graphics ?? siduChishui.phases[0].graphics,
  photo: 'luding-bridge',
  photoCaption: '川黔滇深切峡谷水系：主图剧场演播空间态势，本分支拆解电文情报与渡口吞吐硬约束',
  kickerStat: { from: '3.7 万对 40 万', to: '7 船渡九昼夜', label: '军委二局密电破译＋兵临贵阳调出滇军，零伤亡跳出四十万合围圈' },
  questions: {
    background: '主图有剧场，本支补哪块拼图？',
    event: '百日四渡怎样把追兵甩在身后？',
    detail: '木船佯攻与破译哪三样制胜？',
    figures: '红军指挥部怎样隔空调动蒋军？',
    terrain: '赤水与金沙渡口怎样决定生死？',
    dispute: '四渡日期为何电令与方志不同？',
  },
  scale: {
    leftLabel: '川黔滇机动中央红军',
    leftVal: '约 3.7 万',
    rightLabel: '国民党军四面合围总兵力',
    rightVal: '40 万+',
    ratioLeft: 9,
    tag: '分工协同：主图「战役剧场」演空间进退，本专题挖「凭什么这样下决心」',
  },
  background: {
    verdict: '以一敌十的穿插奇迹不是凭空神算，而是情报单向透明与渡口时间差精密咬合的结果。',
    prose:
      '土城青杠坡因敌情误判受挫后，毛泽东当机立断放弃强渡长江原案，在赤水河两岸四次换向调动薛岳与各省地方军，最终南渡乌江虚晃贵阳，诱使蒋介石亲调滇军东援、抽空金沙江防线。',
    callout: '点击右上角「返回主图沙盘」可无缝切入主图六大战役高精度全屏推演',
    ledger: [
      ['兵力悬殊', '3.7 万 vs 40 万', '国民党军川滇黔湘与中央军五方合围'],
      ['制胜暗线', '军委二局技侦', '曾希圣、曹祥仁部持续破译敌军调动密电'],
      ['渡江咽喉', '皎平渡 7 只木船', '刘伯承坐镇渡口，九天九夜渡完数万大军'],
    ],
    note: '兵力与阶段同主图 sidu-chishui.ts 严格对齐。',
  },
  event: {
    steps: [
      ['01.29', '土城撤出战斗·一渡赤水入川南', '发现川军实际兵力远超预判，果断西渡赤水集结扎西'],
      ['02.18—28', '二渡赤水回师黔北克娄山关、遵义', '乘黔北空虚打响长征最大胜仗，歼敌吴奇伟、王家烈部'],
      ['03.16—22', '茅台三渡诱敌西调·旋即秘密四渡南下', '大张旗鼓西渡引蒋军扑向川南，主力悄然折返东渡南跨乌江'],
      ['04.02—05.09', '兵临贵阳调出滇军·皎平渡巧渡金沙江', '乘云南空虚直插金沙江，追兵赶到江岸时红军已毁船北去'],
    ],
    effect: '百日机动彻底跳出四十万大军包围圈，变战略被动为主动',
    note: '四渡节点与主图路线分段 r1-06 至 r1-10 完全同源。',
  },
  detail: {
    badge: '情报与渡口硬约束｜1935.01—05',
    takeaway: '二局破译密电 ＋ 贵阳攻心调滇 ⇀ 七船九昼夜零伤亡渡江',
    quote: '朱德曾言：「没有二局，长征是很难想象的。」精准掌握敌各纵队每日驻地接合部，才敢在十几公里空隙间大军穿插。',
    source: '《四渡赤水战史》与军委二局史料',
    context: '脱离情报与渡口船只吞吐量空谈机动，会把极其惊险的科学决策神化为不可复盘的玄学。',
    items: [
      ['二局灯笼下的密电透明', '无论行军多急，二局侦收破译从不间断，使毛泽东对敌纵队空隙了如指掌。', '长征无线电技侦史料'],
      ['攻贵阳是假，调滇军是真', '算准蒋介石本人正在贵阳督战惜命，虚逼城郊即令其急调孙渡滇军东援护驾。', '《中国共产党历史》第一卷'],
      ['七只木船的吞吐极限算账', '两百米急流无法架桥，若非把追兵甩开三五天路程，单凭七只船绝无可能渡完三万人。', '刘伯承回忆录'],
    ],
    note: '后续战役扩充将沿同一「情报—地形—吞吐量」模型展开。',
  },
  figures: {
    lead: '一边是提着马灯读破译电报的流动指挥所，一边是坐镇贵阳被牵着鼻子调兵的统帅部。',
    count: '新三人团（毛·周·王）成型后的巅峰机动代表作',
    list: [
      ['毛', '毛泽东', '41 岁｜新三人团核心', '提出「打得赢就打，打不赢就走」，主导四渡赤水与佯攻贵阳'],
      ['周', '周恩来', '37 岁｜军委副主席', '彻夜核算各军团行军里程表与渡口衔接时刻'],
      ['刘', '刘伯承', '43 岁｜干部团上级·渡江司令', '率干部团奇袭夺取皎平渡，严密组织九昼夜船渡秩序'],
      ['曾', '曾希圣', '31 岁｜中革军委二局局长', '主持破译国民党军往来密电，提供穿插机动核心耳目'],
    ],
    note: '新三人团于 1935 年 3 月鸭溪、苟坝前后正式确立。',
  },
  terrain: {
    lead: '赤水河与金沙江皆属深切峡谷水系，控制寥寥可数的渡口与木船即是控制全军命脉。',
    pts: [48, 64, 42, 58, 72, 36],
    labels: ['赤水河谷（宽约100m）', '贵阳东郊佯攻点', '金沙江皎平渡（宽约200m）'],
    danger: '两岸绝壁无处涉渡，追兵一旦压岸即成背水死战',
    escape: '七船昼夜轮渡九天，赶在追兵抵达前全军北上会理',
    metrics: [
      ['赤水河宽', '100—160', 'm', '土城、元厚、太平渡、茅台四处核心渡口'],
      ['金沙江宽', '约 200', 'm', '皎平渡水急浪高，不可架设浮桥'],
      ['摆渡船只', '7', '只木船', '当地船工轮班划桨九昼夜未损一人一马'],
      ['机动纵深', '约 500', 'km', '往返川黔滇三省边界调动四十万敌军'],
    ],
    note: '水文特征据《长征记》第九、十章。',
  },
  dispute: {
    lead: '四渡赤水各次渡河的起止日期，在军委电令时点与渡口地方志之间常有一两天差异。',
    topic: '为何四渡赤水起止日期在不同年表中有一至两天的出入？',
    leftName: '军委下达渡河电令日口径',
    leftText: '以中革军委签发渡河万急电与先头部队开渡日计（如一渡起于 1 月 29 日凌晨）。',
    rightName: '全军后卫渡毕收桥日口径',
    rightText: '地方史志常计入后卫军团掩护渡毕、拆毁浮桥的完整区间（如二渡跨 2 月 18—21 日）。',
    verdict: '本专题统一以军委开渡日为锚点并标明多日渡河区间，消除单点日期误读。',
    conf: 'medium',
    note: '数万人过河必跨数昼夜，起算点与收尾点天然相差一至三天。',
  },
});

/* ------------------------------------------------------------------
   卷宗条目与权威书目（供「史料卷宗」弹窗检索阅读）
   ------------------------------------------------------------------ */

const MEETINGS_ARCHIVE: ArchiveEntry[] = [
  {
    title: '1934.12.12｜通道紧急会议（湖南通道县溪镇）',
    category: '方向初转',
    summary: '采纳毛泽东避实就虚西入贵州建议，跳出湘西二十万敌军五路口袋阵；未留正式书面纪要。',
    source: '《中国共产党历史》第一卷',
    conf: 'medium',
  },
  {
    title: '1934.12.18｜黎平政治局会议（贵州黎平翘街胡荣顺铺）',
    category: '旗舰精研｜书面定策',
    summary:
      '通过《中央政治局关于战略方针之决定》（原件抬头“中共政治局决定”）：明确过去在湘西创立新苏区已不可能且不适宜，新根据地最初应以遵义为中心；19 日撤红八军团、合编刘陈叶军委纵队。',
    source: '中央档案馆藏原件（1934.12.18）',
    conf: 'high',
  },
  {
    title: '1934.12.31—1935.01.01｜猴场跨年政治局会议（贵州瓮安宋家湾）',
    category: '旗舰精研｜程序收权',
    summary:
      '否定博古、李德拒不过乌江主张，通过《关于渡江后新的行动方针的决定》，硬性规定「关于作战方针以及作战时间与地点的选择，军委必须在政治局会议上做报告」，提前两周终结李德独断。',
    source: '《中共中央政治局关于渡江后新的行动方针的决定》',
    conf: 'high',
  },
  {
    title: '1935.01.01—01.06｜突破乌江天险（江界河·回龙场·茶山关）',
    category: '旗舰精研｜行动兑现',
    summary:
      '红四团毛振华五勇士暗夜潜伏北岸奇袭，赵章成三炮破敌，军民以竹筐卵石“狼牙锚”在超 2m/s 急流架通竹排门板浮桥，打开遵义大门。',
    source: '《求是》耿飚口述｜《杨成武回忆录》｜《红星报》',
    conf: 'high',
  },
  {
    title: '1935.01.15—17｜遵义政治局扩大会议（遵义子尹路柏辉章公馆）',
    category: '组织转折',
    summary: '集中检讨第五次反“围剿”军事指挥错误，增选毛泽东为政治局常委，取消三人团，仍由朱德、周恩来为军事指挥者。',
    source: '陈云《遵义政治局扩大会议传达提纲》手稿',
    conf: 'high',
  },
  {
    title: '1935.02.05—09｜扎西会议（云南威信）',
    category: '文本定稿',
    summary: '正式通过张闻天起草的《遵义会议决议》，张闻天代替博古负总责，全军精简缩编后回师二渡赤水。',
    source: '《遵义会议文献》',
    conf: 'high',
  },
  {
    title: '1935.05.12 & 06.26｜会理会议与两河口会议',
    category: '北上共识',
    summary: '会理平息「走弓背路」疑虑抢渡大渡河；两河口正式确立集中主力北上创建川陕甘苏区方针。',
    source: '《中共中央关于一、四方面军会合后的战略方针之决定》',
    conf: 'high',
  },
  {
    title: '1935.09.12 & 12.17｜俄界会议与瓦窑堡会议',
    category: '收官与新局',
    summary: '俄界整编陕甘支队闯过腊子口，哈达铺阅报定址陕北；瓦窑堡确立全民族抗日统一战线策略方针。',
    source: '《瓦窑堡会议决议》｜《论反对日本帝国主义的策略》',
    conf: 'high',
  },
];

const PEOPLE_ARCHIVE: ArchiveEntry[] = [
  {
    title: '年龄最长｜徐特立（57 岁出发）',
    category: '四老之首',
    summary: '1877 年生，苏维埃教育部副部长，让马披衣拄竹杖走完全程；1937 年毛泽东致信祝六十寿辰。',
    source: '《毛泽东书信选集》｜将帅与干部履历',
    conf: 'high',
  },
  {
    title: '年龄最小候选｜向轩（9 岁出发）与王新兰（11 岁）',
    category: '多源互证',
    summary: '向轩 1926 年生、1935 年随红二方面军出发、1955 年授中校；因口述中另有多名少年号兵竞争，头衔挂存疑。',
    source: '红二方面军人物档案',
    conf: 'disputed',
  },
  {
    title: '唯一开国女将｜李贞（1955 年授少将）',
    category: '性别样本',
    summary: '六岁童养媳出身，随红二方面军走完全程，1955 年成为首次授衔唯一女性将官。',
    source: '《中国人民解放军将帅名录》',
    conf: 'high',
  },
  {
    title: '唯一外籍军事顾问｜李德（奥托·布劳恩）',
    category: '限定词核校',
    summary: '共产国际派驻德国军事顾问；队伍另有朝鲜籍毕士悌、越南籍洪水等指战员，故严守顾问身份限定词。',
    source: '《中国共产党历史》第一卷',
    conf: 'high',
  },
  {
    title: '最先抵陕北且唯一增员｜红二十五军（2980 → 3400+）',
    category: '部队极值',
    summary: '1935 年 9 月 15 日先抵延川永坪镇会师，早中央红军一个月，净增四百余人。',
    source: '《中国工农红军第二十五军战史》',
    conf: 'high',
  },
  {
    title: '平均年龄与随军女红军｜区间统计纪律',
    category: '人口学边界',
    summary: '普通士兵年龄记 18—22 岁抽样区间；中央红军随军女红军记 28—32 人区间；抵吴起镇记 7000 余人（6000—8000 区间）。',
    source: '《长征记》统计口径',
    conf: 'medium',
  },
];

export const TOPIC_BRANCHES: Record<TopicId, TopicBranch> = {
  meetings: {
    id: 'meetings',
    title: '重要会议',
    subtitle: '九次屋檐下的争论，如何一格格掰转生死航向',
    defaultSceneId: 'ms-2',
    scenes: [SCENE_MS_1, LIPING_HOUCHANG_SCENE, SCENE_MS_3, SCENE_MS_4, SCENE_MS_5],
    archiveEntries: MEETINGS_ARCHIVE,
    bibliography: [
      {
        title: '《中央政治局关于战略方针之决定》（1934 年 12 月 18 日黎平会议原件）',
        publisher: '中央档案馆藏 / 新华网刊印本',
        url: 'http://www.ce.cn/xwzx/gnsz/szyw/200705/21/t20070521_11436899.shtml',
      },
      {
        title: '《黎平会议，确立新的战略行动方针》（中央档案馆赵涓述）',
        publisher: '《光明日报》档案里的长征记忆专栏',
        url: 'https://epaper.gmw.cn/gmrb/html/content/202609/11/content_24770.html',
      },
      {
        title: '《为何猴场会议上解除李德军事指挥权？》（姜廷玉撰）',
        publisher: '中共中央党史和文献研究院官网',
        url: 'https://www.dswxyjy.org.cn/BIG5/n1/2016/0920/c396980-28727611.html',
      },
      {
        title: '《猴场会议：“伟大转折的前夜”》（含耿飚乌江架桥口述与《红星报》史料）',
        publisher: '求是杂志社调研组 / 求是网',
        url: 'https://www.qstheory.cn/laigao/ycjx/2021-03/20/c_1127234738.htm',
      },
      {
        title: '《乌江天险重飞渡：彪炳史册的革命壮举》（含《杨成武回忆录》与三渡口考述）',
        publisher: '中国军网 / 解放军报',
        url: 'http://www.81.cn/js_208592/10213181.html',
      },
      {
        title: '《中国共产党历史》第一卷、《红军长征史》、《遵义会议文献》',
        publisher: '中共中央党史研究室 / 人民出版社',
      },
    ],
  },

  people: {
    id: 'people',
    title: '人物之最',
    subtitle: '从 57 岁先生到 9 岁勤务兵，把宏观数字还原成具体的人',
    defaultSceneId: 'ps-1',
    scenes: [SCENE_PS_1, SCENE_PS_2, SCENE_PS_3, SCENE_PS_4, SCENE_PS_5],
    archiveEntries: PEOPLE_ARCHIVE,
    bibliography: [
      { title: '《中国共产党历史》第一卷', publisher: '中共中央党史研究室' },
      { title: '《长征记》', publisher: '曲爱国、张从田著，华夏出版社 2016' },
      { title: '《中国人民解放军将帅名录》', publisher: '解放军出版社' },
      { title: '《中国工农红军第二十五军战史》', publisher: '解放军出版社' },
    ],
  },

  literature: {
    id: 'literature',
    title: '文学作品',
    subtitle: '马背诗词、保安访谈与双语版本流变（框架联通幕）',
    defaultSceneId: 'ls-1',
    scenes: [SCENE_LS_1],
    archiveEntries: [
      {
        title: '《忆秦娥·娄山关》与《清平乐·六盘山》',
        category: '马背诗词现场',
        summary: '分别定格 1935 年 2 月二渡赤水娄山关大捷与 10 月翻越最后一座大山六盘山。',
        source: '《毛泽东诗词集》中央文献研究室编',
        conf: 'high',
      },
      {
        title: '斯诺《红星照耀中国》（1937 伦敦版 / 1938 复社中译本）',
        category: '跨语种纪实',
        summary: '首次向世界完整披露毛泽东长征口述与保安影像；引述须区分英文初版与上海复社增译本。',
        source: '版本文献核校',
        conf: 'high',
      },
    ],
    bibliography: [
      { title: '《毛泽东诗词集》', publisher: '中共中央文献研究室编' },
      { title: '《红军长征记》（1937 年亲历者原始征文汇编）', publisher: '人民出版社影印/校勘本' },
      { title: 'Edgar Snow, Red Star Over China (1937) /《西行漫记》（1938 复社版）', publisher: 'Victor Gollancz / 复社' },
    ],
  },

  battles: {
    id: 'battles',
    title: '重要战役',
    subtitle: '以密电破译与渡口吞吐量补齐主图剧场的「决策视角」',
    defaultSceneId: 'bs-1',
    scenes: [SCENE_BS_1],
    archiveEntries: [
      {
        title: '四渡赤水与巧渡金沙江｜情报与船渡吞吐闭环',
        category: '决策视角示范',
        summary: '军委二局持续破译密电掌握接合部空隙，佯攻贵阳调动滇军东援，凭皎平渡 7 只木船九昼夜零伤亡脱险。',
        source: '《四渡赤水战史》｜《长征记》第八至十章',
        conf: 'high',
      },
    ],
    bibliography: [
      { title: '《长征记》第八至十章「四渡赤水与巧渡金沙江」', publisher: '华夏出版社 2016' },
      { title: '主图六大战役高精度动态沙盘', publisher: '点击右上角「返回主图沙盘」直达', url: './index.html' },
    ],
  },
};
