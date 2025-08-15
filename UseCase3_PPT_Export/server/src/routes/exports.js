import express from 'express';
import {PptxGenJS} from 'pptxgenjs';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();
const EXPORT_DIR = process.env.EXPORT_DIR || './exports';

function ensureDir() {
  if (!fs.existsSync(EXPORT_DIR)) fs.mkdirSync(EXPORT_DIR, { recursive: true });
}

router.post('/ppt', async (req, res) => {
  try {
    ensureDir();
    const { widgets = [], template = {} } = req.body;
    const exportId = uuidv4();

    const pptx = new PptxGenJS();

    // Title slide
    const cover = pptx.addSlide();
    cover.addText(template.title || 'Dashboard Export', { x:0.5, y:0.5, fontSize:28, bold:true });
    if (template.footerText) cover.addText(template.footerText, { x:0.5, y:6.5, fontSize:10 });

    // Widget slides
    for (const w of widgets) {
      const slide = pptx.addSlide();
      slide.addText(w.title || 'Widget', { x:0.5, y:0.4, fontSize:18 });
      if (w.imageDataUrl) {
        slide.addImage({ data: w.imageDataUrl, x:0.5, y:1.3, w:8.5, h:4.5 });
      }
      if (template.footerText) slide.addText(template.footerText, { x:0.5, y:6.8, fontSize:10 });
    }

    const filePath = path.join(EXPORT_DIR, `${exportId}.pptx`);
    const buf = await pptx.write('nodebuffer');
    fs.writeFileSync(filePath, buf);

    res.json({ exportId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create PPT' });
  }
});

router.get('/:id/status', (req, res) => {
  const filePath = path.join(EXPORT_DIR, `${req.params.id}.pptx`);
  res.json({ state: fs.existsSync(filePath) ? 'ready' : 'not_found' });
});

router.get('/:id/download', (req, res) => {
  const filePath = path.join(EXPORT_DIR, `${req.params.id}.pptx`);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Not found' });
  res.download(filePath, `dashboard-${req.params.id}.pptx`);
});

export default router;
