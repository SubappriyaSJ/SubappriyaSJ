import fs from "node:fs";
import path from "node:path";
import * as simpleIcons from "simple-icons";
import { Resvg } from "@resvg/resvg-js";

const COLORS = {
  bg: "#0D1117",
  panel: "#161B22",
  card: "#161B22",
  border: "#30363D",
  primary: "#38BDF8",
  accent: "#10B981",
  text: "#E6EDF3",
  muted: "#8B949E",
};

const CATEGORIES = [
  {
    title: "Languages",
    items: [
      { name: "Python", slug: "siPython", fallbackColor: "#3776AB", badge: "Py" },
      { name: "C", slug: "siC", fallbackColor: "#A8B9CC", badge: "C" },
      { name: "C++", slug: "siCplusplus", fallbackColor: "#00599C", badge: "C++" },
      { name: "Java", slug: "siOpenjdk", fallbackColor: "#EA2D2E", badge: "Jv" },
    ],
  },
  {
    title: "Web & Frameworks",
    items: [
      { name: "JavaScript", slug: "siJavascript", fallbackColor: "#F7DF1E", badge: "JS" },
      { name: "MERN Stack", slug: null, fallbackColor: "#10B981", badge: "MN" },
      { name: "Flask", slug: "siFlask", fallbackColor: "#E2E8F0", badge: "Fl" },
    ],
  },
  {
    title: "ML & AI",
    items: [
      { name: "PyTorch", slug: "siPytorch", fallbackColor: "#EE4C2C", badge: "PT" },
      { name: "OpenCV", slug: "siOpencv", fallbackColor: "#5C3EE8", badge: "CV" },
      { name: "Scikit-Learn", slug: "siScikitlearn", fallbackColor: "#F7931E", badge: "SK" },
    ],
  },
  {
    title: "Databases",
    items: [
      { name: "MongoDB", slug: "siMongodb", fallbackColor: "#47A248", badge: "MG" },
      { name: "PostgreSQL", slug: "siPostgresql", fallbackColor: "#4169E1", badge: "PG" },
    ],
  },
  {
    title: "Tools & Platforms",
    items: [
      { name: "Git", slug: "siGit", fallbackColor: "#F05032", badge: "Gt" },
      { name: "Linux", slug: "siLinux", fallbackColor: "#FCC624", badge: "Lx" },
      { name: "Windows", slug: "siWindows", fallbackColor: "#0078D6", badge: "Wn" },
      { name: "Vercel", slug: "siVercel", fallbackColor: "#E2E8F0", badge: "Vc" },
      { name: "Render", slug: "siRender", fallbackColor: "#46E3B7", badge: "Rd" },
      { name: "VS Code", slug: "siVisualstudiocode", fallbackColor: "#007ACC", badge: "VS" },
    ],
  },
];

