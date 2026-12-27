import test from 'node:test';
import assert from 'node:assert/strict';
import { heroes, heroById, chapterUrl, createPortraitPrompt, portraitStyles } from '../src/heroes.js';
import { readPortrait } from '../src/portrait.js';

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

test('每位好汉都有独立的儿童版故事，而不是重复的占位内容', () => {
  const titles = new Set(heroes.map((hero) => hero.stories[0].title));
  assert.equal(heroes.filter((hero) => hero.stories[0].title === '梁山聚义').length, 0);
  assert.ok(titles.size >= 40);
  for (const hero of heroes) {
    assert.ok(hero.stories[0].text.length >= 20, `${hero.name} story should be readable`);
  }
});

test('首页推荐的三篇故事有可以连续阅读的分段正文', () => {
  for (const id of ['wu-song', 'lin-chong', 'lu-zhishen']) {
    const story = heroById(id).stories[0];
    assert.equal(story.reading.length, 3);
    assert.ok(story.reading.every((paragraph) => paragraph.length >= 30));
  }
});

test('人物画像提示词包含儿童安全风格约束', () => {
  for (const hero of heroes) {
    assert.match(hero.prompt, /儿童水墨国风绘本/);
    assert.match(hero.prompt, /宣纸肌理/);
    assert.match(hero.prompt, /宋代衣冠/);
    assert.match(hero.prompt, /不要血腥/);
    assert.match(hero.prompt, /文字水印/);
  }
});

test('四种画风都能生成包含人物身份的完整提示词', () => {
  const hero = heroById('lin-chong');
  for (const styleId of Object.keys(portraitStyles)) {
    const prompt = createPortraitPrompt(hero, styleId);
    assert.match(prompt, /林冲/);
    assert.match(prompt, /豹子头/);
    assert.match(prompt, /梁山山水/);
    assert.match(prompt, /不要现代服装/);
  }
});

test('图片解码或压缩失败时仍然可以导入原始图片', async () => {
  const previousFileReader = globalThis.FileReader;
  const previousImage = globalThis.Image;
  const previousDocument = globalThis.document;
  globalThis.FileReader = class {
    result = 'data:image/png;base64,raw-image';
    readAsDataURL() { this.onload(); }
  };
  globalThis.Image = class {
    set src(_value) { this.onerror(); }
  };
  globalThis.document = {};
  try {
    const result = await readPortrait({ type: 'image/png', size: 2 * 1024 * 1024 });
    assert.equal(result, 'data:image/png;base64,raw-image');
  } finally {
    globalThis.FileReader = previousFileReader;
    globalThis.Image = previousImage;
    globalThis.document = previousDocument;
  }
});
