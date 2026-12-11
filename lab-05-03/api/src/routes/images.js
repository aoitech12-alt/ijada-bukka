import { Router } from 'express';
import multer from 'multer';
import { query } from '../db.js';
import { requireOwner } from '../auth.js';

export const imagesRouter = Router();

// Keep the upload in memory (max 1 MB), then check it before saving.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1024 * 1024, files: 1 } });

// The first bytes of a file say what it really is, whatever its name or the
// type the browser claims. A ".jpg" that is really a script is refused.
function sniff(buffer) {
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buffer.subarray(0, 4).toString('latin1') === 'RIFF' && buffer.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  return null;
}

// POST /api/admin/menu/:id/image   (form field "photo")
imagesRouter.post('/admin/menu/:id/image', requireOwner, upload.single('photo'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose a photo to upload' });
  const mime = sniff(req.file.buffer);
  if (!mime) return res.status(400).json({ error: 'Use a JPEG, PNG or WebP photo' });
  const { rowCount } = await query(
    `INSERT INTO dish_images (dish_id, mime, data)
     SELECT id, $2, $3 FROM dishes WHERE id = $1
     ON CONFLICT (dish_id) DO UPDATE SET mime = EXCLUDED.mime, data = EXCLUDED.data, updated_at = now()`,
    [req.params.id, mime, req.file.buffer],
  );
  if (rowCount === 0) return res.status(404).json({ error: 'Dish not found' });
  res.status(201).json({ ok: true });
});

// GET /api/menu/:id/image
imagesRouter.get('/menu/:id/image', async (req, res) => {
  const { rows } = await query('SELECT mime, data FROM dish_images WHERE dish_id = $1', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'No photo' });
  res.set('Content-Type', rows[0].mime);
  res.set('Cache-Control', 'public, max-age=300');
  res.send(rows[0].data);
});
