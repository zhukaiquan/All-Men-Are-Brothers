import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { heroes, heroById } from '../src/heroes.js';
import {
  starters, groups, avatars, clues, illustrated, challenges, decorations,
  restoreBook, collected, openPack, revealPack, newCompanions, storyCount, storyKey, finishStory, groupProgress,
  unlocked, groupPrompt, dress, appearance, answerChallenge
} from '../src/album.js';
import { enableTearing, hints, renderPack } from '../src/pack.js';
import { loadLibrary, saveBook } from '../src/library.js';

test('新册拆袋只出现有立绘和无剧透线索的好汉，翻面才入册，绝不代读故事', () => {
  const seen = new Set();
  for (let i = 0; i < illustrated.size; i++) {
    const book = restoreBook(0);
    assert.equal(revealPack(book), false);
    const pack = openPack(book, () => i / illustrated.size);
    seen.add(pack.id);
    assert.ok(hints[pack.id] && !hints[pack.id].includes(heroById(pack.id).name));
    assert.equal(collected(book).size, 0);
    assert.equal(dress(book, pack.id, 'stamp', 'brave'), false);
    assert.equal(revealPack(book), true);
    assert.deepEqual([...collected(book)], [pack.id]);
    assert.deepEqual(book.read, []);
    assert.equal(dress(book, pack.id, 'stamp', 'brave'), true);
  }
  assert.deepEqual(seen, illustrated);
});

test('旧版起始卡、装扮和已读记录保留，拆袋只从未结交的好汉中选', () => {
  for (const starter of starters) {
    const book = restoreBook(0, { starter, read: ['li-kui'], outfits: { [starter]: { stamp: 'justice' } } });
    const old = collected(book);
    const pack = openPack(book, () => 0);
    assert.ok(!old.has(pack.id));
    revealPack(book);
    const again = restoreBook(0, book);
    assert.deepEqual(collected(again), new Set([...old, pack.id]));
    assert.equal(appearance(again, starter).stamp, 'justice');
    assert.deepEqual(again.read, book.read);
  }
});

test('卡背阶段刷新、连点、重温都不能换卡或多收一张，另一册独立', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
  const book = restoreBook(0);
  const id = openPack(book, () => 0).id;
  saveBook(storage, 0, book);
  const [pending, sibling] = loadLibrary(storage).books;
  assert.equal(openPack(pending, () => assert.fail('不能重抽')).id, id);
  assert.equal(collected(pending).size, 0);
  assert.equal(sibling.pack, null);
  assert.equal(revealPack(pending), true);
  assert.equal(revealPack(pending), false);
  saveBook(storage, 0, pending);
  const again = loadLibrary(storage).books[0];
  assert.equal(openPack(again, () => assert.fail('不能重抽')).id, id);
  assert.equal(revealPack(again), false);
  assert.deepEqual([...collected(again)], [id]);
  assert.notEqual(openPack(sibling, () => .99).id, id);
  assert.equal(collected(sibling).size, 0);
});

test('横拖达到距离后无需浏览器补发点击，短拖、取消和无关指针都不会拆袋', () => {
  let opened = 0;
  const album = Object.assign(new EventTarget(), {
    closest: () => album, clientWidth: 200, setPointerCapture() {},
    style: { setProperty() {}, removeProperty() {} },
    click() { opened++; }
  });
  const pointer = (type, clientX, pointerId = 1) => {
    album.dispatchEvent(Object.assign(new Event(type), {
      isPrimary: true, button: 0, pointerId, clientX
    }));
  };
  enableTearing(album);
  pointer('pointerdown', 10);
  pointer('pointermove', 28);
  pointer('pointerup', 28);
  pointer('pointerdown', 10);
  pointer('pointermove', 90);
  pointer('pointerup', 100, 2);
  pointer('pointercancel', 90);
  pointer('pointerup', 100);
  assert.equal(opened, 0);
  for (const end of [0, 200]) {
    pointer('pointerdown', 100);
    pointer('pointermove', end);
    pointer('pointerup', end);
  }
  assert.equal(opened, 2);
});

test('猜人时不提前渲染卡面，翻面后可直接读故事和装扮，重温时注明是原卡', () => {
  const book = restoreBook(0);
  const album = { classList: { add() {} } };
  const { id } = openPack(book, () => 0);
  renderPack(album, book, collected(book));
  assert.ok(album.innerHTML.includes(hints[id]));
  assert.ok(!album.innerHTML.includes(heroById(id).name));
  assert.match(album.innerHTML, /data-pack="flip"/);
  revealPack(book);
  renderPack(album, book, collected(book), 'reveal');
  assert.ok(album.innerHTML.includes(`data-story="${id}"`));
  assert.ok(album.innerHTML.includes(`data-card="${id}"`));
  renderPack(album, book, collected(book), 'replay');
  assert.match(album.innerHTML, /当初那张英雄卡/);
});

