import { heroes, heroById, chapterUrl, sourceNote } from './heroes.js?v=0.4.0';
import {
  avatars, groups, groupOf, groupProgress, clues, decorations, challenges,
  collected, openPack, revealPack, storyKey, newCompanions, finishStory, appearance, dress, unlocked, answerChallenge
} from './album.js?v=0.4.0';
import { loadLibrary, saveBook, openGallery } from './library.js?v=0.4.0';
import { renderCover, renderHome, renderHeroes } from './home.js?v=0.4.0';
import { applyPortraits, avatar, card, cardBack, escapeText } from './cards.js?v=0.4.0';
import { enableTearing } from './pack.js?v=0.4.0';
import { setupEditor } from './editor.js?v=0.4.0';

const $ = selector => document.querySelector(selector);
const dialog = $('#hero-dialog');
const detail = $('#hero-detail');
let storage;
try { storage = window.localStorage; } catch { storage = null; }
const { books, galleries, active } = loadLibrary(storage);
let slot = active;
let book = books[slot];
let cards = collected(book);
let gallery = galleries[slot];
let dirty = false;
const current = () => ({ book, cards, gallery });
const getGroup = id => groups.find(group => group.id === id);
const hasRead = id => book.read.includes(storyKey(id));
const names = ids => ids.map(id => heroById(id).name).join('、');

function warn(message) {
  $('#storage-warning').hidden = false;
  $('#storage-warning').textContent = message;
}

function save() {
  cards = collected(book);
  dirty = true;
  const saved = saveBook(storage, slot, book);
  if (!saved) warn('浏览器无法保存进度。本次可以继续玩，关闭后可能会丢失。');
  return saved;
}

function openPage(kind, title, html) {
  dialog.className = kind;
  $('#hero-dialog-title').textContent = title;
  detail.innerHTML = html;
  applyPortraits(detail, gallery);
  if (!dialog.open) dialog.showModal();
  $('#hero-dialog-title').focus({ preventScroll: true });
  dialog.scrollTop = 0;
}

dialog.addEventListener('close', () => {
  if (!dirty) return;
  const old = document.activeElement;
  renderHome(current());
  dirty = false;
  if (!old.isConnected) {
    const label = old.getAttribute('aria-label');
    const selector = label ? `button[aria-label="${CSS.escape(label)}"]` : '';
    const next = (selector && $(selector)) || $('#album button');
    next?.focus({ preventScroll: true });
  }
});

function showProfile(selected = slot) {
  const profile = books[selected];
  const choices = books.map((item, index) => `
    <button data-slot="${index}" aria-pressed="${index === selected}">
      ${avatar(item.avatar)}<span><b>${escapeText(item.name)}</b><small>${index === slot ? '当前 · ' : ''}${collected(item).size} 张卡</small></span>
    </button>`).join('');
  openPage('profile-page', '选择英雄册', `
    <div class="book-choices">${choices}</div>
    <form id="profile-form" data-selected="${selected}">
      <label for="profile-name">给自己起个昵称</label>
      <input id="profile-name" name="name" maxlength="8" required autocomplete="off" value="${escapeText(profile.name)}">
      <fieldset><legend>选个头像</legend>
        <div class="avatars">${avatars.map(id => `<label>
          <input type="radio" name="avatar" value="${id}" aria-label="${heroById(id).name}" ${profile.avatar === id ? 'checked' : ''}>
          ${avatar(id)}</label>`).join('')}</div>
      </fieldset>
      <p class="hint">两本英雄册各自保存。只在这台设备的当前浏览器里能找到，清除网站数据会丢失。昵称用小名就好。</p>
      <button class="primary-button" type="submit">${selected === slot ? '保存并打开' : '换到这本英雄册'}</button>
    </form>`);
}

detail.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const fields = new FormData(form);
  const name = fields.get('name').trim();
  if (!name) {
    $('#profile-name').value = '';
    $('#profile-name').reportValidity();
    return;
  }
  slot = Number(form.dataset.selected);
  book = books[slot];
  gallery = galleries[slot];
  book.name = name;
  book.avatar = fields.get('avatar');
  $('#hero-search').value = '';
  save();
  dialog.close();
  window.scrollTo(0, 0);
});

