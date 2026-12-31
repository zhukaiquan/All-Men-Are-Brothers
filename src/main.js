import { heroes, heroById, chapterUrl, sourceNote, createPortraitPrompt, portraitStyles } from './heroes.js?v=0.2.4';
import { portraitEndpoint, generatePortrait, readPortrait } from './portrait.js';

const $ = (selector) => document.querySelector(selector);
let storage;
try { storage = window.localStorage; } catch { storage = null; }
let portraitHero = null;
let portraitStyle = 'ink-wash';
const drafts = {};
const portraits = loadPortraits();

function loadPortraits() {
  try {
    const saved = JSON.parse(storage?.getItem('liangshan-portraits-v1') || '{}');
    return Object.fromEntries(heroes.flatMap(({ id }) => {
      const value = saved?.[id];
      return typeof value === 'string' && /^(data:image\/(png|jpeg|webp);base64,|https?:\/\/)/.test(value)
        ? [[id, value]] : [];
    }));
  } catch { return {}; }
}

function sourceLink(chapter) {
  return `<a class="source" href="${chapterUrl(chapter)}" target="_blank" rel="noopener noreferrer">查看原著第 ${chapter} 回 ↗</a>`;
}

function renderStoryFeatures() {
  const featured = ['wu-song', 'lin-chong', 'lu-zhishen'].map((id) => heroById(id));
  $('#story-features').innerHTML = featured.map((hero) => {
    const story = hero.stories[0];
    return `
      <article class="story-feature ${hero.color}">
        <button class="story-feature-main" data-story="${hero.id}" aria-label="阅读${hero.name}的儿童版故事">
          <span class="story-feature-kicker">${hero.nickname} · 第 ${hero.seat} 位</span>
          <strong>${story.title}</strong>
          <span>${story.reading[0]}</span>
          <em>阅读${hero.name}的儿童版故事 →</em>
        </button>
      </article>
    `;
  }).join('');
}

function renderHeroes(query = '') {
  const normalized = query.trim().toLowerCase();
  const visible = heroes.filter((hero) => [hero.name, hero.nickname, hero.star, hero.focus].join(' ').toLowerCase().includes(normalized));
  $('#hero-count').textContent = normalized ? `${visible.length} / ${heroes.length} 位好汉` : `${heroes.length} 位好汉`;
  $('#search-status').textContent = normalized && visible.length === 0 ? '没有找到这位好汉，试试姓名或绰号。' : '';
  $('#hero-cards').innerHTML = visible.map((hero) => `
    <article class="hero-card ${hero.color}">
      <button class="card-main" data-story="${hero.id}" aria-label="查看${hero.name}的人物故事">
        <div class="portrait" data-portrait="${hero.id}">
          <span class="portrait-letter" aria-hidden="true">${hero.name[0]}</span>
          <span class="seat-badge">第 ${hero.seat} 位</span>
        </div>
        <div class="hero-body">
          <div class="hero-name"><h3>${hero.name}</h3><span class="nickname">${hero.nickname}</span></div>
          <p class="hero-meta">${hero.star} · ${hero.focus.split('、').slice(0, 2).join(' · ')}</p>
          <p class="hero-intro">${hero.intro}</p>
          <div class="traits">${hero.traits.map((trait) => `<span class="trait">${trait}</span>`).join('')}</div>
          <span class="card-link">📖 读《${hero.stories[0].title}》 →</span>
        </div>
      </button>
      <button class="portrait-button" data-create="${hero.id}" aria-label="创作${hero.name}画像">✎ 创作画像</button>
    </article>
  `).join('');
  for (const hero of visible) refreshPortrait(hero.id);
}

function refreshPortrait(id) {
  const area = $(`[data-portrait="${id}"]`);
  if (!area) return;
  area.querySelector('img')?.remove();
  const letter = area.querySelector('.portrait-letter');
  letter.hidden = Boolean(portraits[id]);
  if (portraits[id]) {
    const image = document.createElement('img');
    image.alt = `${heroById(id).name}的自创画像`;
    image.onerror = () => { image.remove(); letter.hidden = false; };
    image.src = portraits[id];
    area.prepend(image);
  }
}

