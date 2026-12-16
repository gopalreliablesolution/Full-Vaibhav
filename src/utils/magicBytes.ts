import fs from 'fs';

const MAGIC_SIGNATURES: Array<{ mime: string; check: (buf: Buffer) => boolean }> = [
  {
    mime: 'image/jpeg',
    check: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    mime: 'image/png',
    check: (b) =>
      b.length >= 8 &&
      b[0] === 0x89 &&
      b[1] === 0x50 &&
      b[2] === 0x4e &&
      b[3] === 0x47 &&
      b[4] === 0x0d &&
      b[5] === 0x0a &&
      b[6] === 0x1a &&
      b[7] === 0x0a,
  },
  {
    mime: 'image/webp',
    check: (b) =>
      b.length >= 12 &&
      b.subarray(0, 4).toString('ascii') === 'RIFF' &&
      b.subarray(8, 12).toString('ascii') === 'WEBP',
  },
  {
    mime: 'image/avif',
    check: (b) =>
      b.length >= 12 &&
      b.subarray(4, 8).toString('ascii') === 'ftyp' &&
      ['avif', 'avis'].includes(b.subarray(8, 12).toString('ascii')),
  },
  {
    mime: 'application/pdf',
    check: (b) => b.length >= 5 && b.subarray(0, 5).toString('ascii') === '%PDF-',
  },
];

export function verifyUploadedFileSignature(filePath: string, declaredMime: string): boolean {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buf = Buffer.alloc(64);
    const bytesRead = fs.readSync(fd, buf, 0, 64, 0);
    const slice = buf.subarray(0, bytesRead);

    if (declaredMime === 'image/svg+xml') {
      const text = fs.readFileSync(filePath, 'utf8');
      const hasSvg = /<svg[\s>]/i.test(text);
      const hasUnsafe = /<script|on[a-z]+\s*=|javascript:/i.test(text);
      return hasSvg && !hasUnsafe;
    }

    const matcher = MAGIC_SIGNATURES.find((m) => m.mime === declaredMime);
    if (!matcher) return false;
    return matcher.check(slice);
  } finally {
    fs.closeSync(fd);
  }
}
