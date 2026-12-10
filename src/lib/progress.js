import { hashId } from "./text.js";

// Stable ids for stored progress, so reordering content does not lose history.
export const quizId = (q) => hashId(q.q);
export const drillId = (d) => hashId(d.s);
export const areaKey = (domainId, i) => `${domainId}:${i}`;
