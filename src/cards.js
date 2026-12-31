import { heroById } from './heroes.js?v=0.3.0';
import { appearance, decorations, illustrated } from './album.js?v=0.3.0';

export function escapeText(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function avatar(id) {
  return `<span class="avatar"><img src="./src/art/${id}.webp" alt=""></span>`;
}

export function card(id, book, { signed = false, waiting = false } = {}) {
  const hero = heroById(id);
  const { frame, scene, stamp } = appearance(book, id);
  const image = illustrated.has(id)
    ? `<img class="figure" loading="lazy" src="./src/art/${id}.webp" alt="${hero.name}的基础画像">`
    : `<span class="name-art"><strong>${hero.name}</strong><small>${hero.star}</small></span>`;
  const seal = stamp === 'none' ? '' : `<span class="stamp stamp-${stamp}">${decorations.stamp.options[stamp]}</span>`;
  return `<span class="collectible frame-${frame}${waiting ? ' waiting' : ''}">
    <span class="painting scene-${scene}" data-portrait="${id}">
      ${image}
      <span class="rank"><small>${hero.seat <= 36 ? '天罡' : '地煞'}</small>${String(hero.seat).padStart(2, '0')}</span>
      ${seal}
    </span>
    <span class="name-plate"><small>${hero.nickname}</small><strong>${hero.name}</strong></span>
    ${signed ? `<span class="signature">${escapeText(book.name)} · 珍藏</span>` : ''}
    <span class="card-lines" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
  </span>`;
}

// 自创图来自本机，单独设置 src。图片失效时保留原本的立绘或字牌。
export function applyPortraits(root, gallery) {
  for (const area of root.querySelectorAll('[data-portrait]')) {
    const id = area.dataset.portrait;
    const current = area.querySelector('.custom-art');
    if (current?.getAttribute('src') === gallery[id]) continue;
    current?.remove();
    if (!gallery[id]) continue;
    const image = new Image();
    image.alt = `${heroById(id).name}的自创画像`;
    image.className = 'custom-art';
    image.loading = 'lazy';
    image.onerror = () => image.remove();
    image.src = gallery[id];
    area.append(image);
  }
}

const props = {
  'wu-song': '哨棒', 'lin-chong': '花枪', 'lu-zhishen': '水磨禅杖', 'yang-zhi': '宝刀',
  'ruan-xiao-er': '船桨', 'ruan-xiao-wu': '渔钩', 'ruan-xiao-qi': '长枪',
  'guan-sheng': '青龙偃月刀', 'qin-ming': '狼牙棒', 'hu-yan-zhuo': '双鞭', 'dong-ping': '双枪',
  'song-jiang': '书信', 'wu-yong': '羽扇', 'li-kui': '双斧', 'hu-san-niang': '双刀',
  'hua-rong': '弓箭', 'zhang-qing-arrow': '飞石', 'zhang-shun': '船桨'
};

export function cardBack(hero, book, read, solved) {
  return `<div class="card-back frame-${appearance(book, hero.id).frame}">
    <p>${hero.star} · 第 ${hero.seat} 位</p>
    <h3>${hero.nickname} · ${hero.name}</h3>
    <strong>拿手本领</strong>
    <p>${hero.traits.join(' · ')}</p>
    ${props[hero.id] ? `<p class="prop">随身物件 · ${props[hero.id]}</p>` : ''}
    <strong>代表故事</strong>
    <button class="back-link" data-story="${hero.id}">《${hero.stories[0].title}》 →</button>
    <strong>关联好汉</strong>
    <div class="back-links">${hero.relations.map(({ relatedId }) => `<button data-story="${relatedId}">${heroById(relatedId).name}</button>`).join('')}</div>
    <small>${read ? '<span class="read-mark">已读</span>' : '等你来读'}${solved ? '　挑战成功 ✓' : ''}</small>
  </div>`;
}
