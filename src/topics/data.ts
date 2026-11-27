/**
 * 长征专题（专题分支）内容模型与数据。
 *
 * 与主图共用同一条史观：每一条结论都要能追到出处，不确定的地方标出来，
 * 不把"通行说法"写成"确凿事实"。
 *
 * 内容组织成「背景梳理 → 事件还原 → 细节解析」三层，每一层由 block 拼装：
 * 正文段落、纪录卡、会议链、图片、引文、数字表、细节卡、分歧说明、出处。
 */

export type Confidence = 'high' | 'medium' | 'disputed';

export interface SourceRef {
  title: string;
  publisher?: string;
  url?: string;
}

/** 地图伴随面板上的一个点（来自纪录卡或会议链） */
export interface TopicPoint {
  id: string;
  name: string;
  coord: [number, number];
  date?: string;
  meta?: string;
}

export type Block =
  | { type: 'prose'; paragraphs: string[] }
  | { type: 'records'; items: RecordItem[] }
  | { type: 'chain'; items: ChainItem[] }
  | { type: 'figure'; image: string; caption: string; credit: string }
  | { type: 'quote'; lines: string[]; cite: string }
  | { type: 'facts'; title?: string; rows: { label: string; value: string; note?: string }[] }
  | { type: 'detail'; tag?: string; title: string; paragraphs: string[]; source?: SourceRef[] }
  | { type: 'dispute'; text: string }
  | { type: 'sources'; items: SourceRef[] };

/** 纪录卡：「之最」条目 */
export interface RecordItem {
  id: string;
  /** 纪录名的短标签，如「年龄最长」 */
  label: string;
  /** 纪录持有者 */
  holder: string;
  /** 数值，如「57」 */
  value: string;
  /** 单位，如「岁」 */
  unit?: string;
  /** 一句话说明 */
  summary: string;
  /** 图上位置（可选） */
  coord?: [number, number];
  place?: string;
  confidence: Confidence;
  dispute?: string;
}

/** 会议链条目 */
export interface ChainItem {
  id: string;
  date: string;
  name: string;
  place: string;
  coord: [number, number];
  decision: string;
  consequence: string;
  confidence: Confidence;
  dispute?: string;
}

export interface Section {
  id: string;
  /** 章节性质：决定小标题的样式与左侧竖线颜色 */
  kicker: '缘起' | '背景梳理' | '事件还原' | '细节解析' | '余论';
  title: string;
  lead?: string;
  blocks: Block[];
}

export interface Topic {
  id: string;
  /** 左栏导航名 */
  nav: string;
  /** 副题（导航下的小字） */
  navSub: string;
  title: string;
  dek: string;
  /** 篇幅与条目数等，写在扉页 */
  stats: { label: string; value: string }[];
  hero?: { image: string; caption: string; credit: string };
  sections: Section[];
  /** 尚未展开的专题：只给筹备说明与提纲 */
  plan?: { note: string; outline: string[] };
}

// ---------------------------------------------------------------- 出处常量

const SRC = {
  dsj: { title: '《中国共产党历史》第一卷', publisher: '中共中央党史研究室' },
  changzhengji: {
    title: '《长征记》',
    publisher: '曲爱国、张从田著，华夏出版社 2016',
  },
  people: {
    title: '人民网·中国共产党新闻网党史资料',
    publisher: '人民网',
    url: 'https://cpc.people.com.cn/',
  },
  xinhua90: {
    title: '而今迈步从头越——写在中央红军长征出发 90 周年之际',
    publisher: '新华社 / 中国政府网',
    url: 'https://www.gov.cn/yaowen/liebiao/202410/content_6980609.htm',
  },
  zunyiMemorial: {
    title: '遵义会议纪念馆陈列与解说资料',
    publisher: '遵义会议纪念馆',
  },
  chenyun: {
    title: '《遵义政治局扩大会议传达提纲》（陈云手稿）',
    publisher: '收入《遵义会议文献》，人民出版社',
  },
  maoshi: { title: '《毛泽东诗词集》', publisher: '中共中央文献研究室编' },
};