function escapeXml(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r, g, b) {
  const toHex = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ensureReadableColor(hex) {
  const lum = luminance(hex);
  if (lum >= 0.16) return hex;
  const [r, g, b] = hexToRgb(hex);
  // Blend toward light slate (#E2E8F0) so dark brand colors stay visible on #161B22
  const factor = lum < 0.04 ? 0.78 : 0.55;
  return rgbToHex(
    r + (226 - r) * factor,
    g + (232 - g) * factor,
    b + (240 - b) * factor
  );
}

const WIDTH = 800;
const PAD_X = 28;
const COLS = 4;
const GAP_X = 14;
const GAP_Y = 12;
const CARD_W = Math.floor((WIDTH - PAD_X * 2 - GAP_X * (COLS - 1)) / COLS); // 175px
const CARD_H = 44;
const CAT_HEADER_H = 26;
const CAT_GAP = 18;

let currentY = 56; // after terminal header bar
const sectionsSvg = [];
let cardIndex = 0;

for (const category of CATEGORIES) {
  sectionsSvg.push(
    `<text x="${PAD_X}" y="${currentY + 14}" fill="${COLORS.primary}" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="12" font-weight="bold" letter-spacing="0.8">// ${escapeXml(category.title.toUpperCase())}</text>`
  );
  currentY += CAT_HEADER_H;

  category.items.forEach((item, idx) => {
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);
    const x = PAD_X + col * (CARD_W + GAP_X);
    const y = currentY + row * (CARD_H + GAP_Y);

    const icon = item.slug ? simpleIcons[item.slug] : null;
    const rawHex = icon ? `#${icon.hex}` : item.fallbackColor;
    const color = ensureReadableColor(rawHex);
    const delay = ((cardIndex % 6) * 0.35).toFixed(2);
    cardIndex++;

    let logoSvg;
    if (icon) {
      // simple-icons viewBox is 0 0 24 24
      logoSvg = `<g transform="translate(14, 11) scale(0.92)">
        <path d="${icon.path}" fill="${color}"/>
      </g>`;
    } else {
      logoSvg = `<g transform="translate(13, 10)">
        <rect width="24" height="24" rx="6" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-width="1.2"/>
        <text x="12" y="16" text-anchor="middle" fill="${color}" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10" font-weight="bold">${escapeXml(item.badge)}</text>
      </g>`;
    }

    sectionsSvg.push(`
    <g transform="translate(${x}, ${y})">
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,0; 0,-3; 0,0" dur="3.4s" begin="${delay}s" repeatCount="indefinite"/>
        <rect width="${CARD_W}" height="${CARD_H}" rx="8" fill="${COLORS.card}" stroke="${color}" stroke-opacity="0.45" stroke-width="1.2"/>
        <rect x="0" y="0" width="4" height="${CARD_H}" rx="2" fill="${color}"/>
        ${logoSvg}
        <text x="46" y="27" fill="${COLORS.text}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="13" font-weight="600">${escapeXml(item.name)}</text>
      </g>
    </g>`);
  });

  const rows = Math.ceil(category.items.length / COLS);
  currentY += rows * CARD_H + (rows - 1) * GAP_Y + CAT_GAP;
}

const HEIGHT = currentY + 12;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-label="Tech Stack for Subappriya S J">
  <rect width="${WIDTH}" height="${HEIGHT}" rx="12" fill="${COLORS.bg}" stroke="${COLORS.border}" stroke-width="2"/>
  <rect x="0" y="0" width="${WIDTH}" height="32" rx="12" fill="${COLORS.panel}"/>
  <rect x="0" y="18" width="${WIDTH}" height="14" fill="${COLORS.panel}"/>
  <line x1="0" y1="32" x2="${WIDTH}" y2="32" stroke="${COLORS.border}" stroke-width="1"/>
  <circle cx="20" cy="16" r="5" fill="#F85149"/>
  <circle cx="38" cy="16" r="5" fill="#D29922"/>
  <circle cx="56" cy="16" r="5" fill="${COLORS.accent}"/>
  <text x="${WIDTH / 2}" y="20" text-anchor="middle" fill="${COLORS.muted}" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11.5">tech-stack.svg — Subappriya S J</text>
  ${sectionsSvg.join("\n")}
</svg>
`;

const outSvgPath = path.resolve("assets/tech-stack.svg");
fs.mkdirSync(path.dirname(outSvgPath), { recursive: true });
fs.writeFileSync(outSvgPath, svg, "utf8");
console.log(`Wrote ${outSvgPath} (${WIDTH}x${HEIGHT})`);

const previewPath = process.argv[2];
if (previewPath) {
  const resvg = new Resvg(svg, { fitTo: { mode: "width", value: WIDTH * 2 } });
  const pngData = resvg.render().asPng();
  fs.mkdirSync(path.dirname(previewPath), { recursive: true });
  fs.writeFileSync(previewPath, pngData);
  console.log(`Wrote preview ${previewPath}`);
}