function showLibrary(type) {
  if (type === 'groups') {
    openPage('group-index', '我的组合', groups.map(group => {
      const { count, complete } = groupProgress(group, cards);
      return `<button class="index-row" data-group="${group.id}">${avatar(group.members[0])}<span><b>${group.name}</b><small>${complete ? '已解锁' : '奖励'} · ${group.reward}</small></span><em>${count} / ${group.members.length} →</em></button>`;
    }).join(''));
    return;
  }
  if (type === 'stories') {
    const stories = heroes.filter(hero => hero.id === storyKey(hero.id));
    openPage('story-index', `儿童版故事 · 已读 ${book.read.length} / ${stories.length}`,
      stories.sort((a, b) => a.stories[0].chapters[0] - b.stories[0].chapters[0]).map(hero => {
        const story = hero.stories[0];
        return `<button class="index-row" data-story="${hero.id}"><span><b>${story.title}</b>
          <small>第 ${story.chapters.join('、')} 回 · ${story.cast.join('、')}</small></span><em>${hasRead(hero.id) ? '已读 ✓' : '去读 →'}</em></button>`;
      }).join(''));
    return;
  }
  const drawings = type === 'drawings';
  const shown = drawings ? heroes.filter(hero => gallery[hero.id]).map(hero => hero.id) : [...cards].reverse();
  const empty = drawings ? '可以从任意一张人物卡开始，复制提示词，导入自己的画。' : '撕开干脆面，或读完一篇故事结交好汉。';
  const list = shown.map(id => `<button ${cards.has(id) ? 'data-card' : 'data-create'}="${id}">
    ${card(id, book, { signed: true })}<span>${cards.has(id) ? '翻面 · 装扮' : '更换画像'}</span></button>`).join('');
  openPage('shelf-page', `${drawings ? '自创画像' : '我的卡片'} · ${shown.length} 张`, shown.length
    ? `<div class="shelf">${list}</div>`
    : `<p>${empty}</p><button class="primary-button" data-jump="${drawings ? 'heroes' : 'album'}">${drawings ? '去创作' : '去拆包'} →</button>`);
}

function showStory(id) {
  const hero = heroById(id);
  const story = hero.stories[0];
  const read = hasRead(id);
  const companions = hero.relations.map(({ relatedId }) => {
    const related = heroById(relatedId);
    const next = related.stories[0];
    const label = story === next ? '同一篇' : `第 ${next.chapters.join('、')} 回`;
    return `<li><button data-story="${related.id}"><strong>${related.name}</strong><span>《${next.title}》</span><small>${label} →</small></button></li>`;
  }).join('');
  const remaining = newCompanions(cards, id);
  const btn = read ? `查看${hero.name}的卡片` : remaining.length ? `读完了，结交${names(remaining)}` : '读完了，盖上已读印';
  const quiz = challenges.find(item => storyKey(item.hero) === storyKey(id) && !book.solved.includes(item.id))
    || challenges.find(item => storyKey(item.hero) === storyKey(id));
  openPage('story-page', `${hero.name} · ${hero.nickname}`, `
    <div class="detail-hero-head">
      <span class="detail-card">${card(id, book)}</span>
      <div><strong>梁山第 ${hero.seat} 位 · ${hero.star}</strong>
      <p>${hero.intro}</p>
      <button class="text-button" data-${cards.has(id) ? 'card' : 'create'}="${id}">${cards.has(id) ? '装扮英雄卡' : '创作画像'} →</button></div>
    </div>
    <article class="story">
      <p class="story-label">儿童版故事 · ${story.cast.join('、')}${read ? '　已读 ✓' : ''}</p>
      <h3>${story.title}</h3>
      <div class="story-reading">${story.reading.map(paragraph => `<p>${paragraph}</p>`).join('')}</div>
      <button class="primary-button story-end" data-${read ? 'card' : 'finish'}="${id}">${btn} →</button>
      ${quiz ? `<button class="text-button quiz-link" data-quiz="${quiz.id}">小小军师 · ${quiz.title} →</button>` : ''}
      <p class="source">${sourceNote}　${story.chapters.map(chapter => `<a href="${chapterUrl(chapter)}" target="_blank" rel="noopener noreferrer">查看原著第 ${chapter} 回 ↗</a>`).join(' ')}</p>
    </article>
    <h3 class="relation-title">接着读谁的故事？</h3>
    <ul class="relation-list">${companions}</ul>`);
}