test('开出阮小五再读共同故事，只新增阮小七，集齐三兄弟解锁水泊卡框', () => {
  const book = restoreBook(1, { pack: { id: 'ruan-xiao-wu', revealed: true } });
  assert.deepEqual(newCompanions(collected(book), 'ruan-xiao-qi'), ['ruan-xiao-qi']);
  assert.deepEqual(finishStory(book, 'ruan-xiao-wu'), ['ruan-xiao-qi']);
  assert.deepEqual(finishStory(book, 'ruan-xiao-qi'), []);
  finishStory(book, 'ruan-xiao-er');
  assert.equal(book.read.length, 2);
  assert.equal(collected(book).size, 3);
  assert.deepEqual(unlocked(book, collected(book)), ['tide']);
});

test('翻面前先读到同一个人，自动揭晓该卡，不会再给一份', () => {
  const book = restoreBook(0);
  const id = openPack(book, () => 0).id;
  finishStory(book, id);
  assert.ok(book.pack.revealed);
  assert.equal(revealPack(book), false);
  assert.equal(collected(book).size, 1);
});

test('有立绘的全收齐后从其余人物中选，集齐 108 将时不发重复卡', () => {
  const book = restoreBook(0, { read: [...illustrated], pack: { id: 'unknown', revealed: true } });
  assert.equal(book.pack, null);
  const id = openPack(book).id;
  assert.ok(!illustrated.has(id) && !collected(book).has(id));
  const full = restoreBook(1, { read: heroes.map(hero => hero.id) });
  assert.equal(openPack(full), null);
  assert.equal(collected(full).size, 108);
});

test('共同经历从任意主角进入都只记录一次，并结交全部主角', () => {
  const book = restoreBook(0);
  assert.deepEqual(finishStory(book, 'ruan-xiao-qi'), ['ruan-xiao-wu', 'ruan-xiao-qi']);
  assert.deepEqual(finishStory(book, 'ruan-xiao-wu'), []);
  assert.deepEqual(finishStory(book, 'missing'), []);
  assert.equal(book.read.length, 1);
  assert.equal(storyKey('wu-yong'), storyKey('bai-sheng'));
  assert.deepEqual(finishStory(book, 'bai-sheng'), ['wu-yong', 'bai-sheng']);
  assert.equal(book.read.length, 2);
});

test('读完全部 63 篇恰好集齐 108 张卡，逆序重读和刷新均不会重复领取', () => {
  const book = restoreBook(1);
  const ids = heroes.map(hero => hero.id);
  for (const id of [...ids, ...ids.toReversed()]) finishStory(book, id);
  assert.equal(storyCount, 63);
  assert.equal(book.read.length, storyCount);
  assert.deepEqual(collected(book), new Set(ids));
  assert.deepEqual(restoreBook(1, JSON.parse(JSON.stringify(book))), book);
  assert.deepEqual(unlocked(book, collected(book)), groups.map(group => group.unlock));
});

test('每组都有故事线索、插图、专属装扮和包含全部成员的合影提示词', () => {
  assert.equal(groups.length, 3);
  for (const group of groups) {
    const book = restoreBook(0);
    const part = Object.keys(decorations).find(key => group.unlock in decorations[key].options);
    const [first, ...others] = group.members;
    finishStory(book, first);
    assert.equal(dress(book, first, part, group.unlock), false);
    for (const id of group.members) {
      assert.ok(illustrated.has(id) && clues[id]);
      assert.ok(groupPrompt(group).includes(heroById(id).name));
    }
    assert.equal(groupProgress(group, collected(book)).complete, false);
    for (const id of others) finishStory(book, id);
    assert.deepEqual(groupProgress(group, collected(book)).missing, []);
    assert.deepEqual(unlocked(book, collected(book)), [group.unlock]);
    assert.ok(dress(book, first, part, group.unlock));
    assert.equal(appearance(restoreBook(0, book), first)[part], group.unlock);
  }
});

