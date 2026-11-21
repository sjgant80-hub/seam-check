// genome.test.mjs — seam-check as a cell of the estate genome: its judge, its lane and its health.
// Run: node --test genome.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { judge, inLane, health, VERDICTS } from './genome/cell.mjs';

const seed = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8'));
const SHADOW = seed.judge.cases.good.shadow;   // the SHADOW fixture of check.test.mjs
const PARTS = [{ name: 'north', desc: 'alpha bravo charlie' }, { name: 'south', desc: 'delta echo' }];

test('the seed: an owned rebuild called already-owned is verified; the same PR claimed novel is not', async () => {
  assert.equal(await judge(seed.judge.cases.good), 'verified');
  assert.equal(await judge(seed.judge.cases.bad), 'unverified');
});

test('the judge reads with checkOf(), verdict by verdict', async () => {
  assert.equal(await judge({ title: 'add payment processing to the checkout flow', body: '', shadow: SHADOW, claim: 'already-owned' }), 'verified');
  assert.equal(await judge({ title: 'alpha bravo charlie delta echo foxtrot', body: '', shadow: PARTS, claim: 'partly-owned' }), 'verified');
  assert.equal(await judge({ title: 'alpha bravo charlie delta echo foxtrot', body: '', shadow: PARTS, claim: 'already-owned' }), 'unverified');
  assert.equal(await judge({ title: 'teach the parrot to sing opera', body: '', shadow: SHADOW, claim: 'novel' }), 'verified');
  assert.equal(await judge({ title: 'teach the parrot to sing opera', body: '', shadow: SHADOW, claim: 'partly-owned' }), 'unverified');
  // the body's first line is part of the intent: the same thin title becomes checkable
  assert.equal(await judge({ title: 'payment work', body: 'processing for the checkout flow', shadow: SHADOW, claim: 'already-owned' }), 'verified');
});

test('refusals: a claim that is not a verdict, or an input checkOf() cannot answer', async () => {
  for (const x of [
    { ...seed.judge.cases.good, claim: 'owned' }, { ...seed.judge.cases.good, claim: undefined },
    { ...seed.boundary.outOfLane, claim: 'novel' }, { title: 'a real intent here', body: '', shadow: [], claim: 'novel' },
    null, 'x', {},
  ]) assert.equal(await judge(x), 'refused', JSON.stringify(x));
});

test('the lane is exactly what checkOf() can answer', async () => {
  assert.equal(await inLane(seed.boundary.inLane), true);
  assert.equal(await inLane(seed.boundary.outOfLane), false);
  assert.equal(await inLane({ title: 'a real intent here', body: '', shadow: [] }), false);
  assert.equal(await inLane({ title: 'a real intent here', body: '', shadow: [{ name: 'x' }] }), false);
  assert.equal(await inLane({ title: '', body: 'payment processing', shadow: SHADOW }), false);
  assert.equal(await inLane({ title: 'mutation gate', shadow: SHADOW }), true);
  assert.equal(await inLane(null), false);
});

test('health says what it cannot measure from inside the repository; the claims are the three verdicts', async () => {
  assert.deepEqual(await health(), { used: null, dependedOn: null, lastEarned: null });
  assert.deepEqual(VERDICTS, ['already-owned', 'partly-owned', 'novel']);
});