function groupLead(group) {
  const { missing, complete, count } = groupProgress(group, cards);
  const target = missing[0];
  return `<div class="lead">
    <button class="lead-title" data-group="${group.id}"><b>${group.name} · ${count} / ${group.members.length}</b><span>看组合 →</span></button>
    ${complete
      ? `<p>集齐了！已解锁${group.reward}和组合合影。</p>
         <button class="secondary-button" data-group="${group.id}">看合影，试试新装扮 →</button>`
      : `<p>${clues[target]}</p><button class="secondary-button" data-story="${target}">${missing.length === 1 ? '找最后一位' : '去找' + heroById(target).name} →</button>`}
  </div>`;
}

function showGroup(id) {
  const group = getGroup(id);
  const { count, complete } = groupProgress(group, cards);
  const members = group.members.map(member => {
    const hero = heroById(member);
    const owned = cards.has(member);
    return `<button class="index-row member" data-${owned ? 'card' : 'story'}="${member}">
      ${avatar(member)}
      <span><b>${hero.nickname} · ${hero.name}</b><small>${owned ? '已结交 ✓' : clues[member]}</small></span>
      <em>${owned ? '装扮' : '读故事'} →</em></button>`;
  }).join('');
  openPage('group-page', `${group.name} · ${count} / ${group.members.length}`, `
    <div class="group-picture quest-${id}">
      ${complete && gallery[id] ? '<img class="saved-photo" alt="我的组合合影">' : group.members.map(member =>
        `<img class="${cards.has(member) || complete ? '' : 'silhouette'}" src="./src/art/${member}.webp" alt="${heroById(member).name}">`).join('')}
    </div>
    <div class="group-intro">
      <strong>${complete ? '已解锁' : '集齐可得'} · ${group.reward}和合影提示词</strong>
      ${complete ? `<button class="primary-button" data-create="${id}">${gallery[id] ? '更换' : '创作'}组合合影 →</button>`
        : '<p>读完故事，在结尾点“结交”，就能把好汉带回英雄册。</p>'}
    </div>${members}`);
  if (complete && gallery[id]) $('.saved-photo').src = gallery[id];
}

function dressingRoom(id) {
  const look = appearance(book, id);
  const rewards = unlocked(book, cards);
  return Object.entries(decorations).map(([part, { title, options }]) => `
    <fieldset class="decorations"><legend>${title}</legend><div>
      ${Object.entries(options).map(([value, label]) => {
        const group = groups.find(item => item.unlock === value);
        const locked = (group || value === 'plan') && !rewards.includes(value);
        const attributes = locked
          ? `class="locked" data-${group ? 'group' : 'quiz'}="${group?.id || challenges[0].id}" title="${group ? '集齐' + group.name : '答对一道小小军师'}解锁"`
          : `data-dress="${part}" data-value="${value}" aria-pressed="${value === look[part]}"`;
        return `<button ${attributes}>${locked ? '<span class="lock" aria-label="待解锁"></span>' :
          part === 'stamp' ? '' : `<i class="swatch ${part}-${value}"></i>`}${label}</button>`;
      }).join('')}
    </div></fieldset>`).join('');
}

function showCard(id, message = '', newIds = []) {
  if (!cards.has(id)) return showStory(id);
  const hero = heroById(id);
  const group = groupOf(id) || newIds.map(groupOf).find(Boolean);
  const related = challenges.filter(item => storyKey(item.hero) === storyKey(id));
  const relatedQuiz = related.find(item => !book.solved.includes(item.id)) || related[0];
  const more = newIds.filter(member => member !== id);
  const next = hero.relations.map(({ relatedId }) => relatedId).find(other => !cards.has(other));
  openPage('card-page', message || `${hero.name}的英雄卡`, `
    ${more.length ? `<div class="also-collected">还结交了${more.map(member =>
      `<button class="text-button" data-card="${member}">${heroById(member).name} →</button>`).join('')}</div>` : ''}
    ${group ? `<button class="mobile-lead" data-group="${group.id}">${group.name} · ${groupProgress(group, cards).count} / ${group.members.length}
      <span>${groupProgress(group, cards).complete ? '已解锁' + group.reward : '去找伙伴'} →</span></button>` : ''}
    <div class="workshop" data-editing="${id}">
      <div class="card-view">
        <div class="card-stage">
          <div id="card-front">${card(id, book, { signed: true })}</div>
          <div id="card-back" hidden>${cardBack(hero, book, hasRead(id), related.some(item => book.solved.includes(item.id)))}</div>
        </div>
        <button class="text-button" data-flip aria-pressed="false">翻面看本领 ↻</button>
      </div>
      <div class="wardrobe">
        <div class="tools-title"><h3>装扮卡片</h3><span id="dress-status" role="status">${dirty && !$('#storage-warning').hidden ? '仅本次有效' : '选好自动保存'}</span></div>
        ${dressingRoom(id)}
        <div class="editor-actions">
          <button class="primary-button" data-create="${id}">${gallery[id] ? '更换画像' : '创作画像'}</button>
          <button class="secondary-button" data-story="${id}">${hasRead(id) ? '重读故事' : '读故事'} →</button>
        </div>
      </div>
    </div>
    ${group ? groupLead(group) : next ? `<div class="lead"><b>再认识一位好汉</b><p>${clues[next] || '下一篇 · ' + heroById(next).stories[0].title}</p>
      <button class="secondary-button" data-story="${next}">去找${heroById(next).name} →</button></div>` : ''}
    <div class="card-footer">
      <button class="text-button" data-library="cards">我的卡片 · ${cards.size} 张</button>
      ${relatedQuiz ? `<button class="text-button" data-quiz="${relatedQuiz.id}">小小军师 · ${relatedQuiz.title} →</button>` : ''}
    </div>`);
}

