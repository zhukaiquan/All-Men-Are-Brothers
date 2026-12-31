import { heroById } from './heroes.js?v=0.4.0';
import { card } from './cards.js?v=0.4.0';

// 线索来自对应的儿童版故事，卡背不提前说出姓名。
export const hints = {
  'wu-song': '我拄着哨棒上了景阳冈，迎面扑来一只大老虎！',
  'lin-chong': '大雪压塌了我的草屋，我只好去山神庙过夜。',
  'lu-zhishen': '朋友们正要爬树赶乌鸦，我一用力，把整棵树拔了起来！',
  'yang-zhi': '我和索超比了五十多回合，最后两个人都升了职。',
  'ruan-xiao-er': '吴用来我家买鱼。我叫来两个弟弟，他却一条鱼也没带走。',
  'ruan-xiao-wu': '我在船上唱渔歌，等追兵围上来，船上已经没人了。',
  'ruan-xiao-qi': '哥哥刚跳进水里，我又唱着歌把追兵引进芦苇荡。',
  'guan-sheng': '我提着大刀，跟着呼延灼去找山路上的那盏红灯。',
  'qin-ming': '我说话像打雷。追着花荣上了山，连饭都没工夫吃！',
  'hu-yan-zhuo': '我把披着铠甲的战马连成一排，像一堵会跑的铁墙。',
  'dong-ping': '我一手一杆枪，追到草屋前，忽然听见一声锣响。',
  'song-jiang': '我在县衙管文书，一听说晁盖有危险，就赶去报信。',
  'wu-yong': '黄泥冈上，白胜挑了两桶酒。我的计策就藏在一只瓢里。',
  'li-kui': '我有一双板斧。上岸我力气大，下了水却输给张顺。',
  'hu-san-niang': '我骑着青马，手握双刀，一出场就捉住了王英。',
  'hua-rong': '两杆画戟缠在一起，我只用一支箭就把它们分开了。',
  'zhang-qing-arrow': '我没拉弓，徐宁却应声落马。秘密就藏在我的锦袋里。',
  'zhang-shun': '在岸上我打不过李逵，下了水，我还能把他托回岸边。'
};

const wrapper = `<span class="snack" aria-hidden="true">
  <span class="packet-body"></span><span class="packet-strip"></span>
</span>`;

function glints() {
  return `<span class="pack-sparks" aria-hidden="true">${'<i></i>'.repeat(7)}</span>`;
}

export function renderPack(album, book, cards, stage) {
  const id = book.pack?.id;
  const hero = heroById(id);
  const replay = book.pack?.revealed && stage !== 'reveal';
  const sealed = !id || stage === 'replay';
  const front = stage === 'reveal' || stage === 'repeat';
  const action = sealed ? 'tear' : 'flip';
  const prompt = sealed ? '撕开包装' : '翻开英雄卡';
  const label = front ? '装扮' + hero.name : prompt;
  const title = sealed ? '撕开干脆面，<br>里面藏着谁？' : front ? hero.name : '猜猜我是谁？';
  const eyebrow = replay ? '重温拆包' : sealed ? '开册礼' : front ? '已收入英雄册' : '好汉留了条线索';
  const intro = sealed
    ? replay ? '再拆一次，看看当初那张英雄卡。' : '每本英雄册送一包，袋里藏着一张英雄卡。'
    : front ? `梁山第 ${hero.seat} 位 · ${hero.star} · ${hero.traits.slice(0, 2).join('、')}`
      : hints[id] || `我是${hero.star}，拿手本领是${hero.traits.slice(0, 2).join('和')}。`;
  const state = stage || (sealed ? 'sealed' : 'back');
  const secondary = replay
    ? '<button class="text-button" data-pack="done">回英雄册 →</button>'
    : cards.size ? '<button class="text-button" data-library="cards">看我的卡片 →</button>'
      : '<a class="text-button" href="#story-start">先读故事 →</a>';

  album.classList.add('pack-cover');
  album.innerHTML = `<div class="cover-copy">
    <div aria-live="polite" aria-atomic="true" class="pack-caption">
      <p class="eyebrow">水 浒 传 <i></i> ${eyebrow}</p>
      <h1 id="album-title">${front ? `<small>${hero.nickname}</small>${title}` : title}</h1>
      <p class="cover-note">${intro}</p>
    </div>
    <div class="cover-actions">
      ${front
        ? `<button class="primary-button" data-card="${id}">装扮卡片</button>
           <button class="text-button" data-story="${id}">读故事 →</button>`
        : `<button class="primary-button" data-pack="${action}">${prompt} <span aria-hidden="true">${sealed ? '→' : '↻'}</span></button>${secondary}`}
    </div>
    ${front ? '<button class="replay-pack" data-pack="done">回到英雄册</button>' : ''}
  </div>
  <div class="pack-stage is-${state}">
    ${glints()}
    <button class="pack-hit" ${front ? `data-card="${id}"` : `data-pack="${action}"`} aria-label="${label}" tabindex="-1">
      <span class="prize" aria-hidden="true">
        <span class="prize-back"></span>
        ${front ? card(id, book, { signed: true }) : ''}
      </span>
      ${sealed || stage === 'opening' ? wrapper : ''}
    </button>
    ${sealed ? '<span class="tear-note" aria-hidden="true">沿虚线撕开 <b>↗</b></span>' : ''}
  </div>`;
}

// 轻点和键盘都走按钮的 click。横拖时掀起封条，松手未达距离则还原。
export function enableTearing(album) {
  let drag;
  album.addEventListener('pointerdown', event => {
    const target = event.target.closest('.pack-hit[data-pack="tear"]');
    if (!target || !event.isPrimary || event.button !== 0) return;
    target.removeEventListener('click', cancelTap);
    drag = { target, pointer: event.pointerId, x: event.clientX, width: target.clientWidth };
    target.setPointerCapture(event.pointerId);
  });
  album.addEventListener('pointermove', event => {
    if (!drag || drag.pointer !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (Math.abs(dx) < 5 && !drag.moved) return;
    drag.moved = true;
    const progress = Math.min(1, Math.abs(dx) / (drag.width * .48));
    drag.target.style.setProperty('--peel', `${progress * (dx < 0 ? -1 : 1) * 16}deg`);
    drag.target.style.setProperty('--hinge', dx < 0 ? '0%' : '100%');
  });
  album.addEventListener('pointerup', event => {
    if (!drag || drag.pointer !== event.pointerId) return;
    const { target, x, width, moved } = drag;
    reset();
    // 触屏横滑结束时浏览器通常不会再派发 click。达标就直接开袋。
    if (Math.abs(event.clientX - x) >= width * .21) {
      target.click();
    } else if (moved) {
      target.addEventListener('click', cancelTap, { once: true });
    }
  });
  function cancelTap(event) {
    if (event.detail) event.stopPropagation();
  }
  function reset() {
    if (!drag) return;
    drag.target.style.removeProperty('--peel');
    drag.target.style.removeProperty('--hinge');
    drag = null;
  }
  album.addEventListener('pointercancel', reset);
  album.addEventListener('lostpointercapture', reset);
}
