// Every file in src/data/boards/<exam>/ is a board. They are picked up automatically.
const modules = import.meta.glob("../data/boards/*/*.js", { eager: true });

const byExam = {};
for (const [path, mod] of Object.entries(modules)) {
  const exam = path.split("/").at(-2);
  if (mod.default?.id) (byExam[exam] ||= []).push(mod.default);
}
for (const list of Object.values(byExam)) list.sort((a, b) => a.num - b.num);

export const boardsFor = (examId) => byExam[examId] || [];
export const findBoard = (examId, id) => boardsFor(examId).find((b) => b.id === id);
export const slotNodes = (board) => board.nodes.filter((n) => !n.actor);

// The next thing to play: the first unbuilt board after `afterId`, wrapping round to the start.
export function nextBoard(examId, progress, afterId) {
  const list = boardsFor(examId);
  if (!list.length) return null;
  const start = afterId ? list.findIndex((b) => b.id === afterId) + 1 : 0;
  const order = [...list.slice(start), ...list.slice(0, start)];
  return order.find((b) => !progress?.[b.id]?.done) || null;
}

// When everything is built, replay the board that bounced the most cards.
export function shakiestBoard(examId, progress) {
  const list = boardsFor(examId);
  return [...list].sort((a, b) => (progress?.[b.id]?.bounces ?? 0) - (progress?.[a.id]?.bounces ?? 0))[0] || null;
}
