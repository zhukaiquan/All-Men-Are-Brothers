import { heroes, heroById, scenarios, chapterUrl } from './heroes.js';
import { profiles, loadRankings, addHero, moveHero, saveRankings } from './ranking.js';
import { portraitEndpoint, generatePortrait, readPortrait } from './portrait.js';

const $ = (selector) => document.querySelector(selector);
let storage;
try { storage = window.localStorage; } catch { storage = null; }
const rankings = loadRankings(storage);
const selections = {};
let scenario = scenarios[0];
let portraitHero = null;
const drafts = {};

function loadPortraits() {
  try {
    const saved = JSON.parse(storage.getItem('liangshan-portraits-v1') || '{}');
    return Object.fromEntries(heroes.flatMap(({ id }) => {
      const value = saved?.[id];
      return typeof value === 'string' && /^(data:image\/(png|jpeg|webp);base64,|https?:\/\/)/.test(value)
        ? [[id, value]] : [];
    }));
  } catch {
    return {};
  }
}
const portraits = loadPortraits();

function sourceLink(chapter, label = `查看原著第 ${chapter} 回`) {
  return `<a class="source" href="${chapterUrl(chapter)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
}

function renderHeroes() {
  $('#hero-cards').innerHTML = heroes.map((hero) => `
    <article class="hero-card ${hero.color}">
      <div class="portrait" data-portrait="${hero.id}">
        <span class="portrait-letter" aria-hidden="true">${hero.name[0]}</span>
        <span class="seat-badge">梁山第 ${hero.seat} 位</span>
        <button class="portrait-button" data-create="${hero.id}" aria-label="创作${hero.name}画像">✎ 创作画像</button>
      </div>
      <div class="hero-body">
        <div class="hero-name"><h3>${hero.name}</h3><span class="nickname">${hero.nickname}</span></div>
        <p class="hero-meta">${hero.star} · ${hero.weapon}</p>
        <p class="hero-intro">${hero.intro}</p>
        <div class="traits">${hero.traits.map((trait) => `<span class="trait">${trait}</span>`).join('')}</div>
        <button class="secondary-button" data-story="${hero.id}">认识${hero.name} →</button>
      </div>
    </article>
  `).join('');
  for (const hero of heroes) refreshPortrait(hero.id);
}

function refreshPortrait(id) {
  const area = $(`[data-portrait="${id}"]`);
  area.querySelector('img')?.remove();
  const letter = area.querySelector('.portrait-letter');
  letter.hidden = Boolean(portraits[id]);
  if (portraits[id]) {
    const image = document.createElement('img');
    image.alt = `${heroById(id).name}的自创画像`;
    image.onerror = () => {
      image.remove();
      letter.hidden = false;
    };
    image.src = portraits[id];
    area.prepend(image);
  }
}

function showHero(id, storyIndex) {
  const hero = heroById(id);
  $('#hero-dialog-title').textContent = `${hero.name} · ${hero.nickname}`;
  const storyMarkup = hero.stories.map((story, index) => `
    <article class="story" id="detail-story-${index}">
      <h3>${story.title}</h3>
      <p>${story.text}</p>
      ${sourceLink(story.chapter)}
    </article>
  `).join('');
  $('#hero-detail').innerHTML = `
    <p>${hero.intro}</p>
    <p class="detail-meta">${hero.star} · 梁山第 ${hero.seat} 位 · ${hero.weapon}</p>
    ${storyMarkup}
    <h3>他认识谁？</h3>
    <ul class="relation-list">${hero.relations.map((relation) => `
      <li><button data-story="${relation.id}"><strong>${heroById(relation.id).name}</strong> · ${relation.note} →</button></li>
    `).join('')}</ul>
  `;
  const dialog = $('#hero-dialog');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  if (Number.isInteger(storyIndex)) {
    $(`#detail-story-${storyIndex}`)?.scrollIntoView({ block: 'nearest' });
  }
}

