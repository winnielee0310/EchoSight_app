import { elapsedWalkMs } from './walkClock.js';

const canShare = state => state.consent === 'approved' && state.sharing;
function prepend(state, field, item) {
  state[field] = [item, ...(state[field] || [])].slice(0, 80);
}

export function completeQuestion(state, question, answer, lang, now = Date.now()) {
  const record = { id: crypto.randomUUID(), question, answer, lang, ts: now,
    walkId: state.walk?.id ?? null, shared: canShare(state) && !!state.shareQuestions };
  prepend(state, 'questions', record);
  if (record.shared) prepend(state, 'events', {
    id: record.id, type: 'questionCompleted', ts: now, question, answer, lang
  });
  return record;
}

export function completeWalk(state, now = Date.now()) {
  if (!state.walk) return null;
  const walk = state.walk;
  const record = {
    id: walk.id ?? crypto.randomUUID(), destination: walk.destination,
    started: walk.started, ended: now, activeMs: elapsedWalkMs(walk, now),
    shared: canShare(state)
  };
  prepend(state, 'outings', record);
  if (record.shared) {
    const event = { id: crypto.randomUUID(), type: 'returned', ts: now };
    // Do not reveal details of an outing that began privately or included a sharing pause.
    if (walk.shareSummary) event.outing = { ...record };
    prepend(state, 'events', event);
  }
  state.completedWalk = record;
  state.walk = null;
  return record;
}
