import fs from 'fs';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app';
import {
  decryptSecret,
  encryptSecret,
  escapeHtml,
  escapeRegex,
  generateTotpSecret,
  renderSafeTemplate,
  signPreviewToken,
  verifyPreviewToken,
} from '../utils/crypto';
import { verifyUploadedFileSignature } from '../utils/magicBytes';

describe('Express API & Security', () => {
  const app = createApp();

  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/v1/admin/dashboard rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/dashboard');
    expect(res.status).toBe(401);
  });

  it('POST /api/v1/admin/categories enforces CSRF when cookie auth is present without x-csrf-token', async () => {
    const res = await request(app)
      .post('/api/v1/admin/categories')
      .set('Cookie', ['vs_access_token=dummy', 'vs_csrf=abc'])
      .send({ slug: 'test' });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('CSRF_INVALID');
  });
});

describe('Crypto, Escaping, Preview Tokens & TOTP', () => {
  it('encrypts and decrypts secrets symmetrically with AES-256-GCM', () => {
    const cipher = encryptSecret('smtp-super-secret');
    expect(cipher.startsWith('enc:v1:')).toBe(true);
    expect(decryptSecret(cipher)).toBe('smtp-super-secret');
  });

  it('escapes HTML and regex metacharacters safely', () => {
    expect(escapeHtml('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(escapeRegex('a+b*(c)?')).toBe('a\\+b\\*\\(c\\)\\?');
    const html = renderSafeTemplate('<p>{{name}}</p>', { name: '<b>Bad</b>' }, true);
    expect(html).toBe('<p>&lt;b&gt;Bad&lt;/b&gt;</p>');
  });

  it('signs and verifies preview tokens and rejects tampered slugs', () => {
    const { token, exp } = signPreviewToken('pages', 'home', 60);
    expect(verifyPreviewToken('pages', 'home', token, exp)).toBe(true);
    expect(verifyPreviewToken('pages', 'about-us', token, exp)).toBe(false);
  });

  it('generates valid base32 TOTP secret', () => {
    const secret = generateTotpSecret();
    expect(secret).toMatch(/^[A-Z2-7]{20}$/);
  });
});

describe('Upload Magic Bytes Verification', () => {
  it('rejects spoofed PNG and unsafe SVG containing script tags', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vs-test-'));
    const fakePng = path.join(tmpDir, 'fake.png');
    fs.writeFileSync(fakePng, 'MZ-not-a-png-executable');
    expect(verifyUploadedFileSignature(fakePng, 'image/png')).toBe(false);

    const badSvg = path.join(tmpDir, 'bad.svg');
    fs.writeFileSync(badSvg, '<svg><script>alert(1)</script></svg>');
    expect(verifyUploadedFileSignature(badSvg, 'image/svg+xml')).toBe(false);

    const validPng = path.join(tmpDir, 'real.png');
    fs.writeFileSync(validPng, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]));
    expect(verifyUploadedFileSignature(validPng, 'image/png')).toBe(true);

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});