// ---------------------------------------------------------------- 专题一：人物之最

const people: Topic = {
  id: 'people',
  nav: '人物之最',
  navSub: '谁走得最远，谁年纪最小',
  title: '人物之最',
  dek:
    '一场远征里，数字比形容词诚实。谁年纪最大，谁最小，谁走得最远，谁最先到——把这些人放回他们的岁数与位置，长征才从"一支队伍"变回"一群具体的人"。',
  stats: [
    { label: '纪录条目', value: '10' },
    { label: '深度人物', value: '3' },
    { label: '时间跨度', value: '743 天' },
  ],
  hero: {
    image: 'mao-1936',
    caption: '红军时期的毛泽东，埃德加·斯诺 1936 年摄于陕北保安。这张照片让世界第一次看见这支队伍的样子。',
    credit: 'Edgar Snow（公有领域）',
  },
  sections: [
    {
      id: 'p-intro',
      kicker: '缘起',
      title: '为什么用"之最"讲人物',
      lead: '长征的宏观叙事容易把人变成数字。',
      blocks: [
        {
          type: 'prose',
          paragraphs: [
            '常见的长征叙述里，人是被合并的：8.6 万人出发，3 万余人渡过湘江，7000 余人到达陕北。数字当然重要，但它把每一个具体的人抹平成同一个量。',
            '"之最"是另一种进入方式：找一个极端值，然后顺着这个极端值往回看。为什么 57 岁的人会在这条路上？为什么 9 岁的孩子也在？为什么唯一的女将军出在红二方面军？每一条纪录背后都藏着一段组织史与一个人的处境。',
            '这一篇收录 10 条纪录，其中 3 条做了完整的人物小传。凡口径不一的地方，照旧标出来——"最"这个字，本身就是最容易被夸张的地方。',
          ],
        },
        {
          type: 'facts',
          title: '口径说明',
          rows: [
            { label: '年龄计算基准', value: '1934 年 10 月（中央红军出发）', note: '红二、红四方面军出发更晚，单独注明' },
            { label: '兵力数字', value: '取《长征记》与党史第一卷口径' },
            { label: '存疑标记', value: '金色「待考」/「存疑」徽章', note: '与主图节点同一套标记' },
          ],
        },
      ],
    },
    {
      id: 'p-records',
      kicker: '事件还原',
      title: '十条纪录',
      lead: '从最长者到最小的孩子。点击任意一条，右侧地图会指向它发生的位置。',
      blocks: [
        {
          type: 'records',
          items: [
            {
              id: 'r-oldest',
              label: '年龄最长',
              holder: '徐特立',
              value: '57',
              unit: '岁',
              summary:
                '1877 年生，1934 年 10 月出发时 57 岁。长征四老（徐特立、谢觉哉、林伯渠、董必武）中最年长的一位，全程走到陕北。',
              coord: [108.18, 36.93],
              place: '陕北吴起镇（终点）',
              confidence: 'high',
            },
            {
              id: 'r-youngest',
              label: '年龄最小',
              holder: '向轩',
              value: '9',
              unit: '岁',
              summary:
                '贺龙的外甥，1926 年生。1935 年 11 月随红二、六军团长征，时年 9 岁，是回忆材料里年龄最小的长征者之一。',
              coord: [110.16, 29.4],
              place: '湖南桑植（红二方面军出发地）',
              confidence: 'disputed',
              dispute:
                '「最小」无法严格考证：红军中有多名 9—11 岁的勤务兵、号兵、宣传员，回忆录各自称"最小"。另一常见说法是女红军王新兰（1924 年生）11 岁随红四方面军长征。本条取向轩，因其亲属关系与出生年份可交叉核实。',
            },
            {
              id: 'r-women',
              label: '随军女红军',
              holder: '中央红军',
              value: '30',
              unit: '人',
              summary:
                '中央红军出发时随军女红军约 30 人，邓颖超、康克清、蔡畅、贺子珍、刘英等都在其中；抵达陕北时已不足原数之半。',
              coord: [115.41, 25.95],
              place: '江西于都（中央红军出发地）',
              confidence: 'medium',
              dispute:
                '人数在 30 人上下浮动，各资料有 28—32 人的不同说法；"到达陕北不足半数"是通行表述，缺少逐人名单支撑，此处不给出确定数字。',
            },
            {
              id: 'r-general',
              label: '唯一女将军',
              holder: '李贞',
              value: '1',
              unit: '位',
              summary:
                '红二方面军出身，走完长征。1955 年授少将军衔，是新中国第一位、也是当时唯一一位女将军。',
              coord: [106.3, 35.63],
              place: '宁夏将台堡（红二方面军会师地）',
              confidence: 'high',
            },
            {
              id: 'r-first',
              label: '最先到达陕北',
              holder: '红二十五军',
              value: '1935.9.15',
              summary:
                '1934 年 11 月自河南罗山何家冲出发，1935 年 9 月 15 日到达陕北永坪，与红二十六、二十七军会师，被称为"长征先锋"。',
              coord: [109.87, 36.94],
              place: '陕西延川永坪',
              confidence: 'high',
            },
            {
              id: 'r-farthest',
              label: '行程最远',
              holder: '红一方面军',
              value: '二万五千里',
              summary:
                '中央红军自于都出发至吴起镇，纵横 11 个省，行程二万五千里——"长征"这个名字正来自这一条。',
              coord: [116.03, 25.89],
              place: '江西瑞金',
              confidence: 'medium',
              dispute:
                '"二万五千里"是政治表述与里程估算的合成：不同部队、不同路线、不同计量方式（是否计入迂回、侦察、筹粮往返）都会改变结果。学界对具体里程有讨论，但作为中央红军行程的通行代称没有问题。',
            },
            {
              id: 'r-cost',
              label: '损失最重',
              holder: '湘江战役',
              value: '8.6 万 → 3 万',
              summary:
                '1934 年 11 月 27 日至 12 月 1 日，三十公里渡口上的五日血战，中央红军由出发时的 8.6 万余人锐减至 3 万余人。',
              coord: [110.63, 25.86],
              place: '广西兴安界首至全州',
              confidence: 'high',
            },
            {
              id: 'r-survivors',
              label: '到达陕北',
              holder: '中央红军',
              value: '7000',
              unit: '余人',
              summary:
                '1935 年 10 月 19 日抵达吴起镇时，中央红军（陕甘支队）只剩 7000 余人。',
              coord: [108.18, 36.93],
              place: '陕西吴起镇',
              confidence: 'medium',
              dispute: '数字在 6000—8000 人之间浮动，取《长征记》常用口径 7000 余人。',
            },
            {
              id: 'r-foreigner',
              label: '唯一外籍顾问',
              holder: '李德（奥托·布劳恩）',
              value: '1',
              unit: '人',
              summary:
                '共产国际派来的军事顾问，德国人，1932 年到中央苏区，全程随中央红军长征，1939 年离华。第五次反"围剿"的错误指挥与他直接相关。',
              coord: [106.92, 27.72],
              place: '贵州遵义',
              confidence: 'high',
            },
            {
              id: 'r-age',
              label: '平均年龄',
              holder: '红军战士',
              value: '不足 20',
              unit: '岁',
              summary:
                '常见表述是"红军战士平均年龄不足 20 岁，干部平均 25 岁左右"。师以上干部多为二十几岁：林彪 27 岁、聂荣臻 35 岁、彭德怀 36 岁。',
              coord: [115.41, 25.95],
              place: '江西于都',
              confidence: 'disputed',
              dispute:
                '全军并无当年的人口学统计，这一数字来自回忆与抽样整理，不同来源差异较大（18—22 岁区间都出现过）。干部年龄可用授衔与生卒年核对，士兵年龄不可。',
            },
          ],
        },
      ],
    },
    {
      id: 'p-depth',
      kicker: '细节解析',
      title: '三个人，三个极端',
      lead: '纪录只有意义，当你能说出那个人当天在做什么。',
      blocks: [
        {
          type: 'detail',
          tag: '57 岁',
          title: '徐特立：把马让出去的老先生',
          paragraphs: [
            '徐特立是毛泽东在湖南省立第一师范时的老师。1934 年出发时他 57 岁，是队伍里最年长的人之一，身份是中华苏维埃共和国教育部副部长。',
            '组织上给他配了马。据多方回忆，他常把马让给伤病员，自己拄一根竹杖走；过雪山时，他把棉衣披在年轻人身上。这些细节来自身边人员的回忆，具体到某一天的记录并不完整，但"马经常是空的"这个印象在多个回忆里重复出现。',
            '1937 年 1 月，毛泽东写信为他祝 60 寿："你是我二十年前的先生，你现在仍然是我的先生，你将来必定还是我的先生。"这封信后来被反复引用，成为长征人物叙事里最著名的一段师生关系。',
            '他的意义不只在于"最老"：长征队伍里有一批这样的知识分子与教育者，他们证明这支队伍的构成远比"农民军"的标签复杂。',
          ],
          source: [SRC.dsj, SRC.people],
        },
        {
          type: 'detail',
          tag: '9 岁',
          title: '向轩：一个孩子的长征',
          paragraphs: [
            '向轩 1926 年生于湖南桑植，母亲贺满姑是贺龙的妹妹，1928 年被地方武装杀害。他 7 岁参加红军，在贺龙身边当勤务兵、通信员。',
            '1935 年 11 月，红二、六军团从桑植出发长征，他 9 岁。红二方面军的路程同样要翻雪山、过草地，孩子的体力与大人的补给是同一个标准，没有例外。',
            '到陕北后他继续在部队工作，1955 年授中校军衔，后晋升上校。晚年接受采访时，他谈得最多的是母亲和舅舅，很少谈自己"最小"。',
            '这一条之所以标"存疑"，不是因为向轩的经历不可信，而是"最小"这个称号在红军里有多位候选者——把不确定的名号说成确定，是这类叙事最常见的失真。',
          ],
          source: [SRC.people, SRC.changzhengji],
        },
        {
          type: 'detail',
          tag: '唯一',
          title: '李贞：从童养媳到少将',
          paragraphs: [
            '李贞 1908 年生于湖南浏阳，6 岁被送去当童养媳。1927 年入党，参加秋收起义，随后在湘赣苏区坚持斗争，1934 年随红六军团西征，1935 年随红二方面军长征。',
            '长征途中她经历了流产与失去生育能力——这在那支队伍的女红军里并非个例，但很少有人把它写进叙事。',
            '1955 年授衔，她成为新中国第一位女将军，丈夫甘泗淇同授上将，"夫妻将星"在当时被传为佳话。',
            '她后来很少谈"唯一"，说得更多的是那些没能走到陕北的女同志。这个"1"，其实是成千上万人的分母里剩下的一个。',
          ],
          source: [SRC.people, SRC.dsj],
        },
        {
          type: 'quote',
          lines: ['你是我二十年前的先生，', '你现在仍然是我的先生，', '你将来必定还是我的先生。'],
          cite: '毛泽东致徐特立信，1937 年 1 月',
        },
      ],
    },
    {
      id: 'p-end',
      kicker: '余论',
      title: '纪录的边界',
      blocks: [
        {
          type: 'prose',
          paragraphs: [
            '这十条纪录里，只有五条是"高置信"的硬事实（可交叉核对的出生年份、授衔记录、出发与到达日期），其余要么口径浮动，要么候选者不止一个。',
            '这不是考据的失败，而是历史的常态：一支在行军与作战中不断改编制的队伍，留不下完整的名册。把这种不确定如实标出来，比给出一个漂亮的数字更接近真实。',
          ],
        },
        {
          type: 'sources',
          items: [SRC.dsj, SRC.changzhengji, SRC.people, SRC.xinhua90],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------- 专题二：重要会议

const meetings: Topic = {
  id: 'meetings',
  nav: '重要会议',
  navSub: '九次会，一条转向的线',
  title: '重要会议',
  dek:
    '长征路上真正改变方向的，往往不是某场战斗，而是一间屋子里几个人的争论。从通道到瓦窑堡，九次会议把一条濒于覆灭的路线，一格一格拨回到能走的方向上。',
  stats: [
    { label: '会议', value: '9 次' },
    { label: '跨度', value: '1934.12 — 1935.12' },
    { label: '深度拆解', value: '遵义会议' },
  ],
  hero: {
    image: 'zunyi-site',
    caption: '遵义会议会址：遵义老城子尹路，原黔军柏辉章公馆。1935 年 1 月，中共中央政治局扩大会议在这座二层小楼的楼上客厅召开。',
    credit: 'Wikimedia Commons · CC BY 4.0',
  },
  sections: [
    {
      id: 'm-background',
      kicker: '背景梳理',
      title: '为什么是"会议"改变了走向',
      lead: '湘江之后，队伍只剩三万人，争论才开始有结果。',
      blocks: [
        {
          type: 'prose',
          paragraphs: [
            '1934 年 12 月初，中央红军渡过湘江，8.6 万人只剩 3 万余人。军事上的失败已经无法解释成"敌人太强"：从第五次反"围剿"到突围西征，命令来自同一个地方——博古、李德掌握的"三人团"。',
            '当时红军没有"路线辩论"的公开渠道，唯一合法的决策场合是中央政治局及其扩大会议。于是接下来一年里，方向的修正全部发生在会议桌上：通道的临时碰头、黎平的正式决定、猴场的权限收回、遵义的组织调整、扎西的文本定稿……',
            '这形成了一个特殊现象：**路线的转折是用会议纪要一步步完成的**。要理解长征怎么转过来，就得看这九次会各自解决了哪一个具体问题。',
          ],
        },
        {
          type: 'facts',
          title: '三次关键转折的分工',
          rows: [
            { label: '通道 · 1934.12.12', value: '方向：不去湘西，转兵贵州' },
            { label: '黎平 · 1934.12.18', value: '方针：西进渡乌江，建川黔边根据地' },
            { label: '猴场 · 1934.12.31', value: '权限：作战方针须经政治局会议' },
            { label: '遵义 · 1935.1.15', value: '组织：增选常委、取消三人团' },
          ],
        },
        {
          type: 'prose',
          paragraphs: [
            '这四步不是一次完成的，每一步都只解决一个问题，且都必须给下一步留出空间。这是长征会议史最容易被忽略的技术细节：转折是分步达成的，不是一次性"换了领导"。',
          ],
        },
      ],
    },
    {
      id: 'm-chain',
      kicker: '事件还原',
      title: '九次会议的时间链',
      lead: '按时间顺序排开，每一次会都带着一次具体的行军后果。',
      blocks: [
        {
          type: 'chain',
          items: [
            {
              id: 'c-tongdao',
              date: '1934-12-12',
              name: '通道会议',
              place: '湖南通道县溪镇',
              coord: [109.78, 26.16],
              decision:
                '中央负责人临时会议（非政治局正式会议）。毛泽东主张放弃北上湘西与红二、六军团会合的原定计划，改向敌军薄弱的贵州前进。',
              consequence: '红军改向贵州，"通道转兵"成为战略转变的开端。',
              confidence: 'medium',
              dispute:
                '会议的名称、形式与参加者在史料中记载不一：有称"通道会议"，也有称"飞行会议""临时碰头"；是否形成正式决议存在争议。此处按通行表述记录，并标注不确定性。',
            },
            {
              id: 'c-liping',
              date: '1934-12-18',
              name: '黎平会议',
              place: '贵州黎平',
              coord: [109.14, 26.23],
              decision:
                '中央政治局会议，通过《中央政治局关于战略方针之决定》：放弃与红二、六军团会合，西进渡乌江北上，以遵义为中心建立川黔边新根据地。',
              consequence: '战略方针第一次以正式决议形式改变；同时决定缩编部队、轻装前进。',
              confidence: 'high',
              dispute: '日期主流为 12 月 18 日，部分普及读物记为 12 月 28 日。',
            },
            {
              id: 'c-houchang',
              date: '1934-12-31',
              name: '猴场会议',
              place: '贵州瓮安猴场（草塘）',
              coord: [107.57, 27.07],
              decision:
                '政治局会议（跨 1934 年 12 月 31 日至 1935 年 1 月 1 日），通过《关于渡江后新的行动方针的决定》：强渡乌江后攻占遵义；并规定"关于作战方针以及作战时间与地点的选择，军委必须在政治局会议上做报告"。',
              consequence:
                '把军事指挥权收回政治局，事实上中止了李德独断指挥——这一条比任何口号都关键，被称为"伟大转折的前夜"。',
              confidence: 'high',
            },
            {
              id: 'c-zunyi',
              date: '1935-01-15',
              name: '遵义会议',
              place: '贵州遵义',
              coord: [106.92, 27.72],
              decision:
                '中央政治局扩大会议（1 月 15—17 日）。检讨第五次反"围剿"与西征中的军事路线错误；增选毛泽东为政治局常委；取消"三人团"，军事指挥仍由朱德、周恩来负责。',
              consequence:
                '会后常委重新分工，张闻天代替博古负总责。军事与组织的领导结构完成调整，长征的指挥逻辑自此改变。',
              confidence: 'high',
            },
            {
              id: 'c-zhaxi',
              date: '1935-02-05',
              name: '扎西会议',
              place: '云南威信（扎西）',
              coord: [105.05, 27.84],
              decision:
                '政治局连续会议（2 月 5—9 日），通过《遵义会议决议》正式文本——《中共中央关于反对敌人五次"围剿"的总结的决议》；决定全军缩编，精简机关、充实战斗部队。',
              consequence: '遵义会议的结论取得正式文件形态；部队整编后回师黔北，二渡赤水。',
              confidence: 'high',
            },
            {
              id: 'c-huili',
              date: '1935-05-12',
              name: '会理会议',
              place: '四川会理铁厂',
              coord: [102.25, 26.66],
              decision:
                '政治局扩大会议，批评部分干部"走弓背路"、要求更换军事领导的意见，确认毛泽东的军事指挥；决定继续北上，抢渡大渡河。',
              consequence: '统一了战略意图，随后才有巧渡金沙江之后的大渡河行动。',
              confidence: 'high',
            },
            {
              id: 'c-lianghekou',
              date: '1935-06-26',
              name: '两河口会议',
              place: '四川小金两河口',
              coord: [102.6, 31.2],
              decision:
                '政治局会议，通过《关于一、四方面军会合后战略方针的决定》：北上建立川陕甘根据地，反对退却南下。',
              consequence: '确立了北上的战略方向，但一、四方面军的分歧自此公开化。',
              confidence: 'high',
            },
            {
              id: 'c-ejie',
              date: '1935-09-12',
              name: '俄界会议',
              place: '甘肃迭部俄界（高吉村）',
              coord: [103.2, 34.05],
              decision:
                '政治局扩大会议，通过《关于张国焘同志的错误的决定》；决定将北上部队缩编为中国工农红军陕甘支队。',
              consequence: '北上方针在组织上被固定下来，部队继续向甘南、陕北前进。',
              confidence: 'high',
            },
            {
              id: 'c-wayaobao',
              date: '1935-12-17',
              name: '瓦窑堡会议',
              place: '陕西子长瓦窑堡',
              coord: [109.67, 37.14],
              decision:
                '政治局会议（12 月 17—25 日），通过《关于目前政治形势与党的任务决议》，确立抗日民族统一战线的策略方针；毛泽东作《论反对日本帝国主义的策略》报告。',
              consequence: '长征的终点变成了新的政治起点：从"突围求生"转向"抗日救国"。',
              confidence: 'high',
            },
          ],
        },
        {
          type: 'figure',
          image: 'liping-hall',
          caption: '黎平会议纪念馆。1934 年 12 月 18 日的政治局会议在这里决定了红军放弃湘西、西进贵州。',
          credit: 'Rutger van der Maar / Wikimedia Commons · CC BY 2.0',
        },
      ],
    },
    {
      id: 'm-zunyi',
      kicker: '细节解析',
      title: '遵义会议：三个常被跳过的问题',
      lead: '会开了三天，屋子里的争论有记录，屋子外的答案要自己找。',
      blocks: [
        {
          type: 'facts',
          title: '会议档案',
          rows: [
            { label: '时间', value: '1935 年 1 月 15 日 — 17 日' },
            { label: '地点', value: '遵义老城子尹路柏辉章公馆楼上客厅' },
            { label: '与会', value: '20 人（政治局委员 6、候补委员 4、扩大参加者 7、列席 3）' },
            { label: '决议起草', value: '张闻天（会后由扎西会议通过正式文本）' },
          ],
        },
        {
          type: 'detail',
          tag: '第一问',
          title: '为什么只算军事账，不算政治账？',
          paragraphs: [
            '会议的决议把批评集中在军事路线与指挥方式上，对政治路线则表述为"一般正确"。这不是疏忽，而是当时唯一能通过的选择。',
            '与会者中既有坚决支持改变指挥的人，也有犯过错误但仍在队伍里的人。把矛头限定在军事，能让多数人接受结论；一旦扩大到政治路线，争论会立刻失焦，甚至造成分裂。',
            '更现实的一层：中共当时仍是共产国际的一个支部，政治路线的总判定权在莫斯科。会议选择"军事问题就地解决、政治问题不动"，是对组织现实的清醒计算。',
          ],
          source: [SRC.dsj, SRC.changzhengji],
        },
        {
          type: 'detail',
          tag: '第二问',
          title: '为什么毛泽东只是"常委"？',
          paragraphs: [
            '会议增选毛泽东为政治局常委，取消"三人团"，但明确军事指挥仍由朱德、周恩来负责；会后常委分工，由张闻天代替博古负总责。',
            '也就是说，遵义会议没有产生一位新的"最高领导人"。这是一次集体过渡：把错误指挥拿掉，把正确的意见纳入决策层，但不立即改换名义上的负责人。',
            '真正形成新的军事决策核心，是此后逐步完成的——包括成立由毛泽东、周恩来、王稼祥组成的新三人团。把这个过程压缩成"遵义会议确立了毛泽东的领导地位"，会丢掉中间最要紧的几个月。',
          ],
          source: [SRC.dsj, SRC.chenyun],
        },
        {
          type: 'detail',
          tag: '第三问',
          title: '会议记录去哪儿了？',
          paragraphs: [
            '遵义会议没有留下完整的现场记录。今天关于会议细节最可靠的一手材料，是陈云会后写的《遵义政治局扩大会议传达提纲》——一份向部队传达会议精神的提纲。',
            '这份手稿 20 世纪 50 年代从莫斯科中共驻共产国际代表团档案中被发现，此后成为考证会议时间、与会人员与决议内容的关键物证。',
            '另一份关键文本是《遵义会议决议》，由张闻天起草，1935 年 2 月在扎西会议上通过正式文本。也就是说：会开在 1 月，文本定在 2 月，两份文件相隔一个月。',
          ],
          source: [SRC.chenyun, SRC.zunyiMemorial],
        },
        {
          type: 'figure',
          image: 'zunyi-hall',
          caption: '会址内景一角（今遵义会议纪念馆陈列）。屋子不大，二十个人，三天。',
          credit: 'Wikimedia Commons · CC0',
        },
        {
          type: 'quote',
          lines: ['雄关漫道真如铁，', '而今迈步从头越。'],
          cite: '毛泽东《忆秦娥·娄山关》，1935 年 2 月，二渡赤水、再克娄山关之后',
        },
        {
          type: 'prose',
          paragraphs: [
            '这首词写在扎西会议之后、二渡赤水的行军途中。把它放在会议史里看，会发现"从头越"三个字并不只是修辞：一个月前在遵义定下的方向，正是在娄山关的第一场胜仗里被验证的。',
          ],
        },
      ],
    },
    {
      id: 'm-end',
      kicker: '余论',
      title: '会议史的三个读法',
      blocks: [
        {
          type: 'prose',
          paragraphs: [
            '第一，看权限：猴场收回了什么权，遵义调整了什么权，扎西固定了什么文本。权力怎么移动，比谁坐在主位更能说明问题。',
            '第二，看分歧：九次会里有四次（通道、会理、两河口、俄界）处理的是内部分歧，其中两河口之后的分歧最终演变为分裂。会议不总是解决问题，也记录问题。',
            '第三，看后果：每一次会都必须对应一次具体的行军变化——转兵、渡江、缩编、回师。没有后果的会议，在这条路上不存在。',
          ],
        },
        {
          type: 'sources',
          items: [SRC.dsj, SRC.changzhengji, SRC.chenyun, SRC.zunyiMemorial, SRC.maoshi],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------- 待建专题

const literature: Topic = {
  id: 'literature',
  nav: '文学作品',
  navSub: '筹备中',
  title: '文学作品',
  dek: '诗词、纪实、小说与回忆录——长征是怎样被写下来的，又是怎样被读成今天的样子的。',
  stats: [],
  sections: [],
  plan: {
    note: '这一专题尚在筹备：需要处理的版权与引文授权比史料梳理复杂，先列出提纲，等拍板后再补内容与图版。',
    outline: [
      '诗词现场：《七律·长征》《忆秦娥·娄山关》《清平乐·六盘山》分别写于哪一段路上，对应哪次战斗',
      '纪实之始：斯诺《红星照耀中国》如何把长征第一次带给世界，1937—1938 年的版本差异',
      '小说与史诗：魏巍《地球的红飘带》、王树增《长征》的写法差异——文学想象与史料边界',
      '回忆录与口述：不同层级亲历者的叙述如何互补与冲突',
    ],
  },
};

const battles: Topic = {
  id: 'battles',
  nav: '战役',
  navSub: '接入战役剧场',
  title: '战役',
  dek: '六场决定命运的战局，按阶段展开敌我态势、兵力对比与地理依托。',
  stats: [],
  sections: [],
  plan: {
    note: '战局推演已经在主图的「战役剧场」里做到可交互的完成度，专题化不重复建设，改为把六场战役的阅读入口与深度解读接到同一处。',
    outline: [
      '直接进入主图战役剧场：血战湘江 / 四渡赤水 / 雪山草地·腊子口 三段现场演播',
      '每场战役补一层"决策视角"：谁下的命令、依据什么情报、地形约束在哪里',
      '把现有六大战役的标绘数据与专题文本对齐，避免两套叙述',
    ],
  },
};

export const TOPICS: Topic[] = [people, meetings, literature, battles];

export const KIND_TEXT: Record<Confidence, string> = {
  high: '',
  medium: '待考',
  disputed: '存疑',
};
