// git in the notes folder (a clone of his private bandwagon-scraps repo). git signs in through gh, which Setup set up
// with `gh auth setup-git`, so nothing here holds a password or a key.
import { run } from './run.mjs';

export const git = (dir, args, opts = {}) => run('git', ['-C', dir, ...args], { timeoutMs: 30_000, ...opts });

// Is this folder a git clone with a remote called origin?
export async function isClone(dir) {
  const got = await git(dir, ['remote', 'get-url', 'origin']);
  return got.code === 0 && got.out.trim() !== '';
}