function renderArena() {
  $('#scenarios').innerHTML = scenarios.map((item) => `
    <button data-scenario="${item.id}" aria-pressed="${item.id === scenario.id}">${item.label}</button>
  `).join('');
  $('#arena-question').textContent = scenario.question;
  $('#contenders').innerHTML = heroes.map((hero) => {
    const evidence = scenario.evidence[hero.id];
    return `
      <article class="contender ${hero.color}">
        <h4 class="contender-name">${hero.name}</h4>
        <span class="contender-tag">${evidence.tag}</span>
        <p>${evidence.text}</p>
        <button class="story-link" data-story="${hero.id}" data-story-index="${evidence.story}">查看相关故事 ↗</button>
        <button class="vote" data-vote="${hero.id}" aria-pressed="${selections[scenario.id] === hero.id}">我选${hero.name}</button>
      </article>
    `;
  }).join('');
  renderVerdict();
}

function renderVerdict() {
  const choice = heroById(selections[scenario.id]);
  const verdict = $('#verdict');
  if (choice) {
    verdict.innerHTML = `<strong>你选了${choice.name}！</strong><span>${scenario.verdict}</span>`;
  } else {
    verdict.textContent = '看看三位好汉的故事，选一个你觉得更有优势的人。';
  }
  for (const button of $('#contenders').querySelectorAll('[data-vote]')) {
    button.setAttribute('aria-pressed', String(button.dataset.vote === choice?.id));
  }
}

function rankRow(ranking, index) {
  const hero = heroById(ranking[index]);
  if (!hero) {
    return `<li class="rank-row"><span class="rank-number">${index + 1}</span><span class="rank-empty">等你来选</span></li>`;
  }
  return `
    <li class="rank-row ${hero.color}" data-ranked="${hero.id}">
      <span class="rank-number">${index + 1}</span>
      <span class="rank-name">${hero.name}</span>
      <button class="rank-control" data-move="-1" data-hero="${hero.id}" aria-label="${hero.name}上移" ${index === 0 ? 'disabled' : ''}>↑</button>
      <button class="rank-control" data-move="1" data-hero="${hero.id}" aria-label="${hero.name}下移" ${index === ranking.length - 1 ? 'disabled' : ''}>↓</button>
    </li>
  `;
}

function renderRanking(profileId) {
  const board = $(`[data-profile="${profileId}"]`);
  const ranking = rankings[profileId];
  board.querySelector('.rank-list').innerHTML = heroes.map((_, index) => rankRow(ranking, index)).join('');
  board.querySelector('.add-heroes').innerHTML = heroes.filter((hero) => !ranking.includes(hero.id)).map((hero) =>
    `<button class="add-hero ${hero.color}" data-add="${hero.id}">+ ${hero.name}</button>`
  ).join('');
  board.querySelector('[data-reset]').disabled = !ranking.length;
}

function renderRankings() {
  $('#ranking-boards').innerHTML = profiles.map((profile) => `
    <article class="ranking-board" data-profile="${profile.id}">
      <div class="ranking-header">
        <h3>${profile.label}的榜单</h3>
        <button class="subtle-button" data-reset>重新排</button>
      </div>
      <ol class="rank-list" aria-label="${profile.label}的英雄排名"></ol>
      <div class="add-heroes"></div>
    </article>
  `).join('');
  profiles.forEach(({ id }) => renderRanking(id));
}

function persistRanking(profile) {
  renderRanking(profile);
  const label = profiles.find(({ id }) => id === profile).label;
  $('#ranking-feedback').textContent = saveRankings(storage, rankings)
    ? `${label}的榜单已保存。`
    : '本次榜单已更新，当前浏览器无法保存到本机。';
}

function savePortrait(id, value) {
  if (value) portraits[id] = value;
  else delete portraits[id];
  refreshPortrait(id);
  let message = value ? '画像已更新！' : '画像已移除。';
  try {
    storage.setItem('liangshan-portraits-v1', JSON.stringify(portraits));
  } catch {
    message += ' 本次可查看，浏览器无法长期保存。';
  }
  return message;
}

