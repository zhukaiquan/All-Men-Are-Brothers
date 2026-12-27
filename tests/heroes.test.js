import test from 'node:test';
import assert from 'node:assert/strict';
import { heroes, heroById, chapterUrl, createPortraitPrompt, portraitStyles } from '../src/heroes.js';
import { stories } from '../src/stories.js';
import { readPortrait } from '../src/portrait.js';

test('图鉴包含完整的 108 将座次，且每位人物有独立资料', () => {
  assert.equal(heroes.length, 108);
  assert.equal(new Set(heroes.map((hero) => hero.id)).size, 108);
  assert.deepEqual(heroes.map((hero) => hero.seat), Array.from({ length: 108 }, (_, index) => index + 1));
  for (const hero of heroes) {
    assert.ok(hero.name && hero.nickname && hero.star && hero.intro);
    assert.ok(hero.traits.length >= 2);
    assert.equal(hero.stories.length, 1);
    assert.ok(hero.stories[0].title);
  }
});

test('每个人的关联人物都存在，并且可以继续探索', () => {
  for (const hero of heroes) {
    assert.ok(hero.relations.length >= 1, `${hero.name} should have a relation`);
    for (const relation of hero.relations) {
      const related = heroById(relation.relatedId);
      assert.ok(related, `${hero.name} relation ${relation.relatedId} should exist`);
      assert.notEqual(related.id, hero.id);
    }
  }
});

test('从图鉴进入的每位好汉都有分段正文，人物在故事中实际出场', () => {
  for (const hero of heroes) {
    const story = hero.stories[0];
    assert.ok(story.cast.includes(hero.name), hero.name);
    assert.ok(story.reading.length >= 4, hero.name);
    assert.ok(story.reading.every((p) => p.trim().length >= 15), hero.name);
    const body = story.reading.join('');
    assert.ok(body.includes(hero.name), hero.name);
    assert.ok(body.length >= 200, hero.name);
    assert.ok(hero.relations.some(({ relatedId }) => heroById(relatedId).stories[0] !== story), hero.name);
  }
});

test('每位好汉对应一篇短篇，篇目不重复，原著回目可定位', () => {
  assert.ok(stories.length >= 63);
  assert.deepEqual(stories.flatMap((story) => story.cast).sort(), heroes.map((hero) => hero.name).sort());
  assert.equal(new Set(stories.map((story) => story.title)).size, stories.length);
  assert.equal(new Set(stories.map((story) => story.reading.join(''))).size, stories.length);
  for (const story of stories) {
    assert.ok(story.chapters.length > 0, story.title);
    for (const chapter of story.chapters) {
      assert.ok(Number.isInteger(chapter) && chapter >= 1 && chapter <= 100, story.title);
      assert.match(chapterUrl(chapter), /第[0-9]{3}回$/);
    }
  }
});

test('推荐短篇和图鉴故事保留关键情节和回目', () => {
  for (const [id, chapter, plot] of [
    ['wu-song', 23, /老虎一扑.*棒子断.*打死了老虎/],
    ['lin-chong', 10, /压塌.*抵住门.*故意点了火/],
    ['lu-zhishen', 7, /乌鸦.*树根/],
    ['wu-yong', 16, /白胜.*第二桶.*吴用.*瓢/],
    ['ruan-xiao-qi', 19, /阮小五.*空船.*阮小七.*迷了路/],
    ['duan-jing-zhu', 60, /白马.*抢走.*宋江/]
  ]) {
    const story = heroById(id).stories[0];
    assert.deepEqual(story.chapters, [chapter]);
    assert.match(story.reading.join(''), plot);
  }
  assert.equal(heroById('bai-sheng').stories[0], heroById('wu-yong').stories[0]);
  assert.deepEqual(heroById('huang-fu-duan').stories[0].chapters, [70, 71]);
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
    assert.match(prompt, /竖版英雄卡.*宽高比 2:3/);
    assert.match(prompt, /从头到脚完整入画/);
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
