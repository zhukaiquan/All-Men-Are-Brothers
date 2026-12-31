import { heroes, heroById } from './heroes.js?v=0.4.0';
import { starters, groups, groupProgress, groupOf, illustrated, storyCount, storyKey, challenges } from './album.js?v=0.4.0';
import { applyPortraits, avatar, card, escapeText } from './cards.js?v=0.4.0';
import { renderPack } from './pack.js?v=0.4.0';

const $ = selector => document.querySelector(selector);
const symbols = {
  cards: '<rect x="7" y="3" width="14" height="18" rx="2"/><path d="m4 6-2 13 2 .4M11 15l3-5 3 5m-4-8h2"/>',
  drawings: '<path d="M10 15c-4-3-5 3-8 5 6 2 11-1 8-5Zm-2-1L18 3c2-2 5 1 3 3L11 16m4-10 3 3"/>',
  groups: '<path d="M3 21V4m0 1c6-6 10 5 18 0l-3 5 3 5c-7 5-12-6-18 0"/>',
  stories: '<path d="M12 6C9 4 4 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-2-1-7-1-10 1v14M6 9l2 .4M16 9.4l2-.4"/>'
};

export function renderCover({ book, cards, gallery }, stage) {
  const album = $('#album');
  if (stage || (!book.pack?.revealed && cards.size < heroes.length)) {
    renderPack(album, book, cards, stage);
    applyPortraits(album, gallery);
    return;
  }
  album.classList.remove('pack-cover');
  const group = groupOf(book.pack?.id || book.starter);
  const recent = [...cards].reverse();
  const withArt = recent.filter(id => gallery[id] || illustrated.has(id));
  const display = [...new Set([
    book.pack?.id, book.starter, ...recent.filter(id => gallery[id]), ...withArt, ...recent,
    ...(group?.members || []), ...starters
  ].filter(Boolean))].slice(0, 3);
  const fan = display.map(id => {
    const owned = cards.has(id);
    const action = owned ? 'card' : 'story';
    const label = owned ? '装扮' : '读故事结交';
    return `<button class="fan-card" data-${action}="${id}" aria-label="${label}${heroById(id).name}">
      ${card(id, book, { waiting: !owned })}
      <span class="fan-action">${owned ? '装扮卡片' : '去结交'}</span>
    </button>`;
  }).join('');
  album.innerHTML = `
    <div class="cover-copy">
      <p class="eyebrow">水 浒 传 <i></i> 英 雄 册</p>
      <h1 id="album-title">我的英雄册</h1>
      <p class="cover-note">已经结交了 <b>${cards.size}</b> 位好汉。点卡片就能翻面、装扮。</p>
      <div class="cover-actions">
        <button class="primary-button" data-library="cards">看我的卡片</button>
        <a class="text-button" href="#quests">去找伙伴 <span aria-hidden="true">→</span></a>
      </div>
      ${book.pack ? '<button class="replay-pack" data-pack="replay">重温拆包</button>' : ''}
    </div>
    <div class="fan">${fan}</div>`;
  applyPortraits(album, gallery);
}

function renderProgress({ cards, gallery, book }) {
  const artwork = heroes.filter(hero => gallery[hero.id]).length;
  const complete = groups.filter(group => groupProgress(group, cards).complete).length;
  const stats = [
    ['cards', '已结交', cards.size, heroes.length], ['drawings', '自创画像', artwork, heroes.length],
    ['groups', '集齐组合', complete, groups.length], ['stories', '读过故事', book.read.length, storyCount]
  ];
  $('#progress').innerHTML = stats.map(([type, label, count, total]) => `
    <button data-library="${type}">
      <svg aria-hidden="true" viewBox="0 0 24 24">${symbols[type]}</svg>
      <span>${label}</span><span class="stat"><b>${count}</b> / ${total}</span>
    </button>`).join('');
}

