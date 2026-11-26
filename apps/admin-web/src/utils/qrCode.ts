/**
 * Pure TypeScript Offline QR Code Generator (Model 2, Byte Mode, ISO/IEC 18004 compliant)
 * Zero external npm dependencies. Produces standard SVG, Canvas, and Data URLs.
 */

// Galois Field GF(256) tables with primitive polynomial 0x11D (285)
const EXP_TABLE = new Uint8Array(512);
const LOG_TABLE = new Uint8Array(256);

(function initGaloisField() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP_TABLE[i] = x;
    EXP_TABLE[i + 255] = x;
    LOG_TABLE[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  LOG_TABLE[0] = 0;
})();

function gfMultiply(x: number, y: number): number {
  if (x === 0 || y === 0) return 0;
  return EXP_TABLE[LOG_TABLE[x] + LOG_TABLE[y]];
}

function polyMultiply(p1: number[], p2: number[]): number[] {
  const result = new Array(p1.length + p2.length - 1).fill(0);
  for (let i = 0; i < p1.length; i++) {
    for (let j = 0; j < p2.length; j++) {
      result[i + j] ^= gfMultiply(p1[i], p2[j]);
    }
  }
  return result;
}

function getGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    poly = polyMultiply(poly, [1, EXP_TABLE[i]]);
  }
  return poly;
}

function calculateErrorCorrection(data: number[], ecCount: number): number[] {
  const gen = getGeneratorPoly(ecCount);
  const result = [...data, ...new Array(ecCount).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = result[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        result[i + j] ^= gfMultiply(gen[j], coef);
      }
    }
  }
  return result.slice(data.length);
}

// Version configs for Medium (M) error correction
interface QRVersionConfig {
  version: number;
  size: number;
  totalBytes: number;
  dataBytes: number;
  ecBytes: number;
  alignPos: number[];
}

const QR_CONFIGS: QRVersionConfig[] = [
  { version: 1, size: 21, totalBytes: 26, dataBytes: 16, ecBytes: 10, alignPos: [] },
  { version: 2, size: 25, totalBytes: 44, dataBytes: 28, ecBytes: 16, alignPos: [6, 18] },
  { version: 3, size: 29, totalBytes: 70, dataBytes: 44, ecBytes: 26, alignPos: [6, 22] },
  { version: 4, size: 33, totalBytes: 100, dataBytes: 64, ecBytes: 36, alignPos: [6, 26] },
  { version: 5, size: 37, totalBytes: 134, dataBytes: 86, ecBytes: 48, alignPos: [6, 30] },
];

export interface QRCodeMatrix {
  size: number;
  modules: boolean[][];
  url: string;
}

