const sharp = require(process.argv[2] + '/node_modules/sharp');
const [, , root, src, dst, preview] = process.argv;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
(async () => {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  // 1) soften the cut-out edge: blur the alpha, then pull it slightly inward
  const alpha = Buffer.alloc(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = data[i * 4 + 3];
  const br = await sharp(alpha, { raw: { width: w, height: h, channels: 1 } }).blur(1.6).raw().toBuffer({ resolveWithObject: true });
  const bc = br.info.channels, blurred = Buffer.alloc(w * h);
  for (let i = 0; i < w * h; i++) blurred[i] = br.data[i * bc];
  console.log('blur channels', bc);
  for (let y = 0; y < h; y++) {
    // 2) the body is cropped to a rectangle: dissolve its straight sides.
    //    No fade above the shoulders, widening to 24% of the width lower down.
    const fw = w * 0.24 * ss(0.36 * h, 0.56 * h, y);
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let a = ss(0.42, 0.95, blurred[i] / 255);
      if (fw > 1) a *= ss(0, 1, Math.min(x, w - 1 - x) / fw);
      data[i * 4 + 3] = Math.round(a * 255);
    }
  }
  const out = sharp(data, { raw: { width: w, height: h, channels: 4 } });
  await out.clone().webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(dst);
  await out.clone().flatten({ background: { r: 0, g: 25, b: 28 } }).resize(500).png().toFile(preview);
  console.log('ok', w, h);
})();