function flipCard(back) {
  $('#card-front').hidden = back;
  $('#card-back').hidden = !back;
  const toggle = $('[data-flip]');
  toggle.textContent = back ? '翻回正面 ↻' : '翻面看本领 ↻';
  toggle.setAttribute('aria-pressed', String(back));
}

function changeDecoration(button) {
  const id = $('.workshop').dataset.editing;
  const { dress: part, value } = button.dataset;
  if (!dress(book, id, part, value)) return;
  const saved = save();
  for (const other of detail.querySelectorAll(`[data-dress="${part}"]`)) {
    other.setAttribute('aria-pressed', String(other === button));
  }
  flipCard(false);
  $('#card-front').innerHTML = card(id, book, { signed: true });
  $('.card-back').className = `card-back frame-${appearance(book, id).frame}`;
  applyPortraits($('#card-front'), gallery);
  $('#dress-status').textContent = saved ? '已保存 ✓' : '仅本次有效';
}

function quizProgress() {
  return `已答对 ${book.solved.length} / ${challenges.length} · ${book.solved.length ? '已获得军师印章' : '答对一题就能获得军师印章'}`;
}

function showQuiz(id) {
  const question = challenges.find(item => item.id === id);
  openPage('quiz-page', '小小军师', `
    <div class="quiz-title">${avatar('wu-yong')}<div>
      <p class="hint">${quizProgress()}</p>
      <h3>${question.title}</h3></div></div>
    <p class="question">${question.question}</p>
    <div class="answers" data-question="${id}">${question.choices.map((choice, index) =>
      `<button class="secondary-button" data-answer="${index}">${choice}</button>`).join('')}</div>
    <div id="feedback" role="status"></div>
    <button class="text-button" data-story="${question.hero}">回故事找线索 · 《${heroById(question.hero).stories[0].title}》 →</button>`);
}

function checkAnswer(button) {
  const id = $('.answers').dataset.question;
  const question = challenges.find(item => item.id === id);
  const first = !book.solved.length;
  if (!answerChallenge(book, id, Number(button.dataset.answer))) {
    $('#feedback').textContent = `再试试！${question.hint}`;
    return;
  }
  save();
  $('.quiz-title .hint').textContent = quizProgress();
  button.classList.add('correct');
  for (const choice of detail.querySelectorAll('[data-answer]')) choice.disabled = true;
  const index = challenges.indexOf(question);
  const next = challenges.find(item => !book.solved.includes(item.id)) || challenges[(index + 1) % challenges.length];
  const hero = cards.has(question.hero) ? question.hero : [...cards].at(-1);
  $('#feedback').innerHTML = `<strong>答对了！${first ? '获得军师印章。' : ''}</strong><p>${question.reason}</p>
    <div class="editor-actions">
      <button class="primary-button" data-quiz="${next.id}">${book.solved.length === challenges.length ? '再玩一题' : '下一题'} →</button>
      ${hero ? `<button class="secondary-button" data-card="${hero}">去盖印章</button>` : '<button class="secondary-button" data-jump="album">拆包领卡盖章</button>'}
    </div>`;
}

