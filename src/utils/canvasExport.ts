export interface ProcessOptions {
  removeBackground: boolean;
  tolerance: number;
  trimWhiteHalo: boolean;
  cropToContent: boolean;
  maxDimension?: number;
}

export interface ProcessedAssetResult {
  dataUrl: string;
  width: number;
  height: number;
  naturalWidth: number;
  naturalHeight: number;
  transparentPercent: number;
}

function colorDistance(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load asset: ${src}`));
    img.src = src;
  });
}

function sampleBorderBackgroundColor(
  data: Uint8ClampedArray,
  width: number,
  height: number
): [number, number, number] {
  const samples: Array<[number, number, number]> = [];
  const stepX = Math.max(1, Math.floor(width / 12));
  const stepY = Math.max(1, Math.floor(height / 12));

  const pushPixel = (x: number, y: number) => {
    const idx = (y * width + x) * 4;
    samples.push([data[idx], data[idx + 1], data[idx + 2]]);
  };

  for (let x = 0; x < width; x += stepX) {
    pushPixel(x, 2);
    pushPixel(x, height - 3);
  }
  for (let y = 0; y < height; y += stepY) {
    pushPixel(2, y);
    pushPixel(width - 3, y);
  }

  let r = 0;
  let g = 0;
  let b = 0;
  for (const s of samples) {
    r += s[0];
    g += s[1];
    b += s[2];
  }
  const n = samples.length || 1;
  return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
}

/**
 * Removes the connected outer solid backdrop via BFS flood-fill starting from
 * the canvas perimeter so interior grays (bear muzzle, teeth, shirt tones)
 * stay completely untouched behind the black ink outlines.
 */
function floodFillRemoveOuterBackground(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  tolerance: number,
  trimWhiteHalo: boolean
): number {
  const total = width * height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const [bgR, bgG, bgB] = sampleBorderBackgroundColor(data, width, height);

  const isBgMatch = (idx: number): boolean => {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const dist = colorDistance(r, g, b, bgR, bgG, bgB);
    if (dist <= tolerance) return true;
    if (trimWhiteHalo) {
      // Optional removal of bright white sticker rim outside the black outline
      const maxCh = Math.max(r, g, b);
      const minCh = Math.min(r, g, b);
      if (minCh >= 224 && maxCh - minCh <= 22) {
        return true;
      }
    }
    return false;
  };

  const enqueue = (x: number, y: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const p = y * width + x;
    if (visited[p]) return;
    const idx = p * 4;
    if (isBgMatch(idx)) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    data[p * 4 + 3] = 0;
    const x = p % width;
    const y = (p - x) / width;
    enqueue(x - 1, y);
    enqueue(x + 1, y);
    enqueue(x, y - 1);
    enqueue(x, y + 1);
  }

  // Soft 1px alpha feather on pixels bordering newly cleared background to kill JPEG fringes
  let clearedCount = head;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      const idx = p * 4;
      if (data[idx + 3] === 0) continue;

      const touchesEmpty =
        visited[p - 1] || visited[p + 1] || visited[p - width] || visited[p + width];
      if (!touchesEmpty) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const dist = colorDistance(r, g, b, bgR, bgG, bgB);
      const isLightHalo =
        trimWhiteHalo && Math.min(r, g, b) >= 195 && Math.max(r, g, b) - Math.min(r, g, b) <= 25;

      if (dist <= tolerance * 1.45 || isLightHalo) {
        data[idx + 3] = Math.round(data[idx + 3] * 0.25);
        clearedCount += 0.75;
      }
    }
  }

  return Math.round((clearedCount / total) * 100);
}

function getOpaqueBounds(
  data: Uint8ClampedArray,
  width: number,
  height: number
): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 16) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (minX > maxX || minY > maxY) {
    return { minX: 0, minY: 0, maxX: width - 1, maxY: height - 1 };
  }

  const pad = Math.round(Math.max(width, height) * 0.025);
  return {
    minX: Math.max(0, minX - pad),
    minY: Math.max(0, minY - pad),
    maxX: Math.min(width - 1, maxX + pad),
    maxY: Math.min(height - 1, maxY + pad),
  };
}

export async function processGameAsset(
  src: string,
  options: ProcessOptions
): Promise<ProcessedAssetResult> {
  const img = await loadImage(src);
  const naturalWidth = img.naturalWidth;
  const naturalHeight = img.naturalHeight;

  const workCanvas = document.createElement('canvas');
  workCanvas.width = naturalWidth;
  workCanvas.height = naturalHeight;
  const wCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  if (!wCtx) {
    throw new Error('Canvas 2D context unavailable');
  }

  wCtx.drawImage(img, 0, 0, naturalWidth, naturalHeight);

  let transparentPercent = 0;
  let sx = 0;
  let sy = 0;
  let sw = naturalWidth;
  let sh = naturalHeight;

  if (options.removeBackground) {
    const imgData = wCtx.getImageData(0, 0, naturalWidth, naturalHeight);
    transparentPercent = floodFillRemoveOuterBackground(
      imgData.data,
      naturalWidth,
      naturalHeight,
      options.tolerance,
      options.trimWhiteHalo
    );
    wCtx.putImageData(imgData, 0, 0);

    if (options.cropToContent) {
      const b = getOpaqueBounds(imgData.data, naturalWidth, naturalHeight);
      sx = b.minX;
      sy = b.minY;
      sw = Math.max(1, b.maxX - b.minX + 1);
      sh = Math.max(1, b.maxY - b.minY + 1);
    }
  }

  let outWidth = sw;
  let outHeight = sh;

  if (options.maxDimension && Math.max(sw, sh) > options.maxDimension) {
    const ratio = options.maxDimension / Math.max(sw, sh);
    outWidth = Math.max(1, Math.round(sw * ratio));
    outHeight = Math.max(1, Math.round(sh * ratio));
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outWidth;
  outCanvas.height = outHeight;
  const oCtx = outCanvas.getContext('2d');
  if (!oCtx) {
    throw new Error('Export canvas unavailable');
  }

  oCtx.imageSmoothingEnabled = true;
  oCtx.imageSmoothingQuality = 'high';
  oCtx.drawImage(workCanvas, sx, sy, sw, sh, 0, 0, outWidth, outHeight);

  return {
    dataUrl: outCanvas.toDataURL('image/png'),
    width: outWidth,
    height: outHeight,
    naturalWidth,
    naturalHeight,
    transparentPercent,
  };
}

export function triggerDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
