import { beforeEach, expect, it, vi } from 'vitest';
import { shrinkImage } from './shrinkImage';

const file = (type: string, size = 1000) => new File([new Uint8Array(size)], 'photo', { type });
const stubBitmap = (width: number, height: number) =>
  vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width, height, close: () => undefined })));

let canvasSize: number[];
beforeEach(() => {
  canvasSize = [];
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (this: HTMLCanvasElement, callback, type) {
    canvasSize = [this.width, this.height];
    callback(new Blob([new Uint8Array(100)], { type }));
  });
});

it('makes a big photo smaller and keeps its proportions', async () => {
  stubBitmap(4000, 3000);
  const result = await shrinkImage(file('image/jpeg'));

  expect(canvasSize).toEqual([1600, 1200]);
  expect([result.name, result.type, result.size]).toEqual(['photo', 'image/jpeg', 100]);
});

it('returns the original when there is nothing to gain', async () => {
  const [small, animated, broken, light] = [file('image/jpeg'), file('image/gif'), file('image/png'), file('image/jpeg', 50)];
  stubBitmap(800, 600);
  expect(await shrinkImage(small)).toBe(small);
  stubBitmap(4000, 3000);
  expect(await shrinkImage(animated)).toBe(animated);
  expect(await shrinkImage(light)).toBe(light);
  vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error()));
  expect(await shrinkImage(broken)).toBe(broken);
});
