import { heroes } from './heroes.js';

export const profiles = [
  { id: 'elder', label: '哥哥' },
  { id: 'younger', label: '弟弟' }
];

export function normalizeRanking(value) {
  if (!Array.isArray(value)) return [];
  const validIds = new Set(heroes.map((hero) => hero.id));
  return [...new Set(value.filter((id) => validIds.has(id)))];
}

export function loadRankings(storage) {
  try {
    const stored = JSON.parse(storage.getItem('liangshan-rankings-v1') || '{}');
    return Object.fromEntries(profiles.map(({ id }) => [id, normalizeRanking(stored?.[id])]));
  } catch {
    return { elder: [], younger: [] };
  }
}

export function addHero(ranking, id) {
  return normalizeRanking([...ranking, id]);
}

export function moveHero(ranking, id, offset) {
  const next = [...ranking];
  const from = next.indexOf(id);
  const to = from + offset;
  if (from < 0 || to < 0 || to >= next.length) return next;
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

export function saveRankings(storage, rankings) {
  try {
    storage.setItem('liangshan-rankings-v1', JSON.stringify(rankings));
    return true;
  } catch {
    return false;
  }
}
