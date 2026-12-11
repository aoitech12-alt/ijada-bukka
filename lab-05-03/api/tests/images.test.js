import { beforeEach, expect, test } from 'vitest';
import { api, loggedInOwner, resetDb } from './helpers.js';

beforeEach(resetDb);

// The smallest valid PNG: a 1×1 transparent pixel.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

test('an owner can upload a photo and the menu points to it', async () => {
  const owner = await loggedInOwner();
  await owner.post('/api/admin/menu/zobo/image').attach('photo', PNG, 'zobo.png').expect(201);

  const zobo = (await api().get('/api/menu/zobo')).body;
  expect(zobo.image).toMatch(/^\/api\/menu\/zobo\/image\?v=\d+$/);

  const photo = await api().get('/api/menu/zobo/image').expect(200);
  expect(photo.headers['content-type']).toBe('image/png');
  expect(Buffer.compare(photo.body, PNG)).toBe(0);
});

test('a file that only pretends to be an image is refused', async () => {
  const owner = await loggedInOwner();
  const fake = Buffer.from('<script>alert(1)</script>');
  const res = await owner.post('/api/admin/menu/zobo/image')
    .attach('photo', fake, { filename: 'zobo.jpg', contentType: 'image/jpeg' }).expect(400);
  expect(res.body.error).toBe('Use a JPEG, PNG or WebP photo');
});

test('photos over 1 MB are refused', async () => {
  const owner = await loggedInOwner();
  const big = Buffer.concat([PNG, Buffer.alloc(1024 * 1024)]);
  await owner.post('/api/admin/menu/zobo/image').attach('photo', big, 'big.png').expect(413);
});

test('only owners can upload', async () => {
  await api().post('/api/admin/menu/zobo/image').attach('photo', PNG, 'zobo.png').expect(401);
});