test('只有结交后才能装扮，卡框、场景、印章互不覆盖，不同人物相互独立', () => {
  const book = restoreBook(0);
  assert.equal(dress(book, 'wu-song', 'frame', 'ink'), false);
  openPack(book, () => 0);
  revealPack(book);
  assert.equal(dress(book, 'wu-song', 'frame', 'ink'), true);
  assert.equal(dress(book, 'wu-song', 'scene', 'lake'), true);
  assert.equal(dress(book, 'wu-song', 'stamp', 'none'), true);
  assert.equal(dress(book, 'wu-song', 'frame', 'lake'), false);
  assert.equal(dress(book, 'wu-song', 'frame', 'tide'), false);
  assert.deepEqual(appearance(book, 'wu-song'), { frame: 'ink', scene: 'lake', stamp: 'none' });
  assert.deepEqual(appearance(book, 'lin-chong'), appearance(restoreBook(1), 'lin-chong'));
});

test('挑战可重试，答对解锁军师印章，不代替阅读，也不改变收卡进度', () => {
  const book = restoreBook(0);
  openPack(book, () => 0);
  revealPack(book);
  assert.equal(dress(book, 'wu-song', 'stamp', 'plan'), false);
  for (const question of challenges) {
    assert.ok(heroById(question.hero) && question.choices[question.answer] && question.reason && question.hint);
    assert.equal(answerChallenge(book, question.id, (question.answer + 1) % 3), false);
    assert.equal(book.solved.includes(question.id), false);
    assert.equal(answerChallenge(book, question.id, question.answer), true);
    assert.equal(answerChallenge(book, question.id, question.answer), true);
  }
  assert.equal(dress(book, 'wu-song', 'stamp', 'plan'), true);
  assert.equal(book.solved.length, challenges.length);
  assert.deepEqual(book.read, []);
  assert.deepEqual([...collected(book)], ['wu-song']);
});

test('两册的昵称、头像、卡片、画像和阅读记录隔离，旧版合法画像保留在第一册', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) };
  const legacy = { 'lin-chong': 'data:image/png;base64,YWJj', 'wu-song': 'javascript:bad', unknown: 'https://example.com' };
  storage.setItem('liangshan-portraits-v1', JSON.stringify(legacy));
  const { books, galleries } = loadLibrary(storage);
  assert.deepEqual(galleries, [{ 'lin-chong': legacy['lin-chong'] }, {}]);
  books[0].name = '青衫客';
  books[0].avatar = avatars[2];
  openPack(books[0], () => [...illustrated].indexOf('lin-chong') / illustrated.size);
  revealPack(books[0]);
  dress(books[0], 'lin-chong', 'stamp', 'brave');
  assert.equal(saveBook(storage, 0, books[0]), true);
  assert.equal(books[1].starter, null);
  finishStory(books[1], 'wu-yong');
  assert.equal(saveBook(storage, 1, books[1]), true);
  const again = loadLibrary(storage);
  assert.equal(again.active, 1);
  assert.deepEqual(again.books, books);
  assert.equal(again.books[0].read.length, 0);
  assert.deepEqual(again.books[1].outfits, {});
  assert.equal(data.get('liangshan-portraits-v1'), JSON.stringify(legacy));
});

test('坏存档和存储不可用时仍可浏览，过滤无效卡片、装扮、头像和重复记录', () => {
  assert.equal(saveBook(null, 0, restoreBook(0)), false);
  assert.equal(loadLibrary({ getItem() { throw new Error(); } }).active, 0);
  const book = restoreBook(0, {
    avatar: 'bad', starter: 'missing', name: 87,
    read: ['ruan-xiao-wu', 'ruan-xiao-qi', 'bad'], solved: ['bad'],
    outfits: { 'ruan-xiao-wu': { frame: 'tide', scene: 'xxx', stamp: 'brave' }, 'lin-chong': { scene: 'lake' } }
  });
  assert.equal(book.avatar, avatars[0]);
  assert.equal(book.starter, null);
  assert.equal(book.read.length, 1);
  assert.deepEqual(book.solved, []);
  assert.deepEqual(book.outfits, { 'ruan-xiao-wu': { stamp: 'brave' } });
});

test('18 位基础画像、四款山水和首页画卷是本地 WebP，人物编号与图鉴一致', async () => {
  assert.equal(illustrated.size, 18);
  for (const id of [...avatars, ...illustrated]) assert.ok(heroById(id) && illustrated.has(id));
  const dir = new URL('../src/art/', import.meta.url);
  const files = await readdir(dir);
  for (const id of [...illustrated, ...Object.keys(decorations.scene.options), 'liangshan', 'snack', 'card-back']) {
    assert.ok(files.includes(`${id}.webp`), id);
    const bytes = await readFile(new URL(`${id}.webp`, dir));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  }
});
