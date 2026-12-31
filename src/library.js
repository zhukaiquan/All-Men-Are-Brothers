import { heroes } from './heroes.js?v=0.3.0';
import { groups, restoreBook } from './album.js?v=0.3.0';

const activeKey = 'liangshan-active-v1';
const bookKey = slot => `liangshan-book-v1:${slot}`;
const legacyKey = 'liangshan-portraits-v1';
const validKeys = new Set([...heroes, ...groups].map(item => item.id));

function read(storage, key) {
  try { return JSON.parse(storage?.getItem(key) || 'null'); }
  catch { return null; }
}

export function loadLibrary(storage) {
  const legacy = read(storage, legacyKey);
  const portraits = Object.fromEntries(heroes.flatMap(({ id }) => {
    const value = legacy?.[id];
    return isPortrait(value) ? [[id, value]] : [];
  }));
  return {
    active: read(storage, activeKey) === 1 ? 1 : 0,
    books: [0, 1].map(slot => restoreBook(slot, read(storage, bookKey(slot)))),
    galleries: [portraits, {}]
  };
}

export function saveBook(storage, slot, book) {
  try {
    storage.setItem(bookKey(slot), JSON.stringify(book));
    storage.setItem(activeKey, String(slot));
    return true;
  } catch { return false; }
}

function isPortrait(value) {
  return typeof value === 'string' && /^(data:image\/(png|jpeg|webp);base64,|https?:\/\/)/.test(value);
}

// 两本册子的图片可能远超 localStorage 的容量，按册号和人物（或组合）逐张存取。
export async function openGallery(galleries) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('my-liangshan-art', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('portraits', { keyPath: ['slot', 'id'] });
    request.onsuccess = () => resolve(request.result);
    request.onerror = request.onblocked = () => reject(new Error('无法打开本地画册'));
  });
  db.onversionchange = () => db.close();
  const rows = await new Promise((resolve, reject) => {
    const request = db.transaction('portraits').objectStore('portraits').getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  for (const { slot, id, value } of rows) {
    if ((slot === 0 || slot === 1) && validKeys.has(id) && isPortrait(value)) galleries[slot][id] = value;
  }
  return db;
}

export async function writePortrait(db, storage, slot, id, value) {
  if (!db || !validKeys.has(id)) throw new Error('无法保存到本地画册');
  // 旧版画像属于第一册。只在孩子主动替换或移除该图时才清理对应的旧记录。
  const legacy = slot === 0 ? read(storage, legacyKey) : null;
  const removeLegacy = () => {
    if (legacy?.[id]) {
      delete legacy[id];
      storage.setItem(legacyKey, JSON.stringify(legacy));
    }
  };
  if (!value) removeLegacy();
  await new Promise((resolve, reject) => {
    const tx = db.transaction('portraits', 'readwrite');
    const store = tx.objectStore('portraits');
    if (value) store.put({ slot, id, value });
    else store.delete([slot, id]);
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
  });
  if (value) removeLegacy();
}