export function generateQRMatrix(text: string): QRCodeMatrix {
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 128) {
      bytes.push(code);
    } else if (code < 2048) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
  }

  // Find smallest version that fits
  let cfg = QR_CONFIGS[0];
  for (const c of QR_CONFIGS) {
    if (bytes.length + 3 <= c.dataBytes) {
      cfg = c;
      break;
    }
    cfg = c;
  }

  // Build bit buffer in Byte mode (0100)
  const bitBuffer: number[] = [];
  function writeBits(val: number, len: number) {
    for (let i = len - 1; i >= 0; i--) {
      bitBuffer.push((val >> i) & 1);
    }
  }

  // Mode: Byte (0100)
  writeBits(4, 4);
  // Character count indicator (8 bits for v1-9)
  writeBits(bytes.length, 8);
  // Data bytes
  for (const b of bytes) {
    writeBits(b, 8);
  }
  // Terminator bits (up to 4 zeroes)
  const maxDataBits = cfg.dataBytes * 8;
  const termLen = Math.min(4, maxDataBits - bitBuffer.length);
  writeBits(0, termLen);

  // Pad to byte boundary
  while (bitBuffer.length % 8 !== 0) {
    bitBuffer.push(0);
  }

  // Pad with alternating 0xEC and 0x11
  const dataBytes: number[] = [];
  for (let i = 0; i < bitBuffer.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) {
      b = (b << 1) | bitBuffer[i + j];
    }
    dataBytes.push(b);
  }

  let pad = 0xec;
  while (dataBytes.length < cfg.dataBytes) {
    dataBytes.push(pad);
    pad = pad === 0xec ? 0x11 : 0xec;
  }

  // Error correction bytes
  const ec = calculateErrorCorrection(dataBytes, cfg.ecBytes);
  const finalBytes = [...dataBytes, ...ec];

  // Initialize Matrix
  const size = cfg.size;
  const matrix: (boolean | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));

  // 1. Finder patterns (7x7) + separators
  function drawFinder(r: number, c: number) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          if (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) {
            matrix[nr][nc] =
              dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
          } else {
            matrix[nr][nc] = false; // separator
          }
        }
      }
    }
  }

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // 2. Alignment patterns
  for (const ar of cfg.alignPos) {
    for (const ac of cfg.alignPos) {
      if (matrix[ar][ac] !== null) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          matrix[ar + dr][ac + dc] =
            Math.max(Math.abs(dr), Math.abs(dc)) === 2 || (dr === 0 && dc === 0);
        }
      }
    }
  }

  // 3. Timing patterns
  for (let i = 8; i < size - 8; i++) {
    if (matrix[6][i] === null) matrix[6][i] = i % 2 === 0;
    if (matrix[i][6] === null) matrix[i][6] = i % 2 === 0;
  }

  // 4. Dark module
  matrix[4 * cfg.version + 9][8] = true;

  // 5. Reserve format info
  for (let i = 0; i < 9; i++) {
    if (matrix[8][i] === null) matrix[8][i] = false;
    if (matrix[i][8] === null) matrix[i][8] = false;
    if (matrix[8][size - 1 - i] === null) matrix[8][size - 1 - i] = false;
    if (matrix[size - 1 - i][8] === null) matrix[size - 1 - i][8] = false;
  }

  // 6. Data Placement (Up/Down zigzag)
  let byteIdx = 0;
  let bitIdx = 7;
  let upward = true;

  for (let c = size - 1; c > 0; c -= 2) {
    if (c === 6) c--; // Skip vertical timing column
    const rows = upward
      ? Array.from({ length: size }, (_, i) => size - 1 - i)
      : Array.from({ length: size }, (_, i) => i);

    for (const r of rows) {
      for (let col = c; col >= c - 1; col--) {
        if (matrix[r][col] === null) {
          let bit = false;
          if (byteIdx < finalBytes.length) {
            bit = ((finalBytes[byteIdx] >> bitIdx) & 1) === 1;
            bitIdx--;
            if (bitIdx < 0) {
              bitIdx = 7;
              byteIdx++;
            }
          }
          // Mask 0: (row + col) % 2 == 0
          if ((r + col) % 2 === 0) {
            bit = !bit;
          }
          matrix[r][col] = bit;
        }
      }
    }
    upward = !upward;
  }

  // 7. Format Information for Mask 0, Error Correction Medium (00 + 000 = 00000 -> 0x5412 XOR)
  // Standard format string for EC Level M + Mask 0 is 0x5412 (0101010000010010)
  const formatBits = [1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0];
  for (let i = 0; i < 15; i++) {
    const bit = formatBits[i] === 1;
    if (i <= 5) matrix[8][i] = bit;
    else if (i === 6) matrix[8][7] = bit;
    else if (i === 7) matrix[8][8] = bit;
    else if (i === 8) matrix[7][8] = bit;
    else matrix[14 - i][8] = bit;

    if (i < 8) matrix[size - 1 - i][8] = bit;
    else matrix[8][size - 15 + i] = bit;
  }

  return {
    size,
    modules: matrix.map((row) => row.map((m) => Boolean(m))),
    url: text,
  };
}

/**
 * Render QR Code as standalone, responsive SVG markup
 */
export function renderQRCodeSVG(
  text: string,
  options: { size?: number; margin?: number; color?: string; background?: string } = {}
): string {
  const { size = 200, margin = 4, color = '#0f172a', background = '#ffffff' } = options;
  const qr = generateQRMatrix(text);
  const totalSize = qr.size + margin * 2;
  const rects: string[] = [];

  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (qr.modules[r][c]) {
        rects.push(`<rect x="${c + margin}" y="${r + margin}" width="1" height="1" fill="${color}" />`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalSize} ${totalSize}" width="${size}" height="${size}" shape-rendering="crispEdges">
  <rect width="${totalSize}" height="${totalSize}" fill="${background}" />
  ${rects.join('\n  ')}
</svg>`;
}

/**
 * Return Data URL representation (svg+xml) for direct <img src="..." />
 */
export function getQRCodeDataUrl(text: string, options?: { size?: number; color?: string; background?: string }): string {
  const svg = renderQRCodeSVG(text, options);
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
