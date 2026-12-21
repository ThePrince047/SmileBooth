export const layouts = [
  { id: 'single', name: 'Single', count: 1 },
  { id: 'three', name: '3-strip', count: 3 },
  { id: 'four', name: '4-strip', count: 4 },
  { id: 'grid', name: 'Grid', count: 4 },
  { id: 'video', name: 'Video', video: true, count: 0 },
];
export const filters = [
  ['Original', 'none'],
  ['Instant', 'contrast(1.1) brightness(1.08) saturate(1.2) sepia(.2)'],
  ['Dreamy', 'brightness(1.12) contrast(.86) saturate(1.08)'],
  ['Noir', 'grayscale(1) contrast(1.23) brightness(1.06)'],
  ['Warm', 'sepia(.3) saturate(1.3) contrast(1.1) brightness(1.05)'],
  ['Cinema', 'saturate(.8) hue-rotate(15deg) contrast(1.1) brightness(1.05)'],
  ['Film', 'contrast(1.2) saturate(.8) sepia(.15) brightness(.95)'],
  ['Cool', 'saturate(.93) hue-rotate(-15deg) brightness(1.07)'],
];
export const canFilter = 'filter' in CanvasRenderingContext2D.prototype;
export function canvas(w, h) {
  const result = document.createElement('canvas');
  result.width = w;
  result.height = h;
  return result;
}
export function photo(image, filter = 0) {
  return { image, filter, x: 50, y: 50, zoom: 1 };
}
export function capture(video, mirror, filter) {
  if (!video.videoWidth || video.readyState < 2) throw new Error('The camera is not ready yet.');
  const c = canvas(1440, 1080);
  draw(c.getContext('2d'), photo(video), 0, 0, c.width, c.height, mirror);
  return photo(c, filter);
}
export async function loadPhoto(file) {
  if (!/^image\/(jpeg|png|webp|avif|gif)$/i.test(file.type) || file.size > 25 * 1024 * 1024)
    throw new Error('Choose a JPG, PNG, WebP, AVIF or GIF file under 25 MB.');
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
    const scale = Math.min(1, 2000 / Math.max(image.naturalWidth, image.naturalHeight));
    const source = canvas(
      Math.max(1, Math.round(image.naturalWidth * scale)),
      Math.max(1, Math.round(image.naturalHeight * scale)),
    );
    source.getContext('2d').drawImage(image, 0, 0, source.width, source.height);
    return photo(source);
  } catch {
    throw new Error('This image could not be opened. Try a JPG or PNG.');
  } finally {
    URL.revokeObjectURL(image.src);
  }
}
export function draw(ctx, { image, filter, x, y, zoom }, left, top, w, h, mirror = false) {
  const iw = image.videoWidth || image.width,
    ih = image.videoHeight || image.height;
  const scale = Math.max(w / iw, h / ih) * zoom;
  const sw = Math.min(iw, w / scale),
    sh = Math.min(ih, h / scale);
  ctx.save();
  ctx.translate(left + (mirror ? w : 0), top);
  if (mirror) ctx.scale(-1, 1);
  ctx.filter = filters[filter][1];
  ctx.drawImage(image, ((iw - sw) * x) / 100, ((ih - sh) * y) / 100, sw, sh, 0, 0, w, h);
  ctx.restore();
}
export function renderPrint(target, layout, photos, { color, caption, date, stamp }) {
  const cols = layout.id === 'grid' ? 2 : 1,
    rows = layout.count / cols;
  const w = layout.count === 1 ? 1440 : 1080,
    h = w * 0.75;
  const gap = 32,
    pad = 54;
  target.width = w * cols + gap * (cols - 1) + 2 * pad;
  target.height = h * rows + gap * (rows - 1) + 2 * pad + (caption || date || stamp ? 160 : 0);
  const ctx = target.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, target.width, target.height);
  const rgb = color.match(/\w\w/g).map((v) => parseInt(v, 16));
  const ink = rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 > 145 ? '#272234' : '#ffffff';
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < layout.count; i++) {
    const left = pad + (i % cols) * (w + gap),
      top = pad + Math.floor(i / cols) * (h + gap);
    if (photos[i]) draw(ctx, photos[i], left, top, w, h);
    else {
      ctx.fillStyle = ink + '15';
      ctx.fillRect(left, top, w, h);
      ctx.fillStyle = ink;
      ctx.font = '600 48px sans-serif';
      ctx.fillText('Photo ' + (i + 1), left + w / 2, top + h / 2);
    }
  }
  const title = [stamp, caption.trim()].filter(Boolean).join('  ');
  ctx.font = '700 75px Outfit, sans-serif';
  ctx.fillText(title, target.width / 2, target.height - (date ? 141 : 106), target.width - 2 * pad);
  if (date) {
    ctx.font = '500 38px "DM Sans",sans-serif';
    ctx.fillText(date, target.width / 2, target.height - (title ? 64 : 106));
  }
}
export function download(blob) {
  const link = document.createElement('a');
  const ext =
    { 'image/jpeg': 'jpg', 'image/png': 'png', 'video/mp4': 'mp4' }[blob.type.split(';')[0]] || 'webm';
  link.href = URL.createObjectURL(blob);
  link.download = 'SmileBooth-' + Date.now() + '.' + ext;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
