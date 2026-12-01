// A circular queue (ring buffer) of fixed capacity: head is where the next item leaves,
// tail = (head + size) % capacity is where the next item enters.
export const CAPACITY = 8;

export interface Ring {
  slots: Array<number | null>;
  head: number;
  size: number;
}

export const empty = (): Ring => ({ slots: Array(CAPACITY).fill(null), head: 0, size: 0 });
export const tailOf = (q: Ring) => (q.head + q.size) % CAPACITY;

export function enqueue(q: Ring, value: number): { q: Ring; ok: boolean } {
  if (q.size === CAPACITY) return { q, ok: false };
  const slots = [...q.slots];
  slots[tailOf(q)] = value;
  return { q: { slots, head: q.head, size: q.size + 1 }, ok: true };
}

export function dequeue(q: Ring): { q: Ring; value: number | null } {
  if (!q.size) return { q, value: null };
  const slots = [...q.slots];
  const value = slots[q.head];
  slots[q.head] = null;
  return { q: { slots, head: (q.head + 1) % CAPACITY, size: q.size - 1 }, value };
}

/** Items in queue order, front first. */
export const order = (q: Ring) => Array.from({ length: q.size }, (_, i) => q.slots[(q.head + i) % CAPACITY] as number);
