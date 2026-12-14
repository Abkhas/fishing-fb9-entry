// The money book. Every cent that moves is one entry of integer cents, and each
// entry's balance is the one before it plus its delta, so the book always closes
// exactly: the last balance equals the sum of every delta.
const KINDS = new Set(['sell', 'hold', 'release', 'buy', 'order', 'cast', 'fee']);

export class Ledger {
  constructor(entries = []) {
    this.entries = entries.map((entry) => ({ ...entry }));
    this.balanceCents = this.entries.length === 0 ? 0 : this.entries[this.entries.length - 1].balanceCents;
  }

  /** Append one movement and return it. deltaCents is an integer, positive or negative. */
  post({ day, kind, label, deltaCents, meta = {} }) {
    if (!KINDS.has(kind)) throw new Error(`ledger: unknown kind ${kind}`);
    if (!Number.isInteger(deltaCents)) throw new Error(`ledger: delta ${deltaCents} is not whole cents`);
    const entry = {
      seq: this.entries.length + 1,
      day,
      kind,
      label,
      deltaCents,
      balanceCents: this.balanceCents + deltaCents,
      meta,
    };
    this.entries.push(entry);
    this.balanceCents = entry.balanceCents;
    return entry;
  }

  /** The exact sum of every delta, independent of the running balances. */
  sumCents() {
    return this.entries.reduce((sum, entry) => sum + entry.deltaCents, 0);
  }

  /** Check the book closes: integer deltas, a correct chain and the final balance. */
  verify() {
    let running = 0;
    for (const entry of this.entries) {
      if (!Number.isInteger(entry.deltaCents) || !Number.isInteger(entry.balanceCents)) {
        return { ok: false, problem: `entry ${entry.seq} is not whole cents`, balanceCents: this.balanceCents };
      }
      running += entry.deltaCents;
      if (entry.balanceCents !== running) {
        return { ok: false, problem: `entry ${entry.seq} breaks the chain`, balanceCents: this.balanceCents };
      }
    }
    if (running !== this.balanceCents) {
      return { ok: false, problem: 'the last balance is not the sum of the deltas', balanceCents: this.balanceCents };
    }
    return { ok: true, problem: null, balanceCents: this.balanceCents };
  }

  /** Cash moved per kind, in cents (hold and release are usually 0). */
  totalsByKind() {
    const totals = {};
    for (const entry of this.entries) totals[entry.kind] = (totals[entry.kind] ?? 0) + entry.deltaCents;
    return totals;
  }

  toJSON() {
    return { balanceCents: this.balanceCents, entries: this.entries };
  }

  static fromJSON(json) {
    return new Ledger(json?.entries ?? []);
  }
}

/** Whole cents as "$1,234.56". */
export function formatCents(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}$${Math.floor(abs / 100).toLocaleString('en-US')}.${String(abs % 100).padStart(2, '0')}`;
}
