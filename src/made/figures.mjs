// Line drawings for the teaching steps. Strokes marked "t" draw themselves in order.
const box = body => `<svg class="mk-fig" viewBox="0 0 160 110" aria-hidden="true">${body}</svg>`;
const t = (d, i, c = '') => `<path class="t ${c}" pathLength="1" style="--i:${i}" d="${d}"/>`;
const grid = (cols, rows, w, h, x0, y0, gap, hit) => {
  let out = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out += `<rect class="${hit === r * cols + c ? 'hit' : 'cell'}" x="${x0 + c * (w + gap)}" y="${y0 + r * (h + gap)}" width="${w}" height="${h}"/>`;
  return out;
};
export const figures = {
  transistor: box(t('M10 55H58', 0) + t('M58 30V80', 1) + t('M70 26V84', 2, 'a') + t('M70 36H110V8', 3) + t('M70 74H110V102', 3) + t('M96 68l14 6-14 6', 4)),
  gate: box(t('M8 38H52', 0) + t('M8 72H52', 0) + t('M52 22H82A33 33 0 0 1 82 88H52Z', 1, 'a') + t('M115 55H152', 3) + '<circle cx="8" cy="38" r="3.5"/><circle cx="8" cy="72" r="3.5"/><circle cx="152" cy="55" r="3.5" class="on"/>'),
  layout: box(t('M20 12H140V98H20Z', 0) + '<rect class="cell" x="30" y="20" width="100" height="12"/><rect class="cell" x="30" y="78" width="100" height="12"/><rect class="hit" x="48" y="38" width="9" height="34"/><rect class="hit" x="76" y="38" width="9" height="34"/><rect class="hit" x="104" y="38" width="9" height="34"/>' + t('M36 46H124', 2, 'a') + t('M36 64H124', 3, 'a')),
  tile: box(grid(8, 7, 15, 11, 11, 8, 2.4, 29)),
  code: box(t('M14 20H74', 0) + t('M28 37H112', 1) + t('M42 54H98', 2, 'a') + t('M42 71H128', 3, 'a') + t('M14 88H50', 4)),
  screen: box(t('M14 10H146V86H14Z', 0) + t('M62 102H98', 1) + t('M22 64C42 34 60 34 80 58S118 84 138 44', 2, 'a')),
};
