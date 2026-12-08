// Geometric cover motifs (original line-art; no crosses, no figures, no religious iconography).
// Each returns SVG markup for a 600×900 viewBox. Gold = #C9A24D on Imperial Blue.
const G = "#C9A24D";
const L = "#1B3A63"; // lifted blue for secondary shapes

const arcPts = (cx, cy, r, a0, a1, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

export const MOTIFS = {
  rings: () =>
    [40, 82, 124, 166, 208]
      .map((r, i) => `<circle cx="300" cy="320" r="${r}" fill="none" stroke="${G}" stroke-width="${i === 4 ? 1.5 : 2.2}" opacity="${0.22 + i * 0.16}"/>`)
      .join("") + `<circle cx="300" cy="320" r="14" fill="${G}"/>`,

  horizon: () =>
    `<path d="M110 400 A190 190 0 0 1 490 400 Z" fill="${G}"/>` +
    [412, 436, 466, 502].map((y, i) => `<line x1="${110 + i * 26}" y1="${y}" x2="${490 - i * 26}" y2="${y}" stroke="${G}" stroke-width="3" opacity="${0.8 - i * 0.18}"/>`).join("") +
    `<line x1="60" y1="400" x2="540" y2="400" stroke="#fff" stroke-width="1.5" opacity=".55"/>`,

  seven: () =>
    arcPts(300, 470, 210, 200, 340, 7)
      .map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 3 ? 26 : 20}" ${i === 3 ? `fill="${G}"` : `fill="none" stroke="${G}" stroke-width="3"`} opacity="${i === 3 ? 1 : 0.85}"/>`)
      .join("") + `<path d="M100 470 A200 200 0 0 1 500 470" fill="none" stroke="${L}" stroke-width="2"/>`,

  stages: () =>
    [0, 1, 2, 3, 4, 5]
      .map((i) => {
        const h = 70 + i * 48, x = 110 + i * 66;
        return `<rect x="${x}" y="${500 - h}" width="48" height="${h}" fill="${i === 5 ? G : "none"}" stroke="${G}" stroke-width="3" opacity="${0.4 + i * 0.12}"/>`;
      })
      .join("") + `<line x1="90" y1="500" x2="510" y2="500" stroke="#fff" stroke-width="1.5" opacity=".5"/>`,

  serve: () =>
    `<path d="M120 300 Q300 640 480 300" fill="none" stroke="${G}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M170 300 Q300 560 430 300" fill="none" stroke="${G}" stroke-width="3" opacity=".55" stroke-linecap="round"/>` +
    `<circle cx="300" cy="300" r="54" fill="${G}"/>` +
    `<circle cx="300" cy="300" r="90" fill="none" stroke="${G}" stroke-width="1.5" opacity=".5"/>`,

  drift: () =>
    [0, 1, 2, 3]
      .map((i) => `<rect x="215" y="215" width="170" height="170" transform="rotate(${[26, 17, 8, 0][i]} 300 300) translate(${[34, 20, 8, 0][i]} ${[-22, -12, -4, 0][i]})" fill="${i === 3 ? G : "none"}" stroke="${G}" stroke-width="3" opacity="${0.35 + i * 0.22}"/>`)
      .join("") + `<line x1="300" y1="130" x2="300" y2="470" stroke="#fff" stroke-width="1" opacity=".3" stroke-dasharray="4 8"/>`,

  reset: () =>
    `<path d="M300 170 A150 150 0 1 1 168 248" fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round"/>` +
    `<polygon points="130,206 206,222 150,290" fill="${G}"/>` +
    `<circle cx="300" cy="320" r="18" fill="${G}"/>` +
    `<circle cx="300" cy="320" r="62" fill="none" stroke="${G}" stroke-width="1.5" opacity=".45"/>`,

  voice: () =>
    `<circle cx="170" cy="330" r="22" fill="${G}"/>` +
    [70, 130, 190, 250, 310]
      .map((r, i) => {
        const p = arcPts(170, 330, r, -42, 42, 2);
        return `<path d="M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)} A${r} ${r} 0 0 1 ${p[1][0].toFixed(1)} ${p[1][1].toFixed(1)}" fill="none" stroke="${G}" stroke-width="${5 - i * 0.6}" stroke-linecap="round" opacity="${1 - i * 0.16}"/>`;
      })
      .join(""),

  keystone: () =>
    `<path d="M130 500 V320 A170 170 0 0 1 470 320 V500" fill="none" stroke="${G}" stroke-width="4"/>` +
    `<path d="M170 500 V320 A130 130 0 0 1 430 320 V500" fill="none" stroke="${G}" stroke-width="2" opacity=".45"/>` +
    `<polygon points="268,138 332,138 346,206 254,206" fill="${G}"/>` +
    `<line x1="90" y1="500" x2="510" y2="500" stroke="#fff" stroke-width="1.5" opacity=".5"/>`,

  nodes: () => {
    const N = [[300, 300], [180, 190], [420, 200], [120, 340], [480, 350], [220, 450], [390, 460], [300, 140], [300, 540]];
    const E = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [1, 7], [2, 7], [3, 5], [4, 6], [5, 8], [6, 8]];
    return (
      E.map(([a, b]) => `<line x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}" stroke="${G}" stroke-width="1.6" opacity=".5"/>`).join("") +
      N.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 0 ? 30 : 12}" ${i === 0 ? `fill="${G}"` : `fill="#081F3A" stroke="${G}" stroke-width="3"`}/>`).join("")
    );
  },

  fork: () =>
    `<path d="M300 540 V400 C300 330 190 330 190 220" fill="none" stroke="${G}" stroke-width="5" stroke-linecap="round" opacity=".5"/>` +
    `<path d="M300 540 V400 C300 330 410 330 410 220" fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round"/>` +
    `<circle cx="190" cy="196" r="22" fill="none" stroke="${G}" stroke-width="3" opacity=".6"/>` +
    `<circle cx="410" cy="196" r="28" fill="${G}"/>` +
    `<circle cx="300" cy="540" r="10" fill="#fff" opacity=".8"/>`,

  bridge: () =>
    `<path d="M100 500 Q300 130 500 500" fill="none" stroke="${G}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M160 500 Q300 260 440 500" fill="none" stroke="${G}" stroke-width="3" opacity=".5" stroke-linecap="round"/>` +
    [150, 210, 300, 390, 450].map((x) => `<line x1="${x}" y1="500" x2="${x}" y2="${x === 300 ? 332 : x < 300 ? 400 + (x - 150) * -0.2 : 400 + (450 - x) * -0.2}" stroke="${G}" stroke-width="1.6" opacity=".4"/>`).join("") +
    `<circle cx="100" cy="500" r="12" fill="${G}"/><circle cx="500" cy="500" r="12" fill="${G}"/>` +
    `<line x1="60" y1="500" x2="540" y2="500" stroke="#fff" stroke-width="1.5" opacity=".5"/>`,
};

export function motifSvg(name, { cls = "motif", slice = "xMidYMin slice" } = {}) {
  const fn = MOTIFS[name] || MOTIFS.rings;
  return `<svg class="${cls}" viewBox="0 0 600 900" preserveAspectRatio="${slice}" aria-hidden="true" focusable="false"><g>${fn()}</g></svg>`;
}
