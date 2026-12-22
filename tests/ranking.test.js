import test from 'node:test';
import assert from 'node:assert/strict';
import { heroes, scenarios, heroById } from '../src/heroes.js';
import { addHero, moveHero, loadRankings, saveRankings, normalizeRanking } from '../src/ranking.js';

test('人物、故事、关系和各情境均可以对应到现有角色', () => {
  assert.equal(heroes.length, 3);
  assert.equal(new Set(heroes.map((hero) => hero.id)).size, 3);
  assert.deepEqual(heroes.map((hero) => hero.seat), [6, 14, 13]);
  for (const hero of heroes) {
    for (const relation of hero.relations) assert.ok(heroById(relation.id));
    for (const scenario of scenarios) {
      const evidence = scenario.evidence[hero.id];
      assert.ok(hero.stories[evidence.story]);
    }
  }
});

test('榜单按添加次序排列、去重，并允许调整顺序', () => {
  let ranking = addHero([], 'wu-song');
  ranking = addHero(ranking, 'lin-chong');
  ranking = addHero(ranking, 'lu-zhishen');
  assert.deepEqual(addHero(ranking, 'wu-song'), ranking);
  const moved = moveHero(ranking, 'lu-zhishen', -1);
  assert.deepEqual(moved, ['wu-song', 'lu-zhishen', 'lin-chong']);
  assert.deepEqual(moveHero(ranking, 'wu-song', -1), ranking);
  assert.deepEqual(moveHero(ranking, 'lu-zhishen', 1), ranking);
});

test('两个榜单独立保存，刷新后可恢复', () => {
  const data = new Map();
  const storage = { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value) };
  const rankings = { elder: ['lin-chong', 'wu-song'], younger: ['lu-zhishen'] };
  assert.equal(saveRankings(storage, rankings), true);
  assert.deepEqual(loadRankings(storage), rankings);
});

test('损坏和旧版存储不会影响首次使用', () => {
  const empty = { elder: [], younger: [] };
  assert.deepEqual(loadRankings({ getItem: () => 'invalid' }), empty);
  assert.deepEqual(loadRankings(null), empty);
  assert.deepEqual(normalizeRanking(['unknown', 'wu-song', 'wu-song']), ['wu-song']);
  assert.equal(saveRankings({ setItem() { throw new Error('quota'); } }, empty), false);
});
