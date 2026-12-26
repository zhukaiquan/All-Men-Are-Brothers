import test from 'node:test';
import assert from 'node:assert/strict';
import { heroes, heroById, chapterUrl } from '../src/heroes.js';

test('图鉴包含完整的 108 将座次，且每位人物有独立资料', () => {
  assert.equal(heroes.length, 108);
  assert.equal(new Set(heroes.map((hero) => hero.id)).size, 108);
  assert.deepEqual(heroes.map((hero) => hero.seat), Array.from({ length: 108 }, (_, index) => index + 1));
  for (const hero of heroes) {
    assert.ok(hero.name && hero.nickname && hero.star && hero.intro);
    assert.ok(hero.traits.length >= 2);
    assert.ok(hero.stories.length >= 1);
    assert.ok(hero.stories[0].title && hero.stories[0].text);
    assert.match(chapterUrl(hero.stories[0].chapter), /第\d{3}回$/);
  }
});

test('每个人的关联人物都存在，并且可以继续探索', () => {
  for (const hero of heroes) {
    assert.ok(hero.relations.length >= 1, `${hero.name} should have a relation`);
    for (const relation of hero.relations) {
      const related = heroById(relation.relatedId);
      assert.ok(related, `${hero.name} relation ${relation.relatedId} should exist`);
      assert.notEqual(related.id, hero.id);
      assert.ok(relation.note && relation.chapter);
    }
  }
});

test('人物画像提示词包含儿童安全风格约束', () => {
  for (const hero of heroes) {
    assert.match(hero.prompt, /儿童故事绘本风格/);
    assert.match(hero.prompt, /无血腥/);
    assert.match(hero.prompt, /无文字水印/);
  }
});
