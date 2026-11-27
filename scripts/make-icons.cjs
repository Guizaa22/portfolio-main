// Builds favicon.ico, apple-icon.png and the social share image from src/app/icon.svg
// and the hero portrait. Run: node scripts/make-icons.cjs
const sharp = require("sharp");
const fs = require("fs");

(async () => {
  const svg = fs.readFileSync("src/app/icon.svg");
  const png = (s) => sharp(svg, { density: 72 * (s / 32) * 4 }).resize(s, s).png().toBuffer();

  // .ico container holding PNG images
  const sizes = [16, 32, 48];
  const imgs = await Promise.all(sizes.map(png));
  const head = Buffer.alloc(6 + 16 * imgs.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(imgs.length, 4);
  let offset = head.length;
  imgs.forEach((img, i) => {
    const o = 6 + i * 16;
    head.writeUInt8(sizes[i], o);
    head.writeUInt8(sizes[i], o + 1);
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(img.length, o + 8);
    head.writeUInt32LE(offset, o + 12);
    offset += img.length;
  });
  fs.writeFileSync("src/app/favicon.ico", Buffer.concat([head, ...imgs]));
  fs.writeFileSync("src/app/apple-icon.png", await png(180));

  // 1200x630 share card
  const F = "Helvetica Neue, Helvetica, Arial, sans-serif";
  const card = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#07191c"/><stop offset="1" stop-color="#020a0c"/></linearGradient>
    <radialGradient id="g" cx="0.8" cy="0.4" r="0.6"><stop offset="0" stop-color="#0fa4af" stop-opacity="0.45"/><stop offset="1" stop-color="#0fa4af" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#fff" stroke-opacity="0.04"/></pattern>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/><rect width="1200" height="630" fill="url(#grid)"/><rect width="1200" height="630" fill="url(#g)"/>
  <circle cx="84" cy="96" r="7" fill="#0fa4af"/>
  <text x="104" y="105" font-family="${F}" font-size="28" fill="#e0f4f6" font-weight="500">Mohamed Guizani</text>
  <text x="76" y="268" font-family="${F}" font-size="108" fill="#f2fbfc" font-weight="300" letter-spacing="-4">Attack it.</text>
  <text x="76" y="378" font-family="Georgia, 'Times New Roman', serif" font-size="104" fill="#f2fbfc" font-style="italic" letter-spacing="-2">Then defend it.</text>
  <text x="80" y="462" font-family="${F}" font-size="30" fill="#8ab8bd">Penetration testing · SOC · DevSecOps</text>
  <g font-family="${F}" font-size="24" font-weight="700" fill="#e0f4f6">
    <rect x="80" y="506" width="112" height="48" rx="24" fill="#0fa4af" fill-opacity="0.16" stroke="#0fa4af"/><text x="136" y="538" text-anchor="middle">eJPT</text>
    <rect x="208" y="506" width="128" height="48" rx="24" fill="#0fa4af" fill-opacity="0.16" stroke="#0fa4af"/><text x="272" y="538" text-anchor="middle">eCPPT</text>
  </g>
</svg>`;
  const portrait = await sharp("public/img/portrait-soft.webp").resize({ width: 470 }).extract({ left: 0, top: 0, width: 470, height: 630 }).toBuffer();
  await sharp(Buffer.from(card)).composite([{ input: portrait, left: 722, top: 0 }]).png({ compressionLevel: 9 }).toFile("src/app/opengraph-image.png");
  console.log("icons written");
})();