function renderQuests({ book, cards, gallery }) {
  $('#group-list').innerHTML = groups.map(group => {
    const { count, complete, missing } = groupProgress(group, cards);
    const members = group.members.map(id => `<i class="${cards.has(id) ? 'filled' : ''}"></i>`).join('');
    const art = complete && gallery[group.id]
      ? `<img class="group-photo" alt="${group.name}的自创合影" data-group-photo="${group.id}">`
      : `<img class="quest-figure" src="./src/art/${group.members[0]}.webp" alt="">`;
    return `<button class="quest quest-${group.id}" data-group="${group.id}">
      ${art}
      <span class="quest-info"><strong>${group.name}</strong>
        <span class="segments">${members}<b>${count} / ${group.members.length}</b></span>
        <span>${complete ? '已解锁' : '奖励'} · ${group.reward}</span>
        <span class="quest-go">${complete ? '看组合合影' : missing.length === 1 ? '找最后一位' : '去找伙伴'} →</span>
      </span>
    </button>`;
  }).join('');
  for (const img of document.querySelectorAll('[data-group-photo]')) img.src = gallery[img.dataset.groupPhoto];

  $('#story-features').innerHTML = starters.map(id => {
    const hero = heroById(id);
    const story = hero.stories[0];
    return `<button class="story-feature" data-story="${id}" aria-label="阅读${hero.name}的儿童版故事">
      <span>第 ${story.chapters[0]} 回 · ${hero.name}${book.read.includes(storyKey(id)) ? '　已读 ✓' : ''}</span>
      <strong>${story.title}</strong>
      <span>${story.reading[0]}</span><em>读故事 →</em>
    </button>`;
  }).join('');
  const next = challenges.find(item => !book.solved.includes(item.id));
  $('#challenge').innerHTML = `<button data-quiz="${(next || challenges[0]).id}">
    ${avatar('wu-yong')}<span><strong>小小军师</strong><span>${next?.title || '再试一回'} · ${book.solved.length} / ${challenges.length}</span></span>
    <span>${book.solved.length ? '去挑战' : '答对赢军师印章'} →</span></button>`;
}

export function renderHeroes({ book, cards, gallery }) {
  const query = $('#hero-search').value.trim().toLowerCase();
  const visible = heroes.filter(hero => [hero.name, hero.nickname, hero.star, hero.focus].join(' ').toLowerCase().includes(query));
  $('#clear-search').hidden = !$('#hero-search').value;
  $('#hero-count').textContent = query ? `${visible.length} / ${heroes.length} 位好汉` : '按梁山座次排列';
  $('#search-status').textContent = !visible.length ? '没有找到这位好汉，试试姓名或绰号。' : '';
  $('#hero-cards').innerHTML = visible.map(hero => {
    const { id, name } = hero;
    const owned = cards.has(id);
    const badge = gallery[id] ? '自创' : owned ? '已结交' : illustrated.has(id) ? '有画像' : '字牌';
    return `<article class="hero-card">
      <button class="card-main" data-story="${id}" aria-label="查看${name}的人物故事">
        ${card(id, book, { waiting: !owned && !gallery[id] })}
        <span class="card-info"><b>${hero.star}</b><small>${badge}</small></span>
        <span class="hero-meta">${hero.traits.join(' · ')}</span>
        <span class="card-link">读《${hero.stories[0].title}》 →</span>
      </button>
      <div class="card-tools">
        ${owned ? `<button data-card="${id}" aria-label="装扮${name}的卡片">装扮</button>` : ''}
        <button class="portrait-button" data-create="${id}" aria-label="创作${name}画像">${gallery[id] ? '换画像' : '创作画像'}</button>
      </div></article>`;
  }).join('');
  applyPortraits($('#hero-cards'), gallery);
}

export function renderHome(state, stage) {
  const { book } = state;
  $('#profile').innerHTML = `${avatar(book.avatar)}<strong>${escapeText(book.name)}</strong><span>换册 ⌄</span>`;
  renderCover(state, stage);
  renderProgress(state);
  renderQuests(state);
  renderHeroes(state);
}
