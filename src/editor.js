import { heroById, createPortraitPrompt, portraitStyles } from './heroes.js?v=0.3.0';
import { groupPrompt } from './album.js?v=0.3.0';
import { portraitEndpoint, generatePortrait, readPortrait } from './portrait.js?v=0.3.0';
import { writePortrait } from './library.js?v=0.3.0';

const $ = selector => document.querySelector(selector);
const dialog = $('#portrait-dialog');
const style = $('#portrait-style');
const field = $('#portrait-prompt');
const status = $('#portrait-status');
const fileInput = $('#portrait-file');
const remove = $('#remove-portrait');

export function setupEditor({ galleryDB, storage, galleries, onChange }) {
  const drafts = new Map();
  let session;
  const key = () => `${session.slot}:${session.id}:${style.value}`;
  const current = () => galleries[session.slot][session.id];

  function showPreview() {
    remove.hidden = !current();
    $('#preview-art').replaceChildren();
    if (!current()) return;
    const image = new Image();
    image.alt = session.group ? '我的合影' : '我的画像';
    image.src = current();
    $('#preview-art').append(image);
  }

  function loadPrompt() {
    const { group, id } = session;
    field.value = drafts.get(key()) ?? (group ? groupPrompt(group) : createPortraitPrompt(heroById(id), style.value));
  }

  function setBusy(busy) {
    for (const action of [$('#choose-portrait'), $('#generate-portrait'), remove]) action.disabled = busy;
  }

  async function update(readImage) {
    const edit = session;
    const { slot, id, group } = edit;
    setBusy(true);
    status.textContent = readImage ? '正在准备图片…' : '正在移除…';
    try {
      const value = readImage ? await readImage() : null;
      if (value) {
        const image = new Image();
        image.src = value;
        try { await image.decode(); }
        catch { throw new Error('图片打不开，请换一张完整的 PNG、JPG 或 WebP 图片。'); }
      }
      const db = await galleryDB;
      if (edit !== session) return;
      let saved = true;
      try { await writePortrait(db, storage, slot, id, value); }
      catch { saved = false; }
      if (value) galleries[slot][id] = value; else delete galleries[slot][id];
      onChange(slot, id);
      if (edit !== session) return;
      showPreview();
      status.textContent = saved
        ? value ? (group ? '合影已保存在这个组合里。' : '画像已保存，首页的卡片也换好了。') : '已恢复原来的画面。'
        : '浏览器无法保存这次改动。仅本次有效，请保留原图，检查浏览器的存储空间。';
    } catch (error) {
      if (edit === session) status.textContent = error.message;
    } finally {
      if (edit === session) setBusy(false);
    }
  }

  field.addEventListener('input', () => drafts.set(key(), field.value));
  style.addEventListener('change', () => {
    loadPrompt();
    status.textContent = `已换成${portraitStyles[style.value].label}，还可以自己改一改。`;
  });
  $('#copy-prompt').addEventListener('click', async () => {
    const edit = session;
    try {
      await navigator.clipboard.writeText(field.value);
      if (session === edit) status.textContent = '提示词已复制，可以粘贴到 GPT 图片中。';
    } catch {
      if (session !== edit) return;
      field.focus();
      field.select();
      status.textContent = '已选中提示词，请复制。';
    }
  });
  $('#choose-portrait').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (file) update(() => readPortrait(file));
  });
  remove.addEventListener('click', () => update(null));
  $('#generate-portrait').addEventListener('click', () => {
    const prompt = field.value.trim();
    if (!prompt) {
      status.textContent = '先写一点你想创作的样子吧。';
      return;
    }
    update(() => generatePortrait(session.id, prompt));
  });

  return function showEditor(slot, id, group) {
    session = { slot, id, group };
    $('#portrait-title').textContent = group ? `创作${group.name}合影` : `创作${heroById(id).name}的画像`;
    $('#portrait-instruction').textContent = `复制提示词，和家长一起到 GPT 图片或其他生图工具画一张${group ? '横版 3:2 合影' : '竖版 2:3 画像（如 1024 × 1536）'}，再把喜欢的图导入这里。图片只保存在当前浏览器。`;
    $('#style-picker').hidden = Boolean(group);
    style.value = 'ink-wash';
    loadPrompt();
    $('#generate-portrait').hidden = !portraitEndpoint || Boolean(group);
    $('#choose-portrait').textContent = group ? '导入合影' : '导入画像';
    remove.textContent = group ? '移除当前合影' : '移除当前画像';
    status.textContent = '可以用 PNG、JPG 或 WebP 图片，最大 8 MB。';
    showPreview();
    setBusy(false);
    dialog.showModal();
    dialog.scrollTop = 0;
  };
}
