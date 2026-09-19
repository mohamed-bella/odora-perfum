const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const iconsDir = path.resolve(__dirname, '../public/icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Beautiful luxury ODORA badge SVG:
// Dark charcoal/black background, gold/white border, stylized "ODORA" and subtle perfume flacon accent
const createSvg = (size) => `
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#141416" />
      <stop offset="100%" stop-color="#050505" />
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f6d365" />
      <stop offset="100%" stop-color="#fda085" />
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="url(#bgGrad)" />
  <rect x="${size * 0.04}" y="${size * 0.04}" width="${size * 0.92}" height="${size * 0.92}" rx="${size * 0.18}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="${size * 0.015}" />

  <!-- Bottle Graphic Silhouette -->
  <g transform="translate(${size * 0.5}, ${size * 0.38}) scale(${size / 200})">
    <!-- Cap -->
    <rect x="-12" y="-36" width="24" height="12" rx="2" fill="#d71920" />
    <rect x="-6" y="-24" width="12" height="6" fill="#f1f1f1" opacity="0.6" />
    <!-- Flacon Body -->
    <rect x="-30" y="-18" width="60" height="50" rx="6" fill="none" stroke="#ffffff" stroke-width="4" />
    <rect x="-24" y="-12" width="48" height="38" rx="3" fill="#ffffff" opacity="0.08" />
  </g>

  <!-- Typography -->
  <text 
    x="${size * 0.5}" 
    y="${size * 0.72}" 
    text-anchor="middle" 
    font-family="system-ui, -apple-system, sans-serif" 
    font-weight="900" 
    font-size="${size * 0.13}" 
    letter-spacing="${size * 0.02}" 
    fill="#ffffff">
    ODORA
  </text>
  <text 
    x="${size * 0.5}" 
    y="${size * 0.83}" 
    text-anchor="middle" 
    font-family="system-ui, -apple-system, sans-serif" 
    font-weight="700" 
    font-size="${size * 0.055}" 
    letter-spacing="${size * 0.018}" 
    fill="#d71920">
    ADMIN PANEL
  </text>
</svg>
`;

async function generate() {
  const sizes = [
    { name: 'icon-192.png', size: 192 },
    { name: 'icon-512.png', size: 512 },
    { name: 'apple-touch-icon.png', size: 180 },
  ];

  for (const { name, size } of sizes) {
    const svgBuffer = Buffer.from(createSvg(size));
    const outputPath = path.join(iconsDir, name);
    await sharp(svgBuffer).png().toFile(outputPath);
    console.log(`Generated ${name} (${size}x${size})`);
  }
}

generate().catch(console.error);
