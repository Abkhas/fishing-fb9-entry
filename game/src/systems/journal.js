// The angler's journal: which species have been seen, which spot gave each one,
// and the record weight for each. Data only; the journal screen draws it.
import { SPECIES_BY_ID } from '../data/index.js';

/** Note a landed fish; returns true when it is the first of its species. */
export function recordCatch(journal, fish) {
  const first = journal.seen[fish.speciesId] === undefined;
  journal.seen[fish.speciesId] = (journal.seen[fish.speciesId] ?? 0) + 1;
  const record = journal.records[fish.speciesId];
  if (!record || fish.grams > record.grams) {
    journal.records[fish.speciesId] = { grams: fish.grams, spotId: fish.spotId, day: fish.day };
  }
  return first;
}

/** Species seen so far, by table order. */
export function seenSpecies(journal) {
  return Object.keys(journal.seen)
    .map((id) => SPECIES_BY_ID.get(id))
    .filter(Boolean);
}

/** How many of the 14 apex species are in the journal. */
export function apexSeen(journal) {
  return seenSpecies(journal).filter((species) => species.apex).length;
}

/** Spots where at least one fish was landed, by the journal's records. */
export function spotsVisited(journal) {
  const spots = new Set();
  for (const record of Object.values(journal.records)) spots.add(record.spotId);
  return spots.size;
}

/** A species' best weight as kilograms with one decimal, or a dash. */
export function recordKg(journal, speciesId) {
  const record = journal.records[speciesId];
  return record ? (record.grams / 1000).toFixed(1) : '-';
}
