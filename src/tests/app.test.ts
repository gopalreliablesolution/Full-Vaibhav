import { describe, expect, it } from 'vitest';
import { createApp } from '../app';

describe('createApp', () => {
  it('constructs an Express application instance', () => {
    const app = createApp();
    expect(app).toBeDefined();
    expect(typeof app.use).toBe('function');
  });
});
