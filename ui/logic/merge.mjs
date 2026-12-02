// TWO COPIES OF ONE SCRAP (the phone and the Mac both changed it before they met). The newer change wins. When the two
// have different words, the older words are not lost: they come back as a new scrap of their own, marked as the other
// copy, so nothing he wrote ever disappears.

// local, remote: the two copies (either may be null). makeId: () => a fresh id for the kept copy. Gives
// { keep, extra }: the scrap to keep, and the extra scrap to add (or null).
export function mergeCopies(local, remote, makeId) {
  if (!local) return { keep: remote ?? null, extra: null };
  if (!remote) return { keep: local, extra: null };
  const newer = local.changed >= remote.changed ? local : remote;
  const older = newer === local ? remote : local;
  if (older.text === newer.text || !older.text.trim()) return { keep: newer, extra: null };
  const extra = { ...older, id: makeId(), pinned: false, text: `${older.text}\n\n(The other copy, kept when this scrap changed on two devices at once.)` };
  return { keep: newer, extra };
}
