// 配置为自身后端的接口，例如 '/api/portraits'，即可启用生图。
// 密钥由后端持有，前端只提交人物编号和孩子的描述。
export const portraitEndpoint = '';

export async function generatePortrait(heroId, prompt) {
  if (!portraitEndpoint) throw new Error('生图服务尚未接入');
  const response = await fetch(portraitEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ heroId, prompt })
  });
  if (!response.ok) throw new Error('生成画像失败，请再试一次');
  const result = await response.json();
  if (typeof result.imageUrl !== 'string' || !result.imageUrl.trim()) throw new Error('画像地址无效');
  const url = new URL(result.imageUrl, window.location.href);
  if (!['https:', 'http:'].includes(url.protocol)) throw new Error('画像地址无效');
  return url.href;
}

export function readPortrait(file) {
  if (!file || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    return Promise.reject(new Error('请选择 PNG、JPG 或 WebP 图片'));
  }
  if (file.size > 750 * 1024) return Promise.reject(new Error('请选择小于 750 KB 的图片'));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('图片读取失败'));
    reader.readAsDataURL(file);
  });
}
