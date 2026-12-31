import { heroes, heroById } from './heroes.js?v=0.4.0';

export const starters = ['wu-song', 'lin-chong', 'lu-zhishen'];
export const avatars = [...starters, 'hu-san-niang', 'ruan-xiao-qi', 'wu-yong'];
export const groups = [
  {
    id: 'mountain', name: '二龙山三杰', members: ['wu-song', 'lu-zhishen', 'yang-zhi'],
    reward: '二龙山背景', unlock: 'peaks',
    scene: '二龙山山寨门前，行者武松身着红褐色短衣，花和尚鲁智深手持禅杖，青面兽杨志脸上有一块青色印记，远山云雾环绕'
  },
  {
    id: 'river', name: '阮家三兄弟', members: ['ruan-xiao-er', 'ruan-xiao-wu', 'ruan-xiao-qi'],
    reward: '水泊卡框', unlock: 'tide',
    scene: '石碣村的芦苇荡里，阮小二戴斗笠掌舵，阮小五穿红短衫提着渔网，阮小七穿蓝衣站在船头，三人同乘一条木船，水面有金色波光'
  },
  {
    id: 'tigers', name: '梁山五虎将', members: ['guan-sheng', 'lin-chong', 'qin-ming', 'hu-yan-zhuo', 'dong-ping'],
    reward: '五虎印章', unlock: 'tiger',
    scene: '梁山泊的校场上，长髯关胜持大刀，林冲拿花枪，秦明扛狼牙棒，呼延灼持双鞭，董平手握双枪，五人并肩而立，身后旌旗迎风'
  }
];
export const illustrated = new Set([
  ...groups.flatMap(group => group.members),
  'song-jiang', 'wu-yong', 'li-kui', 'hu-san-niang', 'hua-rong', 'zhang-qing-arrow', 'zhang-shun'
]);
export const clues = {
  'wu-song': '老虎扑过来，哨棒却断了。他接下来怎么办？',
  'lu-zhishen': '为了赶走几只乌鸦，谁把整棵柳树拔了起来？',
  'yang-zhi': '他和索超比了五十多回合，怎么会有两个赢家？',
  'ruan-xiao-er': '吴用上门找他买大鱼，为什么一条鱼也没带走？',
  'ruan-xiao-wu': '追兵顺着歌声围上来，为什么只剩一条空船？',
  'ruan-xiao-qi': '他把枪一指，小船钻进了哪条水路？',
  'guan-sheng': '月光下有一盏红灯，说好带路的人去哪儿了？',
  'lin-chong': '一场大雪和一块石头，怎么救了他的命？',
  'qin-ming': '手提狼牙棒的他，怎么追了一整天还没追上？',
  'hu-yan-zhuo': '连在一起的战马像一堵铁墙，最怕什么兵器？',
  'dong-ping': '他一路追到草屋前，一声锣响，地下弹出了什么？'
};

export const challenges = [
  {
    id: 'ambush', hero: 'zhang-qing-arrow', title: '谁去水里接应？',
    question: '张清骑着快马，飞石百发百中。林冲正把他往河里赶，你派谁在水中等着？',
    choices: ['大刀关胜', '阮家三兄弟', '小李广花荣'], answer: 1,
    hint: '河里骑不了马，想想谁从小在渔船上长大。',
    reason: '水里没有马背那么稳。阮家兄弟最熟悉水性，张清的马上本领使不出来了。'
  },
  {
    id: 'snow', hero: 'lin-chong', title: '山神庙的门',
    question: '林冲听见有人来推门。幸好他进庙时做了一件事，外面的人没能进来。他做了什么？',
    choices: ['搬来大石头抵住门', '把门上的锁换了', '用积雪堵住了门'], answer: 0,
    hint: '找一找，庙里哪件东西又大又重？',
    reason: '石头挡住了门。门外的人以为庙里没人，说出了放火的秘密。'
  },
  {
    id: 'boat', hero: 'ruan-xiao-wu', title: '会消失的船夫',
    question: '芦苇荡里，第一位唱起渔歌、等追兵靠近又翻进水里的好汉是谁？',
    choices: ['阮小七', '阮小二', '阮小五'], answer: 2,
    hint: '唱歌的有两个人，第二位手里还拿着枪。留心他们出场的先后。',
    reason: '阮小五先跳进水里，留下一条空船。接着阮小七把追兵引进了窄水道。'
  },
  {
    id: 'horses', hero: 'hu-yan-zhuo', title: '拦住连环马',
    question: '汤隆打出了钩镰枪。你来给梁山选教练，谁能教大家一起出枪、一起往回钩？',
    choices: ['铁匠汤隆', '金枪手徐宁', '双鞭呼延灼'], answer: 1,
    hint: '打得出这把枪的人，自己却不会用。他想起了自己的表哥。',
    reason: '徐宁教大家配合出枪。前排的马一绊，连在一起的马就全乱了脚步。'
  },
  {
    id: 'stone', hero: 'zhang-qing-arrow', title: '看不见的箭',
    question: '没见张清弯弓，徐宁却从马上摔了下来。张清腰间的锦袋里装着什么？',
    choices: ['石子', '短箭', '铁环'], answer: 0,
    hint: '这种东西在河滩上就能捡到，扁扁的还可以用来打水漂。',
    reason: '张清能在马上回身打出飞快的石子，所以大家叫他“没羽箭”。'
  }
];

