import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PIPELINE_CHAPTERS,
  clamp01,
  computePipelineState,
  computePipelineStateFromMorph,
  getSnapProgressForChapter,
} from './pipelineState';

test('clamp01 bounds values and handles NaN safely', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('maps scroll endpoints accurately to first and last chapters', () => {
  const start = computePipelineState(0);
  assert.equal(start.activeIndex, 0);
  assert.equal(start.morph, 0);
  assert.equal(start.frameBudgetMs, PIPELINE_CHAPTERS[0].frameBudgetMs);

  const end = computePipelineState(1);
  assert.equal(end.activeIndex, PIPELINE_CHAPTERS.length - 1);
  assert.equal(end.morph, 3);
  assert.equal(end.frameBudgetMs, PIPELINE_CHAPTERS[3].frameBudgetMs);
});

test('interpolates shader morph and camera azimuth monotonically across chapters', () => {
  const q1 = computePipelineState(0.2);
  const q2 = computePipelineState(0.5);
  const q3 = computePipelineState(0.8);

  assert.ok(q1.morph < q2.morph && q2.morph < q3.morph);
  assert.ok(q1.cameraAzimuth < q2.cameraAzimuth && q2.cameraAzimuth < q3.cameraAzimuth);
});

test('direct morph scrub bounds cleanly across [0, 3]', () => {
  const manual = computePipelineStateFromMorph(1.5);
  assert.equal(manual.activeIndex, 2);
  assert.equal(manual.morph, 1.5);

  const over = computePipelineStateFromMorph(99);
  assert.equal(over.activeIndex, 3);
  assert.equal(over.morph, 3);
});

test('chapter snap progress maps back to the exact active chapter index', () => {
  for (let i = 0; i < PIPELINE_CHAPTERS.length; i++) {
    const snap = getSnapProgressForChapter(i);
    const resolved = computePipelineState(snap);
    assert.equal(resolved.activeIndex, i);
  }
});
