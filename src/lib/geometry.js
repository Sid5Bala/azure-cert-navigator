// Geometry for diagram boards. Shared by the renderer and by scripts/validate-boards.mjs,
// so the validator sees the same arrows and label spots the player does.

// Every grid cell is U x V in SVG space; a node box is NODE x NODE.
export const U = 100;
export const V = 100;
export const NODE = 80;

export const centre = (n) => ({ x: (n.x + 0.5) * U, y: (n.y + 0.5) * V });

// Where the line from c toward t leaves a box of half-size h centred on c.
function exitPoint(c, t, h) {
  const dx = t.x - c.x;
  const dy = t.y - c.y;
  const k = Math.min(dx === 0 ? Infinity : h / Math.abs(dx), dy === 0 ? Infinity : h / Math.abs(dy), 0.5);
  return { x: c.x + dx * k, y: c.y + dy * k };
}

export function edgeLine(board, edge) {
  const a = board.nodes.find((n) => n.id === edge.from);
  const b = board.nodes.find((n) => n.id === edge.to);
  if (!a || !b) return null;
  const s = exitPoint(centre(a), centre(b), NODE / 2 + 3);
  const e = exitPoint(centre(b), centre(a), NODE / 2 + 6);
  return { x1: s.x, y1: s.y, x2: e.x, y2: e.y, mx: (s.x + e.x) / 2, my: (s.y + e.y) / 2 };
}

// Boxes are [left, top, right, bottom].
export const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

// Does the segment cross the box? (Liang-Barsky clipping)
export function segmentHits(x1, y1, x2, y2, r) {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  for (const [p, q] of [
    [-dx, x1 - r[0]],
    [dx, r[2] - x1],
    [-dy, y1 - r[1]],
    [dy, r[3] - y1],
  ]) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const t = q / p;
      if (p < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
      if (t0 > t1) return false;
    }
  }
  return true;
}

// The drawn box of a node, pulled in a little so a label may touch its edge.
// Actors have no box, only a glyph and a caption, so their corners are free.
export function nodeBox(n, inset = n.actor ? 10 : 2) {
  const c = centre(n);
  return [c.x - NODE / 2 + inset, c.y - NODE / 2 + inset, c.x + NODE / 2 - inset, c.y + NODE / 2 - inset];
}

// Text sizes measured from the rendered font: about 5.6 units a character.
export function edgeLabelBox(board, edge) {
  const g = edge.label ? edgeLine(board, edge) : null;
  if (!g) return null;
  const half = edge.label.length * 2.8 + 2;
  return [g.mx - half, g.my - 6, g.mx + half, g.my + 6];
}

// Group labels sit on the box border. Try the corners and centres, then just outside or inside the box,
// and keep the spot that collides least with nodes, arrows, arrow labels and other group labels.
export function placeGroupLabels(board) {
  const W = board.cols * U;
  const H = board.rows * V;
  const nodes = board.nodes.map((n) => ({ id: n.id, box: nodeBox(n) }));
  const lines = board.edges.map((e) => edgeLine(board, e)).filter(Boolean);
  const edgeLabels = board.edges.map((e) => ({ label: e.label, box: edgeLabelBox(board, e) })).filter((e) => e.box);
  const taken = [];
  return (board.groups || []).map((g) => {
    const w = g.label.length * 5.8 + 6;
    const x0 = g.x * U + 3;
    const x1 = (g.x + g.w) * U - 3;
    const y0 = g.y * V + 3;
    const y1 = (g.y + g.h) * V - 3;
    const xs = [
      { x: x0 + 12, anchor: "start" },
      { x: x1 - 12, anchor: "end" },
      { x: (x0 + x1) / 2, anchor: "middle" },
    ];
    const ys = [
      { y: y0, cost: 0 },
      { y: y1, cost: 0.1 },
      { y: y0 - 12, cost: 0.6 },
      { y: y1 + 12, cost: 0.7 },
      { y: y0 + 13, cost: 0.8 },
      { y: y1 - 13, cost: 0.9 },
    ];
    let best = null;
    for (const row of ys) {
      for (const [i, c] of xs.entries()) {
        const left = c.anchor === "start" ? c.x - 3 : c.anchor === "end" ? c.x - w + 3 : c.x - w / 2;
        const box = [left, row.y - 6, left + w, row.y + 6];
        const off = box[0] < -2 || box[2] > W + 2 || box[1] < -4 || box[3] > H + 6;
        const hitNodes = nodes.filter((n) => overlaps(box, n.box)).map((n) => n.id);
        const hitLabels = [...edgeLabels.filter((e) => overlaps(box, e.box)).map((e) => e.label), ...taken.filter((t) => overlaps(box, t.box)).map((t) => t.label)];
        const hitLines = lines.filter((l) => segmentHits(l.x1, l.y1, l.x2, l.y2, box)).length;
        const score = row.cost + i * 0.02 + (off ? 30 : 0) + hitNodes.length * 12 + hitLabels.length * 8 + hitLines * 2;
        if (!best || score < best.score) best = { x: c.x, y: row.y, anchor: c.anchor, box, score, hitNodes, hitLabels, off };
      }
    }
    taken.push({ label: g.label, box: best.box });
    return best;
  });
}

// Everything that would print on top of something else. Empty means the diagram is clean.
export function labelClashes(board) {
  const out = [];
  const nodes = board.nodes.map((n) => ({ id: n.id, box: nodeBox(n) }));
  const edgeLabels = board.edges.map((e) => ({ label: e.label, from: e.from, to: e.to, box: edgeLabelBox(board, e) })).filter((e) => e.box);
  for (const [i, e] of edgeLabels.entries()) {
    for (const n of nodes) {
      if (overlaps(e.box, n.box)) out.push(`edge label "${e.label}" (${e.from} -> ${e.to}) prints over node ${n.id}: shorten or drop the label, or move the nodes apart`);
    }
    for (const f of edgeLabels.slice(i + 1)) {
      if (overlaps(e.box, f.box)) out.push(`edge labels "${e.label}" and "${f.label}" print over each other: drop one or move a node`);
    }
  }
  for (const [i, p] of placeGroupLabels(board).entries()) {
    const label = board.groups[i].label;
    if (p.off) out.push(`group label "${label}" has no free spot inside the board: leave a gap beside the group or shorten the label`);
    for (const id of p.hitNodes) out.push(`group label "${label}" prints over node ${id}: leave 0.2 of a cell between the group border and that node, or shorten the label`);
    for (const l of p.hitLabels) out.push(`group label "${label}" prints over the label "${l}": drop that edge label or move the group border`);
  }
  return out;
}