export const decorations = {
  frame: { title: '卡框', options: { jade: '青玉', red: '朱砂', ink: '玄金', tide: '水泊' } },
  scene: { title: '背景', options: { lake: '水乡', dawn: '朝霞', mist: '飞雪', peaks: '二龙山' } },
  stamp: { title: '印章', options: { brave: '勇', justice: '义', smart: '智', tiger: '五虎', plan: '军师', none: '无' } }
};

export function groupPrompt(group) {
  return `《水浒传》${group.name}的儿童水墨国风合影，横版 3:2。${group.scene}。画面恰好 ${group.members.length} 位好汉，外貌各异，每个人从头到脚完整入画，互相不遮挡。宋代衣冠，宣纸肌理、墨线勾勒、青绿山水、朱砂点色和留白，神情亲切有少年气。不要现代服装、打斗、血腥、文字水印、商标或额外人物。`;
}

// 每篇故事用第一位主角的固定编号存档，改标题或调整列表顺序不影响进度。
const idByName = new Map(heroes.map(hero => [hero.name, hero.id]));
const castById = new Map(heroes.map(hero => [hero.id, hero.stories[0].cast.map(name => idByName.get(name))]));
export const storyKey = id => castById.get(id)?.[0];
export const storyCount = new Set(heroes.map(hero => storyKey(hero.id))).size;
export const groupOf = id => groups.find(group => group.members.includes(id));

export function collected(book) {
  // v0.3 的明选起始卡继续保留。新卡翻到正面后才算结交。
  const cards = new Set(book.starter ? [book.starter] : []);
  if (book.pack?.revealed) cards.add(book.pack.id);
  for (const key of book.read) {
    for (const id of castById.get(key)) cards.add(id);
  }
  return cards;
}

// 撕开时先记住卡片，翻面才入册。刷新或重播都沿用同一张。
export function openPack(book, random = Math.random) {
  if (book.pack) return book.pack;
  const owned = collected(book);
  const options = [...illustrated].filter(id => !owned.has(id));
  if (!options.length) {
    for (const hero of heroes) if (!owned.has(hero.id)) options.push(hero.id);
  }
  if (!options.length) return null;
  book.pack = { id: options[Math.floor(random() * options.length)], revealed: false };
  return book.pack;
}

export function revealPack(book) {
  if (!book.pack || book.pack.revealed) return false;
  book.pack.revealed = true;
  return true;
}

export function newCompanions(cards, id) {
  return castById.get(id).filter(member => !cards.has(member));
}

export function finishStory(book, id) {
  const key = storyKey(id);
  if (!key || book.read.includes(key)) return [];
  const added = newCompanions(collected(book), id);
  book.read.push(key);
  if (added.includes(book.pack?.id)) revealPack(book);
  return added;
}

export function groupProgress(group, cards) {
  const missing = group.members.filter(id => !cards.has(id));
  return { missing, count: group.members.length - missing.length, complete: missing.length === 0 };
}

export function unlocked(book, cards) {
  const rewards = groups.filter(group => groupProgress(group, cards).complete).map(group => group.unlock);
  if (book.solved.length) rewards.push('plan');
  return rewards;
}

export function answerChallenge(book, id, index) {
  const challenge = challenges.find(question => question.id === id);
  if (!challenge || challenge.answer !== index) return false;
  if (!book.solved.includes(id)) book.solved.push(id);
  return true;
}

export function appearance(book, id) {
  const seat = heroById(id).seat;
  const theme = starters.includes(id) ? starters.indexOf(id) : seat % 3;
  return {
    frame: ['red', 'ink', 'jade'][theme],
    scene: ['dawn', 'mist', 'lake'][theme],
    stamp: ['brave', 'smart', 'justice'][theme],
    ...book.outfits[id]
  };
}

export function dress(book, id, part, value) {
  const cards = collected(book);
  if (!cards.has(id) || !Object.hasOwn(decorations, part) || !Object.hasOwn(decorations[part].options, value)) return false;
  const restricted = value === 'plan' || groups.some(group => group.unlock === value);
  if (restricted && !unlocked(book, cards).includes(value)) return false;
  book.outfits[id] = { ...book.outfits[id], [part]: value };
  return true;
}

export function restoreBook(slot, saved) {
  const array = value => Array.isArray(value) ? value : [];
  const name = typeof saved?.name === 'string' ? saved.name.trim().slice(0, 8) : '';
  const book = {
    name: name || ['小侠一号', '小侠二号'][slot],
    avatar: avatars.includes(saved?.avatar) ? saved.avatar : avatars[slot],
    starter: starters.includes(saved?.starter) ? saved.starter : null,
    pack: heroById(saved?.pack?.id)
      ? { id: saved.pack.id, revealed: saved.pack.revealed === true } : null,
    read: [...new Set(array(saved?.read).map(storyKey).filter(Boolean))],
    solved: challenges.map(item => item.id).filter(id => array(saved?.solved).includes(id)),
    outfits: {}
  };
  for (const id of collected(book)) {
    for (const part of Object.keys(decorations)) {
      const value = saved?.outfits?.[id]?.[part];
      if (value) dress(book, id, part, value);
    }
  }
  return book;
}