function refreshArt(id) {
  dirty = true;
  if (!dialog.open) {
    renderHome(current());
    dirty = false;
  } else if (getGroup(id)) showGroup(id);
  else if (dialog.classList.contains('shelf-page')) showLibrary('drawings');
  else {
    applyPortraits(detail, gallery);
    const create = detail.querySelector('[data-create]');
    if (create) create.textContent = gallery[id] ? '更换画像' : '创作画像';
  }
}

const galleryDB = openGallery(galleries).then(db => {
  renderHome(current());
  if (dialog.open) applyPortraits(detail, gallery);
  return db;
}).catch(() => {
  warn('浏览器无法打开本地画册。仍可读故事和收卡，新导入的图片只能在本次查看。');
  return null;
});

const showEditor = setupEditor({
  galleryDB, storage, galleries,
  onChange: (owner, id) => { if (owner === slot) refreshArt(id); }
});

const tearSound = new Audio('./src/art/tear.mp3');
tearSound.volume = .35;
enableTearing($('#album'));

function playPack(action) {
  let stage;
  if (action === 'tear') {
    const first = !book.pack;
    if (!openPack(book)) return;
    if (first) save();
    tearSound.currentTime = 0;
    tearSound.play().catch(() => {}); // 浏览器静音或阻止播放时照常开包
    stage = 'opening';
  } else if (action === 'flip') {
    if (revealPack(book)) {
      save();
      stage = 'reveal';
    } else {
      stage = 'repeat';
    }
  } else if (action === 'replay') {
    stage = 'replay';
  }
  if (stage === 'reveal') renderHome(current(), stage);
  else renderCover(current(), stage);
  dirty = false;
  $('#album .primary-button').focus({ preventScroll: true });
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const data = button.dataset;
  // 手快连点时，先让卡片从袋里滑出来，避免跳过猜人或直接打开装扮。
  if (event.detail && button.closest('.pack-cover') &&
      $('.prize')?.getAnimations().some(animation => animation.currentTime < 400)) return;
  if (data.close) document.getElementById(data.close).close();
  if (data.jump) {
    dialog.close();
    document.getElementById(data.jump).scrollIntoView();
  }
  if ('profile' in data) showProfile();
  if (data.slot) showProfile(Number(data.slot));
  if (data.library) showLibrary(data.library);
  if (data.group) showGroup(data.group);
  if (data.story) showStory(data.story);
  if (data.card) showCard(data.card);
  if ('flip' in data) flipCard($('#card-back').hidden);
  if (data.dress) changeDecoration(button);
  if (data.pack) playPack(data.pack);
  if (data.finish) {
    const added = finishStory(book, data.finish);
    save();
    const title = added.length > 1 ? `获得 ${added.length} 张英雄卡！` : added.length ? `结交了${names(added)}！` : '故事已读完！';
    const featured = added.length && !added.includes(data.finish) ? added[0] : data.finish;
    showCard(featured, title, added);
  }
  if (data.create) {
    const group = getGroup(data.create);
    if (!group || groupProgress(group, cards).complete) showEditor(slot, data.create, group);
  }
  if (data.quiz) showQuiz(data.quiz);
  if ('answer' in data) checkAnswer(button);
  if ('help' in data) openPage('help-page', '怎么玩', `
    <h3>撕开干脆面，猜猜是谁</h3><p>右上角可以切换两本英雄册，每本送一包干脆面。横着撕开袋口，也可以点一下包装。看线索猜一猜，翻开卡片就自动收进册子。重温拆包时还是原来那张卡。</p>
    <h3>装扮你的英雄卡</h3><p>点卡片就能翻面、选卡框、换背景和盖章。用自己的昵称署名，还能在右上角换头像。</p>
    <h3>读完故事，结交好汉</h3><p>每篇末尾都有“读完了”按钮。一篇里有几位主角，就能一次结交几位。全部故事随时都能读。</p>
    <h3>跟着线索找伙伴</h3><p>集齐一组能解锁新装扮和合影。小小军师可以随时玩，答错了能再试，不影响收卡。</p>
    <h3>自己来画</h3><p>18 位好汉带有基础画像，其余是山水字牌。每位都能换上自己的画。画像和进度只保存在当前浏览器，请保留喜欢的原图。</p>`);
});

$('#hero-search').addEventListener('input', () => renderHeroes(current()));
$('#clear-search').addEventListener('click', () => {
  $('#hero-search').value = '';
  renderHeroes(current());
  $('#hero-search').focus();
});

if (!storage) warn('浏览器无法保存进度。本次可以继续玩，关闭后可能会丢失。');
renderHome(current());