function showPortraitEditor(id) {
  portraitHero = id;
  const hero = heroById(id);
  $('#portrait-title').textContent = `创作${hero.name}的画像`;
  $('#portrait-prompt').value = drafts[id] ?? hero.prompt;
  $('#portrait-status').textContent = portraitEndpoint
    ? '写好描述，就可以生成你的专属画像。'
    : '可以复制描述到生图工具，再把生成的 PNG、JPG 或 WebP 画像导入这里。';
  $('#generate-portrait').hidden = !portraitEndpoint;
  $('#generate-portrait').disabled = false;
  $('#remove-portrait').hidden = !portraits[id];
  $('#portrait-file').value = '';
  $('#portrait-dialog').showModal();
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const data = button.dataset;
  if (data.close) document.getElementById(data.close).close();
  if (data.story) showHero(data.story, data.storyIndex === undefined ? undefined : Number(data.storyIndex));
  if (data.create) showPortraitEditor(data.create);
  if (data.scenario) {
    scenario = scenarios.find((item) => item.id === data.scenario);
    renderArena();
    $(`[data-scenario="${scenario.id}"]`).focus({ preventScroll: true });
  }
  if (data.vote) {
    selections[scenario.id] = data.vote;
    renderVerdict();
  }
  const board = button.closest('[data-profile]');
  if (board) {
    const profile = board.dataset.profile;
    if (data.add) rankings[profile] = addHero(rankings[profile], data.add);
    else if (data.move) rankings[profile] = moveHero(rankings[profile], data.hero, Number(data.move));
    else if ('reset' in data) rankings[profile] = [];
    else return;
    persistRanking(profile);
    const focusTarget = data.move
      ? board.querySelector(`[data-hero="${data.hero}"][data-move="${data.move}"]:not(:disabled)`) ||
        board.querySelector(`[data-hero="${data.hero}"]:not(:disabled)`)
      : board.querySelector('[data-add]') || board.querySelector('[data-reset]');
    focusTarget?.focus({ preventScroll: true });
  }
});

$('#portrait-prompt').addEventListener('input', (event) => {
  drafts[portraitHero] = event.target.value;
});

$('#copy-prompt').addEventListener('click', async () => {
  const field = $('#portrait-prompt');
  try {
    await navigator.clipboard.writeText(field.value);
    $('#portrait-status').textContent = '描述已复制，可以在生图工具中使用。';
  } catch {
    field.focus();
    field.select();
    $('#portrait-status').textContent = '已选中描述，请复制。';
  }
});

$('#choose-portrait').addEventListener('click', () => $('#portrait-file').click());
$('#portrait-file').addEventListener('change', async (event) => {
  const id = portraitHero;
  const file = event.target.files[0];
  if (!file) return;
  try {
    const dataUrl = await readPortrait(file);
    const message = savePortrait(id, dataUrl);
    if (portraitHero === id) {
      $('#portrait-status').textContent = message;
      $('#remove-portrait').hidden = false;
    }
  } catch (error) {
    $('#portrait-status').textContent = error.message;
  }
  event.target.value = '';
});

$('#remove-portrait').addEventListener('click', () => {
  $('#portrait-status').textContent = savePortrait(portraitHero, null);
  $('#remove-portrait').hidden = true;
});

$('#generate-portrait').addEventListener('click', async () => {
  const id = portraitHero;
  const prompt = $('#portrait-prompt').value.trim();
  if (!prompt) {
    $('#portrait-status').textContent = '先写一点你想创作的样子吧。';
    return;
  }
  $('#generate-portrait').disabled = true;
  $('#portrait-status').textContent = '正在生成画像…';
  try {
    const url = await generatePortrait(id, prompt);
    const message = savePortrait(id, url);
    if (portraitHero === id) {
      $('#portrait-status').textContent = message;
      $('#remove-portrait').hidden = false;
    }
  } catch (error) {
    if (portraitHero === id) $('#portrait-status').textContent = error.message;
  } finally {
    if (portraitHero === id) $('#generate-portrait').disabled = false;
  }
});

renderHeroes();
renderArena();
renderRankings();
