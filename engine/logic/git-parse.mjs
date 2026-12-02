// READING WHAT GIT SAYS about the notes folder (a clone of his private bandwagon-scraps repo). Pure.

// `git status --porcelain` -> the paths that changed on this Mac (by the app, by him in another editor, or by Mother).
export function changedPaths(porcelain) {
  return String(porcelain ?? '').split('\n').filter((l) => l.length > 3).map((l) => {
    const path = l.slice(3).trim();
    const renamed = path.split(' -> ');
    return renamed.at(-1).replace(/^"|"$/g, '');
  });
}

// `git ls-remote origin refs/heads/main` -> main's commit on GitHub, or null.
export function remoteHead(lsRemote) {
  const m = /^([0-9a-f]{40})\s+refs\/heads\/main$/m.exec(String(lsRemote ?? ''));
  return m ? m[1] : null;
}

// `git diff --name-only --diff-filter=U` -> the files a merge left with both sides.
export const conflicted = (text) => String(text ?? '').split('\n').map((l) => l.trim()).filter(Boolean);

// A commit message that says what changed, in his words: "From the Mac: 2 scraps".
export function commitMessage(paths, where = 'the Mac') {
  const n = (paths ?? []).filter((p) => p.startsWith('scraps/')).length;
  return n ? `From ${where}: ${n} scrap${n === 1 ? '' : 's'}` : `From ${where}`;
}

// How long the Mac waits before its next look at GitHub: every 4 seconds while someone is using Bandwagon or after a
// change, easing to 30 seconds when nothing has happened for a while. quiet: looks in a row with nothing new.
export const nextLookMs = (quiet) => Math.min(30_000, 4_000 + Math.max(0, Math.floor(Number(quiet) || 0) - 5) * 2_000);
