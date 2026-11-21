// cell.mjs — seam-check's three answers for the birth check (seed.json, genome/).
//
// judge  a claimed ownership verdict for a pull request is verified when seam-check's own checkOf() gives the same
//        verdict (already-owned, partly-owned or novel) for that title and body against the same repositories.
//        Unverified when it gives another. Refused when the input is out of lane or the claim is not one of the
//        three verdicts. The birth check's bad case is the waste this Action exists to stop: a pull request that
//        rebuilds a repository the org already owns, claimed novel.
// lane   exactly what checkOf() can answer: a title that states an intent of two or more checkable words, and a
//        non-empty list of the org's repositories as {name, desc}. A thin title ('Fix') or a missing repository list
//        is out of lane and goes to Kar.
import { checkOf } from '../check.mjs';

export const VERDICTS = ['already-owned', 'partly-owned', 'novel'];

const run = (input) => checkOf(input?.title, input?.body, input?.shadow);

export async function judge(input) {
  if (!(await inLane(input)) || !VERDICTS.includes(input.claim)) return 'refused';
  return run(input).verdict === input.claim ? 'verified' : 'unverified';
}

export async function inLane(input) {
  return run(input).ok;
}

// health: seam-check runs in other people's pull requests; from inside the repository it cannot see which orgs run it
// or when it last said "you already own this", so it says so
export async function health() {
  return { used: null, dependedOn: null, lastEarned: null };
}
