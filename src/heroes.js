export const chapterUrl = (chapter) =>
  `https://zh.wikisource.org/wiki/水滸傳_(100回本)/第${String(chapter).padStart(3, '0')}回`;

export const heroes = [
  {
    id: 'lin-chong',
    name: '林冲',
    nickname: '豹子头',
    star: '天雄星',
    seat: 6,
    color: 'jade',
    weapon: '枪棒',
    intro: '东京八十万禁军教头，武艺高强，性格沉着。',
    traits: ['沉着', '枪棒', '马战'],
    prompt: '宋代武将林冲，身穿青色战袍，手持长枪，目光沉着，背景是风雪山神庙。儿童故事插画，人物全身像。',
    stories: [
      { title: '风雪山神庙', chapter: 10, text: '林冲在大雪中去山神庙避寒，发现有人设计陷害他。经历这一难，他终于下定决心离开原来的生活，后来走上梁山。' },
      { title: '野猪林获救', chapter: 8, text: '林冲被发配沧州，途中在野猪林遇险。鲁智深一路暗中保护他，在危急时刻出手救了他。' }
    ],
    relations: [{ id: 'lu-zhishen', note: '相识于东京，野猪林中获救', chapter: 8 }]
  },
  {
    id: 'wu-song',
    name: '武松',
    nickname: '行者',
    star: '天伤星',
    seat: 14,
    color: 'amber',
    weapon: '戒刀、拳脚',
    intro: '清河县人，勇猛果断，以景阳冈打虎闻名。',
    traits: ['勇猛', '拳脚', '步战'],
    prompt: '宋代好汉武松，身穿赭色行者服，神情勇敢，站在景阳冈松林中。儿童故事插画，人物全身像，无血腥。',
    stories: [
      { title: '景阳冈打虎', chapter: 23, text: '武松翻过景阳冈，遇到了一只猛虎。他的哨棒打折后，依靠勇气、躲闪和拳脚，在绝境中脱险。从此，打虎英雄的名声传开了。' },
      { title: '三山聚义', chapter: 58, text: '武松、鲁智深和杨志在二龙山聚义。后来大家联手打青州，一同归入梁山。' }
    ],
    relations: [{ id: 'lu-zhishen', note: '同在二龙山聚义，后来一起上梁山', chapter: 58 }]
  },
  {
    id: 'lu-zhishen',
    name: '鲁智深',
    nickname: '花和尚',
    star: '天孤星',
    seat: 13,
    color: 'red',
    weapon: '水磨禅杖',
    intro: '原名鲁达，豪爽仗义，有一身惊人的力气。',
    traits: ['仗义', '力量', '步战'],
    prompt: '宋代花和尚鲁智深，体格魁梧，穿红棕色僧衣，手持禅杖，站在垂杨柳旁，神情豪爽。儿童故事插画，人物全身像。',
    stories: [
      { title: '倒拔垂杨柳', chapter: 7, text: '菜园里有一棵大柳树，乌鸦常在树上叫。鲁智深让大家退开，双手用力，竟把整棵柳树连根拔了起来。这就是他最有名的力量故事。' },
      { title: '大闹野猪林', chapter: 8, text: '得知朋友林冲被发配，鲁智深一路跟随保护。看到林冲有危险，他及时出手相救，还继续护送了一段路。' }
    ],
    relations: [
      { id: 'lin-chong', note: '相识于东京，曾保护林冲', chapter: 8 },
      { id: 'wu-song', note: '同在二龙山聚义', chapter: 58 }
    ]
  }
];

export const scenarios = [
  {
    id: 'unarmed',
    label: '徒手比武',
    question: '如果都放下武器，谁更有优势？',
    verdict: '武松有面对猛虎时的拳脚战绩，鲁智深展现过惊人的力量，林冲则有扎实的武艺基础。你会怎样选择？',
    evidence: {
      'lin-chong': { tag: '武艺基础', text: '禁军教头，擅长枪棒，身手出众。', story: 0 },
      'wu-song': { tag: '近身战绩', text: '哨棒折断后，依靠拳脚与猛虎搏斗。', story: 0 },
      'lu-zhishen': { tag: '力量优势', text: '连根拔起柳树，展现惊人力量。', story: 0 }
    }
  },
  {
    id: 'weapon',
    label: '兵器比武',
    question: '手持各自擅长的兵器，谁更有优势？',
    verdict: '林冲擅长枪棒，鲁智深善用禅杖，武松也擅长刀与近身搏斗。兵器的距离和场地都会影响较量。',
    evidence: {
      'lin-chong': { tag: '长兵器', text: '熟悉枪棒武艺，也是梁山马军五虎将之一。', story: 0 },
      'wu-song': { tag: '双手戒刀', text: '行者装束，适合近身较量。', story: 1 },
      'lu-zhishen': { tag: '重兵器', text: '使用水磨禅杖，力量与武艺兼备。', story: 1 }
    }
  },
  {
    id: 'strength',
    label: '力量比拼',
    question: '如果只比力气，你会把谁排第一？',
    verdict: '鲁智深倒拔柳树，武松打虎，都是书中夸张的英雄壮举。你可以选择自己最佩服的一个。',
    evidence: {
      'lin-chong': { tag: '武将体能', text: '以长期练习枪棒的武艺见长。', story: 0 },
      'wu-song': { tag: '打虎壮举', text: '在景阳冈展现了非凡的体力与勇气。', story: 0 },
      'lu-zhishen': { tag: '拔树壮举', text: '把整棵垂杨柳连根拔起。', story: 0 }
    }
  }
];

export const heroById = (id) => heroes.find((hero) => hero.id === id);