function showHero(id) {
  const hero = heroById(id);
  if (!hero) return;
  $('#hero-dialog-title').textContent = `${hero.name} · ${hero.nickname}`;
  const storyMarkup = hero.stories.map((story) => `
    <article class="story">
      <p class="story-label">儿童版故事${story.cast.length > 1 ? ' · ' + story.cast.join('、') : ''}</p>
      <h3>${story.title}</h3>
      <div class="story-reading">${story.reading.map((paragraph) => `<p>${paragraph}</p>`).join('')}</div>
      ${story.chapters.map(sourceLink).join(' ')}
    </article>
  `).join('');
  const relations = hero.relations.map(({ relatedId }) => {
    const related = heroById(relatedId);
    const next = related.stories[0];
    const label = hero.stories.includes(next) ? '同一篇' : `第 ${next.chapters.join('、')} 回`;
    return `<li><button data-story="${related.id}"><strong>${related.name}</strong><span>《${next.title}》</span><small>${label} →</small></button></li>`;
  }).join('');
  $('#hero-detail').innerHTML = `
    <div class="detail-hero-head"><span class="detail-seal ${hero.color}">${hero.name[0]}</span><div><p class="detail-kicker">梁山第 ${hero.seat} 位 · ${hero.star}</p><h3>${hero.name} · ${hero.nickname}</h3></div></div>
    <p class="detail-intro">${hero.intro}</p>
    <p class="detail-note">${sourceNote}</p>
    ${storyMarkup}
    <h3 class="relation-title">接着读谁的故事？</h3>
    <ul class="relation-list">${relations}</ul>
  `;
  const dialog = $('#hero-dialog');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

function savePortrait(id, value) {
  if (value) portraits[id] = value; else delete portraits[id];
  refreshPortrait(id);
  let message = value ? '画像已更新，已显示在首页人物卡上。' : '画像已移除。';
  try { storage?.setItem('liangshan-portraits-v1', JSON.stringify(portraits)); }
  catch { message += ' 本次可查看，但浏览器无法长期保存。'; }
  return message;
}

function showPortraitEditor(id) {
  portraitHero = id;
  const hero = heroById(id);
  $('#portrait-title').textContent = `创作${hero.name}的画像`;
  portraitStyle = 'ink-wash';
  $('#portrait-style').value = portraitStyle;
  $('#portrait-prompt').value = drafts[`${id}:${portraitStyle}`] ?? createPortraitPrompt(hero, portraitStyle);
  $('#portrait-status').textContent = portraitEndpoint
    ? '写好描述，就可以生成你的专属画像。'
    : '可以复制描述到 GPT 图片，再把生成的 PNG、JPG 或 WebP 画像导入这里。';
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
  if (data.story) showHero(data.story);
  if (data.create) showPortraitEditor(data.create);
});

$('#hero-search').addEventListener('input', (event) => {
  const query = event.target.value;
  $('#clear-search').hidden = !query;
  renderHeroes(query);
});
$('#clear-search').addEventListener('click', () => {
  $('#hero-search').value = '';
  $('#clear-search').hidden = true;
  renderHeroes();
  $('#hero-search').focus();
});
$('#portrait-prompt').addEventListener('input', (event) => { drafts[`${portraitHero}:${portraitStyle}`] = event.target.value; });
$('#portrait-style').addEventListener('change', (event) => {
  portraitStyle = event.target.value;
  const hero = heroById(portraitHero);
  const prompt = createPortraitPrompt(hero, portraitStyle);
  drafts[`${portraitHero}:${portraitStyle}`] = prompt;
  $('#portrait-prompt').value = prompt;
  $('#portrait-status').textContent = `${portraitStyles[portraitStyle].label}提示词已换好，可以继续按孩子的想法修改。`;
});
$('#copy-prompt').addEventListener('click', async () => {
  const field = $('#portrait-prompt');
  try { await navigator.clipboard.writeText(field.value); $('#portrait-status').textContent = '描述已复制，可以粘贴到 GPT 图片中。'; }
  catch { field.focus(); field.select(); $('#portrait-status').textContent = '已选中描述，请复制。'; }
});
$('#choose-portrait').addEventListener('click', () => $('#portrait-file').click());
$('#portrait-file').addEventListener('change', async (event) => {
  const id = portraitHero;
  const file = event.target.files[0];
  if (!file) return;
  try {
    const message = savePortrait(id, await readPortrait(file));
    if (portraitHero === id) { $('#portrait-status').textContent = message; $('#remove-portrait').hidden = false; }
  } catch (error) { $('#portrait-status').textContent = error.message; }
  event.target.value = '';
});
$('#remove-portrait').addEventListener('click', () => {
  $('#portrait-status').textContent = savePortrait(portraitHero, null);
  $('#remove-portrait').hidden = true;
});
$('#generate-portrait').addEventListener('click', async () => {
  const id = portraitHero;
  const prompt = $('#portrait-prompt').value.trim();
  if (!prompt) { $('#portrait-status').textContent = '先写一点你想创作的样子吧。'; return; }
  $('#generate-portrait').disabled = true;
  $('#portrait-status').textContent = '正在生成画像…';
  try {
    const message = savePortrait(id, await generatePortrait(id, prompt));
    if (portraitHero === id) { $('#portrait-status').textContent = message; $('#remove-portrait').hidden = false; }
  } catch (error) { if (portraitHero === id) $('#portrait-status').textContent = error.message; }
  finally { if (portraitHero === id) $('#generate-portrait').disabled = false; }
});

renderStoryFeatures();
renderHeroes();
